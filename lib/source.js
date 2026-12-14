/**
 * Origem das regras: política.yaml → AGENTS.md (extraído automaticamente como rascunho) → nenhuma.
 * O modo rascunho só injeta, não avalia: toda regra fica com estado unknown e o texto
 * explica ao usuário como confirmar.
 */
import fs from 'node:fs'
import path from 'node:path'
import { loadPolicy } from './policy.js'
import { extractFromAgents } from './extract.js'

const home = () => process.env.HOME || ''

function firstExisting(paths) {
  return paths.find((p) => { try { return p && fs.existsSync(p) } catch { return false } }) || ''
}

export function resolveRuleSource(explicitPolicy = '') {
  // Com caminho indicado explicitamente não vale cair no padrão: se não ler, é none,
  // para não passar outra política no lugar desta
  if (explicitPolicy) {
    if (!fs.existsSync(explicitPolicy)) return { kind: 'none', policy: null, file: explicitPolicy, warnings: [`A política indicada não existe: ${explicitPolicy}`] }
    const policy = loadPolicy(explicitPolicy)
    if (policy) return { kind: 'policy', policy, file: explicitPolicy, warnings: [] }
    return { kind: 'none', policy: null, file: explicitPolicy, warnings: [`Falha na validação da política: ${explicitPolicy}`] }
  }
  const policyFile = firstExisting([
    explicitPolicy,
    process.env.DSH_RULESET_POLICY || '',
    process.env.DSH_STANDARDS_POLICY || '',
    path.join(home(), '.dsh', 'workspace', 'policy.yaml'),
  ])
  if (policyFile) {
    const policy = loadPolicy(policyFile)
    if (policy) {
      // Mesmo com regras vindas da política, lê o AGENTS.md para a deduplicação da injeção
      const agentsFile = firstExisting([
        process.env.DSH_RULESET_AGENTS || '',
        path.join(home(), '.dsh', 'workspace', 'AGENTS.md'),
      ])
      let agentsText = ''
      try { if (agentsFile) agentsText = fs.readFileSync(agentsFile, 'utf8') } catch { /* se não der para ler, trata como ausente */ }
      return { kind: 'policy', policy, file: policyFile, agentsFile, agentsText, warnings: [] }
    }
    return { kind: 'none', policy: null, file: policyFile, warnings: [`Falha ao ler/validar a política: ${policyFile}`] }
  }

  const agentsFile = firstExisting([
    process.env.DSH_RULESET_AGENTS || '',
    path.join(home(), '.dsh', 'workspace', 'AGENTS.md'),
    path.join(process.cwd(), 'AGENTS.md'),
  ])
  if (agentsFile) {
    try {
      const text = fs.readFileSync(agentsFile, 'utf8')
      const res = extractFromAgents(text, path.basename(agentsFile))
      const policy = {
        version: 1,
        meta: { draft: true, source: agentsFile, extractedAt: new Date().toISOString() },
        rules: res.rules,
      }
      return {
        kind: 'agents-draft',
        agentsFile,
        agentsText: text,
        policy,
        file: agentsFile,
        counts: res.byClass,
        warnings: [`Regras vindas da extração automática de ${path.basename(agentsFile)} (${res.total} itens), ainda não confirmadas; apenas injetadas, não avaliadas`],
      }
    } catch (e) {
      return { kind: 'none', policy: null, file: agentsFile, warnings: [`Falha ao extrair o AGENTS.md: ${e.message}`] }
    }
  }
  return { kind: 'none', policy: null, file: '', warnings: ['Nenhuma política.yaml ou AGENTS.md encontrada'] }
}

/** Orientação para usuário comum: três passos, prontos para copiar. */
export function guidanceFor(source) {
  if (source.kind === 'policy') return []
  if (source.kind === 'agents-draft') {
    return [
      '## Precisa da sua confirmação (hoje está em rascunho)',
      '',
      `1. Suas regras hoje são extraídas automaticamente de \`${path.basename(source.file)}\`, ${source.policy.rules.length} itens; elas só são injetadas no prompt, **não participam da avaliação**`,
      '2. Gerar um rascunho editável: `node scripts/extract.mjs AGENTS.md policy.draft.yaml`',
      '3. Apague o que não quiser, acrescente `observe.bind` nas regras principais, renomeie para `policy.yaml` e coloque em `~/.dsh/workspace/`; depois de reiniciar, as regras passam a ser avaliadas',
    ]
  }
  return [
    '## Ainda não há fonte de regras',
    '',
    '1. Para usar agora: copie `examples/policy.starter.yaml` para `~/.dsh/workspace/policy.yaml`',
    '2. Ou extraia do seu próprio AGENTS.md: `node scripts/extract.mjs AGENTS.md policy.draft.yaml`',
    '3. Também pode não fazer nada: o plugin não erra o julgamento e o relatório continua mostrando "sem fonte de regras"',
  ]
}
