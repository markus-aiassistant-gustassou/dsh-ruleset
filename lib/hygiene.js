/** Checagem de saúde das regras: repetição, critério ausente, texto longo, custo em tokens. */
import fs from 'node:fs'
import path from 'node:path'
import { resolveRuleSource } from './source.js'

const logFile = () => path.join(process.env.HOME || '', '.dsh', 'workspace', '.ruleset', 'guard.log')

export function guardHits(windowStart = 0) {
  const out = []
  try {
    for (const line of fs.readFileSync(logFile(), 'utf8').split('\n')) {
      if (!line.trim()) continue
      const [at, pattern, cmd] = line.split('\t')
      if (pattern === 'REGISTERED') continue
      const t = Date.parse(at)
      if (windowStart && t && t < windowStart) continue
      out.push({ at, pattern, cmd })
    }
  } catch { /* sem log */ }
  return out
}

const norm = (s) => String(s || '').replace(/\s+/g, '').toLowerCase()

/** Detecção de conflito: no mesmo objeto o "obrigatório/proibido" se contradiz, ou o alcance se sobrepõe com exigências opostas. */
export function detectConflicts(rules) {
  const NEG = /proibid|nunca|jamais|nãopode|nãodeve|vedado|nãopermit/
  const POS = /obrigat|deve|precisa|temque|necessári|sempre/
  const objOf = (r) => {
    const binds = Array.isArray(r.observe?.binds) ? r.observe.binds : (r.observe?.bind ? [r.observe.bind] : [])
    const b = binds[0] || {}
    return String(b.pathPattern || b.pattern || b.taskPattern || b.fields?.join(',') || b.key || '')
  }
  const words = (t) => String(t || '').toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, ' ').trim().slice(0, 200)
  const out = []
  for (let i = 0; i < rules.length; i += 1) {
    for (let j = i + 1; j < rules.length; j += 1) {
      const a = rules[i]; const b = rules[j]
      const ta = words(a.text); const tb = words(b.text)
      const negA = NEG.test(ta); const negB = NEG.test(tb)
      // tira a parte negada antes de procurar a forma positiva ("não deve" não conta como "deve")
      const posA = POS.test(ta.replace(NEG, ' ')); const posB = POS.test(tb.replace(NEG, ' '))
      if (!((negA && posB) || (negB && posA))) continue
      const oa = objOf(a); const ob = objOf(b)
      const overlap = oa && ob && (oa === ob || oa.includes(ob) || ob.includes(oa))
      // Coocorrência de palavras-chave (pelo menos 2 palavras de 4 ou mais letras depois de deduplicar)
      const seg = (t) => new Set((t.match(/[a-zà-ÿ0-9]{4,}/g) || []))
      const sa = seg(ta); const sb = seg(tb)
      let common = 0
      for (const x of sa) if (sb.has(x)) common += 1
      if (common >= 2 || (overlap && common >= 1)) {
        out.push({ a: a.id, b: b.id, reason: overlap ? `o objeto se sobrepõe (${oa.slice(0, 20)}) e uma regra exige enquanto a outra proíbe` : `${common} temas em comum, e uma regra exige enquanto a outra proíbe` })
      }
    }
  }
  return out.slice(0, 10)
}

/** Cobertura do critério em três faixas: avaliável (tem bind) / meio avaliável (tem fonte de fato mas não declarou bind) / não avaliável (semântica). */
export function bindCoverage(rules) {
  const tiers = { redline: { total: 0, withBind: 0 }, hard: { total: 0, withBind: 0 }, soft: { total: 0, withBind: 0 } }
  let withBind = 0
  const noBind = []
  for (const r of rules) {
    const tier = r.tier || (r.kind === 'constraint' ? 'redline' : 'hard')
    const binds = Array.isArray(r.observe?.binds) ? r.observe.binds : (r.observe?.bind ? [r.observe.bind] : [])
    if (!tiers[tier]) tiers[tier] = { total: 0, withBind: 0 }
    tiers[tier].total += 1
    if (binds.length) { tiers[tier].withBind += 1; withBind += 1 }
    else noBind.push(r.id)
  }
  const total = rules.length || 1
  return { total: rules.length, withBind, rate: Number((withBind / total).toFixed(2)), byTier: tiers, noBind }
}

/** Evidência que dá para apontar: o critério consegue produzir seq / caminho (avaliação estática, olhando o tipo do bind). */
const EVIDENCE_OK = new Set(['regex', 'path-boundary', 'never', 'approval-gated', 'bypass', 'wal', 'turn-condition', 'declare-first', 'phase-gap', 'field-presence', 'doc-refs', 'change-gate', 'command-audit', 'job-dangling', 'permission-change', 'explain-first', 'sequence-order', 'count-threshold', 'duration', 'per-turn-cap'])
export function evidenceAbility(rules) {
  const out = { ok: 0, weak: 0, none: 0, weakRules: [] }
  for (const r of rules) {
    const binds = Array.isArray(r.observe?.binds) ? r.observe.binds : (r.observe?.bind ? [r.observe.bind] : [])
    if (!binds.length) { out.none += 1; continue }
    const weak = binds.filter((b) => !EVIDENCE_OK.has(b.type) || (b.type === 'metric' && !b.key))
    if (weak.length) { out.weak += 1; out.weakRules.push({ id: r.id, types: weak.map((b) => b.type) }) }
    else out.ok += 1
  }
  return out
}

export function hygieneReport(configuredPath = '') {
  const src = resolveRuleSource(configuredPath)
  const rules = src.policy?.rules || []
  const dupes = []
  const seen = new Map()
  for (const r of rules) {
    const k = norm(r.text).slice(0, 60)
    if (!k) continue
    if (seen.has(k)) dupes.push({ a: seen.get(k), b: r.id })
    else seen.set(k, r.id)
  }
  const noBind = rules.filter((r) => {
    const binds = Array.isArray(r.observe?.binds) ? r.observe.binds : (r.observe?.bind ? [r.observe.bind] : [])
    return binds.length === 0
  }).map((r) => r.id)
  const long = rules.filter((r) => String(r.text || '').length > 200).map((r) => ({ id: r.id, chars: String(r.text).length }))
  const cost = rules.map((r) => ({ id: r.id, chars: String((r.title || '') + (r.text || '')).length }))
  const totalChars = cost.reduce((a, x) => a + x.chars, 0)
  return {
    total: rules.length,
    totalChars,
    estimatedTokens: Math.round(totalChars / 1.6),
    dupes,
    noBind,
    long,
    cost: cost.sort((a, b) => b.chars - a.chars).slice(0, 5),
    conflicts: detectConflicts(rules),
    coverage: bindCoverage(rules),
    evidence: evidenceAbility(rules),
  }
}
