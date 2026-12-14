import fs from 'node:fs'
import path from 'node:path'
/** Camada de avaliação: a regra vem da policy e o critério vem de rule.observe.bind (um dos seis tipos de predicado). */
import { PREDICATES } from './predicates.js'
import { runPredicate } from './predicates.js'
import { guidanceFor } from './source.js'
import { dedupeRules } from './dedupe.js'

const SEVERITY = { violation: 3, warn: 2, stat: 1, pass: 2, unknown: 0 }

/** Ajusta a conclusão pela tolerância: violação em proporção pequena desce para warn/pass, para não deixar a tela toda vermelha. */
/** Mapa de severidade (no critério do OpenClaw): red = objetivamente indiscutível, yellow = critério claro mas não bloqueante, stat = só contagem. */
function statusFor(hits, base, rule) {
  if (!hits) return 'pass'
  const sev = rule.severity || (rule.kind === 'constraint' ? 'red' : 'yellow')
  if (sev === 'stat') return 'stat'
  if (sev === 'red') return 'violation'
  return 'warn'
}

export function evaluate(policy, facts) {
  const rules = Array.isArray(policy?.rules) ? policy.rules : []
  return rules.map((r) => {
    const binds = []
    if (Array.isArray(r.observe?.binds)) binds.push(...r.observe.binds.filter((b) => b && b.type))
    else if (r.observe?.bind?.type) binds.push(r.observe.bind)
    if (!binds.length) {
      return { id: r.id, title: r.title, kind: r.kind, status: 'unknown', detail: 'sem bind de predicado declarado (regra semântica, só dica)', metric: r.observe?.metric || '', hits: 0, base: 0, rate: null }
    }
    const vs = binds.map((b) => {
      const v = runPredicate(facts, b)
      const status = v.status === 'unknown' ? 'unknown' : statusFor(v.hits ?? 0, v.base ?? 0, { ...r, severity: r.severity || b.severity })
      return { bind: b, v: { ...v, status } }
    })
    const worst = vs.reduce((a, b) => (SEVERITY[b.v.status] > SEVERITY[a.v.status] ? b : a), vs[0])
    const detail = vs.length === 1 ? worst.v.detail : vs.map((x) => `[${x.bind.type}] ${x.v.status} · ${x.v.detail}`).join('; ')
    return {
      id: r.id, title: r.title, kind: r.kind, status: worst.v.status, detail,
      metric: r.observe?.metric || '', samples: worst.v.samples,
      hits: worst.v.hits ?? 0, base: worst.v.base ?? 0, rate: worst.v.rate ?? null,
      bindTypes: binds.map((b) => b.type),
    }
  })
}

export function render(policy, facts, rows, source = { kind: 'policy', warnings: [] }) {
  const draft = source?.kind === 'agents-draft'
  if (draft) rows = rows.map((r) => ({ ...r, status: 'unknown', detail: `rascunho não confirmado (${r.detail})` }))
  const unknown = rows.filter((r) => r.status === 'unknown').length
  const L = ['Relatório de observação (dsh-ruleset)',
    `Fonte de dados: ${facts.dir || '-'} (HOME=${facts.home || '-'}; ${facts.sessions}/${facts.files || 0} sessões, descompactado ${facts.bytes || 0}B, falhas ${(facts.unavailable || []).length})`,
    `Amostra: ${facts.sample ? `original ${facts.sample.rawSize}B -> descompactado ${facts.sample.decoded}B (${facts.sample.rows} linhas, zstd=${facts.sample.zstd})` : 'nenhuma'}`,
    `Fatos: ${facts.sessions} sessões / ${facts.turns.length} turnos / ${facts.commands.length} comandos / ${facts.fileWrites.length} escritas de arquivo`,
    '', 'Estado das regras:']
  for (const r of rows) {
    const num = r.base && !String(r.detail).includes('/') ? ` (${r.hits}/${r.base}${r.rate === null ? '' : ` = ${Math.round(r.rate * 100)}%`})` : ''
    L.push(`- [${r.status}] ${r.title || r.id}${num}: ${r.detail}`)
  }
  L.push('', `Resumo: ${rows.length - unknown} avaliáveis, ${unknown} em unknown`)
  const ded = dedupeRules(policy?.rules || [], source?.agentsText)
  L.push(`Injeção: ${ded.kept.length} regras entram no prompt, ${ded.skipped.length} puladas por repetirem o AGENTS.md (origem: ${source?.kind || 'none'})`)
  for (const w of (source?.warnings || [])) L.push(`⚠️ ${w}`)
  const guide = guidanceFor(source)
  if (guide.length) L.push('', ...guide)
  return L.join('\n')
}
