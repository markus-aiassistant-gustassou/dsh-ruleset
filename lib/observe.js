/** Camada de observação: registra a ferramenta observe_report. O veredito só tem três valores, e a evidência aponta de volta para o seq / arquivo. */
import { runAudit } from './run.js'
import { createService } from './service.js'
import { parseSentence } from './extract.js'
import { parseWithLlm } from './llm-parse.js'
import { introspectRule } from './introspect.js'
import { resolveRuleSource } from './source.js'
import { adviseAll } from './advice.js'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { initDraft } from './init.js'

export function registerReportTool(ctx, cfg) {
  const configOf = () => (typeof cfg === 'function' ? cfg() : (cfg || {}))
  const initTool = ctx.tools.register({
    name: 'ruleset_init',
    description: 'Extrai um AGENTS.md para uma policy de rascunho e grava em <workspace>/.ruleset/policy.draft.yaml. Só chame quando o usuário pedir explicitamente para inicializar as regras; nunca sobrescreve o policy.yaml oficial.',
    parameters: {
      overwrite: { type: 'boolean', description: 'sobrescrever quando já existe um rascunho' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['ok', 'detail'],
        properties: {
          ok: { type: 'boolean' },
          file: { type: 'string' },
          detail: { type: 'string' },
        },
      },
      render: (_a, v) => [{ type: 'text', text: v.detail }],
    },
    async execute(args) {
      const current = configOf()
      const hours = Number(args?.window_hours) > 0
        ? Number(args.window_hours)
        : (Number(current.windowHours) > 0 ? Number(current.windowHours) : 720)
      const { payload, text } = runAudit({ windowHours: hours, policyPath: current.policyPath || '' })
      return { report: text, evaluated: payload.rows.length - payload.summary.unknown, unknown: payload.summary.unknown }
    },
  })
  const reportTool = ctx.tools.register({
    name: 'ruleset_audit',
    description: 'Faz a verificação e o relatório conforme as regras: lê a policy e o histórico da sessão e devolve três valores (pass/violation/unknown). unknown quer dizer que não existe fonte de dados ou que a amostra é pequena demais, e isso não pode ser lido como pass.',
    parameters: { window_hours: { type: 'integer', description: 'janela de observação em horas, por padrão a da configuração' } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['report', 'evaluated', 'unknown'],
        properties: { report: { type: 'string' }, evaluated: { type: 'integer' }, unknown: { type: 'integer' } },
      },
      render: (_a, v) => [{ type: 'text', text: String(v?.report ?? '') }],
    },
    async execute(args) {
      const current = configOf()
      const hours = Number(args?.window_hours) > 0
        ? Number(args.window_hours)
        : (Number(current.windowHours) > 0 ? Number(current.windowHours) : 720)
      const { payload, text } = runAudit({ windowHours: hours, policyPath: current.policyPath || '' })
      return { report: text, evaluated: payload.rows.length - payload.summary.unknown, unknown: payload.summary.unknown }
    },
  })
  const svc = createService(ctx, configOf)

  const parseTool = ctx.tools.register({
    name: 'ruleset_parse',
    description: 'Converte a descrição de uma regra em um critério que dá para avaliar mecanicamente (usa o modelo do host quando possível e cai no casamento de padrões quando isso falha). Devolve a origem em by=llm|heuristic.',
    parameters: { text: { type: 'string', description: 'descrição da regra em uma frase' } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: true,
        required: ['by', 'classification'],
        properties: {
          by: { type: 'string' },
          classification: { type: 'string' },
          question: { type: 'string' },
          explain: { type: 'string' },
        },
      },
      render: (_a, v) => [{ type: 'text', text: `${v?.by} · ${v?.classification}\n${JSON.stringify(v?.bind ?? null)}\n${v?.reason || v?.explain || v?.question || ''}` }],
    },
    async execute(args) {
      const res = await svc.parse({ text: String(args?.text || '') })
      const v = res.value || {}
      return { by: v.by || 'heuristic', classification: v.classification || 'process', bind: v.bind ?? {}, question: v.question || '', explain: v.reason || v.explain || '' }
    },
  })
  const introspectTool = ctx.tools.register({
    name: 'ruleset_introspect',
    description: 'Pede ao modelo que explique, regra por regra, o objeto, o gatilho, o esperado e as exceções da auditoria, e que proponha um critério que possa ser mecanizado.',
    parameters: {
      id: { type: 'string', description: 'analisa só esta regra; se omitido, analisa as N primeiras' },
      limit: { type: 'integer', description: 'quantas regras analisar quando não há id, padrão 3' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['summary'],
        properties: { summary: { type: 'string' } },
      },
      render: (_a, v) => [{ type: 'text', text: String(v?.summary || '') }],
    },
    async execute(args) {
      const res = await svc.introspect({ id: args?.id, limit: args?.limit })
      const items = res.value?.items || []
      const lines = []
      for (const x of items) {
        if (x.error) { lines.push(`${x.id}: falhou ${x.error}`); continue }
        lines.push(`${x.id} (${x.title || ''})`)
        lines.push(`  objeto=${x.object} | gatilho=${x.trigger}`)
        lines.push(`  esperado=${x.expectation} | exceções=${x.exceptions || 'nenhuma'}`)
        lines.push(`  mecanizável=${x.mechanical}${x.bind ? ` | sugestão=${x.bind.type}` : ''} | ${x.why}`)
      }
      return { summary: lines.join('\n') }
    },
  })
  const playbookTool = ctx.tools.register({
    name: 'ruleset_playbook',
    description: 'Lê o "guia prático de escolha de critérios" que vem embutido no dsh-ruleset: como definir o objeto, como escrever o regex e quais regras não devem receber critério forçado.',
    parameters: {},
    output: {
      schema: { type: 'object', additionalProperties: false, required: ['text'], properties: { text: { type: 'string' } } },
      render: (_a, v) => [{ type: 'text', text: String(v?.text || '') }],
    },
    async execute() {
      try {
        const here = path.dirname(fileURLToPath(import.meta.url))
        return { text: fs.readFileSync(path.join(here, '..', 'docs', 'PREDICATE-PLAYBOOK.md'), 'utf8') }
      } catch (e) {
        return { text: 'falha na leitura: ' + (e?.message || String(e)) }
      }
    },
  })
  const adviceTool = ctx.tools.register({
    name: 'ruleset_advice',
    description: 'Dá, para cada regra, uma sugestão de "o que mudar para ela poder ser avaliada": se o critério dá para calcular na hora, se a isenção está escrita, se o objeto está restrito e se o limite tem origem.',
    parameters: {},
    output: {
      schema: { type: 'object', additionalProperties: false, required: ['text'], properties: { text: { type: 'string' } } },
      render: (_a, v) => [{ type: 'text', text: String(v?.text || '') }],
    },
    async execute() {
      const src = resolveRuleSource(configOf().policyPath || '')
      const r = adviseAll(src.policy?.rules || [])
      const lines = [`Sugestões de regras: ${r.summary.rulesWithAdvice}/${r.summary.rules} podem melhorar (obrigatório ${r.summary.error} · recomendado ${r.summary.warn} · referência ${r.summary.info})`]
      for (const it of r.items) {
        lines.push(`${it.title || it.id}`)
        for (const sg of it.suggestions) lines.push(`  [${sg.level}/${sg.code}] ${sg.say} -> ${sg.fix}`)
      }
      return { text: lines.join('\n') }
    },
  })
  return () => { initTool?.(); reportTool?.(); parseTool?.(); introspectTool?.(); playbookTool?.(); adviceTool?.() }
}
