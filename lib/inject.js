/** Camada de injeção: monta a política como um trecho de systemPrompt (formato padronizado, para o agente seguir à risca). */
import { explainBind } from './explain.js'

const SHORT_SAY = {
  'explain-first': 'explicar antes de agir',
  'path-boundary': 'comando de exclusão precisa de confirmação',
  'field-presence': 'arquivo precisa conter os campos indicados',
  'count-threshold': 'tentar de novo após falhas seguidas conta como violação',
  'turn-condition': 'tarefa longa precisa mostrar a ação indicada',
  'sequence-order': 'pesquisar antes de agir',
  requires: 'se fez X, precisa vir Y',
  duration: 'bloqueio longo precisa ir para segundo plano',
  wal: 'ao receber instrução, gravar em disco na hora',
  never: 'proibições absolutas',
  bypass: 'proibido burlar o sandbox',
  'approval-gated': 'comando sensível precisa de aprovação do DSH',
  'permission-change': 'mudança de permissão precisa de explicação no mesmo turno',
  'job-dangling': 'tarefa em segundo plano precisa ser encerrada',
  'command-audit': 'comando de barra precisa ser concluído',
  'change-gate': 'registro de mudança precisa conter as seções exigidas',
  'per-turn-cap': 'limite de chamadas por turno',
  metric: 'limite de métrica',
  regex: 'padrão em conteúdo/comando',
}

const paramSummary = (bind) => {
  if (!bind) return ''
  const parts = []
  for (const [k, v] of Object.entries(bind)) {
    if (k === 'type' || v === undefined || v === null) continue
    if (Array.isArray(v)) { if (v.length) parts.push(`${k}=${v.join('/')}`) ; continue }
    parts.push(`${k}=${v}`)
  }
  return parts.join(' ')
}

export function composeSection(mode, policy, opts = {}) {
  if (mode === 'off') return ''
  const includeHeader = opts.includeHeader !== false
  const rules = Array.isArray(policy?.rules) ? policy.rules : []
  const L = includeHeader
    ? [
      '# Padrão de trabalho (injetado pelo dsh-ruleset, vindo da política)',
      'Formato: `- [categoria] nome da regra｜exigência: texto original｜avaliação: forma verificável (sem critério, fica "só dica")`. A avaliação é executada pelo plugin de forma mecânica; você só precisa cumprir o que está escrito.',
    ]
    : []
  if (rules.length === 0) {
    L.push('- (nenhuma política encontrada: regras não carregadas, tratadas como unknown, não presuma que não há regras)')
    return L.join('\n')
  }
  const TIER_TITLE = { redline: 'Linha vermelha (intransponível)', hard: 'Restrição rígida (é avaliada)', soft: 'Regra flexível (só dica ou estatística)' }
  const TIER_ORDER = ['redline', 'hard', 'soft']
  for (const tier of TIER_ORDER) {
    const group = rules.filter((r) => (r.tier || (r.kind === 'constraint' ? 'redline' : 'hard')) === tier)
    if (!group.length) continue
    if (L.length) L.push('')
    L.push(`## ${TIER_TITLE[tier]}`)
    for (const r of group) {
      const binds = Array.isArray(r.observe?.binds) ? r.observe.binds : (r.observe?.bind ? [r.observe.bind] : [])
      const judge = binds.length
        ? binds.map((b) => `${b.type} (${SHORT_SAY[b.type] || 'verificável'})`).join(' + ')
        : 'só dica (não avaliado)'
      const tail = mode === 'full' && binds.length ? ` → ${binds.map((b) => explainBind(b)).join('; ')}` : ''
      L.push(`- [${r.kind || 'protocol'}] ${r.title || r.id}｜exigência: ${r.text || ''}｜avaliação: ${judge}${tail}`)
    }
  }
  return L.join('\n')
}
