/**
 * Validação da policy: sem dependências, confere item por item as restrições centrais de schema/policy.schema.json.
 * Objetivo: uma policy ruim precisa dar erro, e não virar unknown em silêncio.
 */
const KINDS = new Set(['constraint', 'protocol'])
const MECHANISMS = new Set(['instruction', 'hook', 'tool'])
import { PREDICATE_DOCS, PREDICATES } from './predicates.js'

// A lista de tipos de critério permitidos segue a implementação de predicates.js, para as duas listas não divergirem
const PREDICATE_TYPES = new Set([...Object.keys(PREDICATE_DOCS), ...Object.keys(PREDICATES)])

/** Parâmetros obrigatórios de cada tipo de critério: se falta, o "critério não se sustenta" e é preciso dar erro em vez de passar em silêncio. */
const REQUIRED_PARAMS = {
  'path-boundary': [['pattern']],
  'field-presence': [['fields']],
  'count-threshold': [['consecutiveFailures']],
  'turn-condition': [['ifTurnCallMin'], ['thenPattern']],
  'sequence-order': [['taskPattern'], ['first'], ['then']],
  requires: [['ifPathPattern', 'ifContentPattern']],
  duration: [['minMinutes']],
  metric: [['key'], ['threshold']],
  regex: [['pattern']],
  'explain-first': [],
}

function checkParams(bind, at, errors, warnings) {
  const req = REQUIRED_PARAMS[bind.type]
  if (!req) return
  for (const group of req) {
    const ok = group.some((k) => {
      const v = bind[k]
      if (Array.isArray(v)) return v.length > 0
      return v !== undefined && v !== null && v !== ''
    })
    if (!ok) warnings.push(`${at}.observe.bind sem ${group.join(' ou ')} (o critério ${bind.type} não se sustenta e vai sair como unknown)`)
  }
}

export function validatePolicy(policy) {
  const errors = []
  const warnings = []
  if (!policy || typeof policy !== 'object') return { ok: false, errors: ['a policy não é um objeto'] }
  if (typeof policy.version !== 'number') errors.push('version precisa ser um número')
  if (!Array.isArray(policy.rules)) return { ok: false, errors: [...errors, 'rules precisa ser uma lista'] }
  const ids = new Set()
  policy.rules.forEach((r, i) => {
    const at = `rules[${i}]`
    if (!r || typeof r !== 'object') { errors.push(`${at} não é um objeto`); return }
    if (!r.id || !/^[a-z][a-z0-9-]*$/.test(r.id)) errors.push(`${at}.id inválido (exige kebab-case)`)
    else if (ids.has(r.id)) errors.push(`${at}.id repetido: ${r.id}`)
    else ids.add(r.id)
    if (!KINDS.has(r.kind)) errors.push(`${at}.kind precisa ser constraint|protocol`)
    if (!r.title) errors.push(`${at}.title ausente`)
    if (!r.text) errors.push(`${at}.text ausente`)
    if (r.mechanism && !MECHANISMS.has(r.mechanism)) errors.push(`${at}.mechanism inválido`)
    const b = r.observe?.bind
    if (b) {
      if (!PREDICATE_TYPES.has(b.type)) errors.push(`${at}.observe.bind.type desconhecido: ${b.type}`)
      else checkParams(b, at, errors, warnings)
      for (const [i, x] of (Array.isArray(r.observe?.binds) ? r.observe.binds.entries() : [])) {
        if (!x || !PREDICATE_TYPES.has(x.type)) errors.push(`${at}.observe.binds[${i}].type desconhecido: ${x?.type}`)
        else checkParams(x, `${at}.observe.binds[${i}]`, errors, warnings)
      }
      for (const key of ['pattern', 'thenPattern', 'ifPattern', 'ifPathPattern', 'ifContentPattern', 'excludePath', 'requireUserPermit', 'pathPattern']) {
        if (b[key]) {
          try { new RegExp(b[key]) } catch (e) { errors.push(`${at}.observe.bind.${key} não é um regex válido: ${e.message}`) }
        }
      }
      if (b.minSamples !== undefined && !(Number(b.minSamples) > 0)) errors.push(`${at}.observe.bind.minSamples precisa ser > 0`)
    }
  })
  return { ok: errors.length === 0, errors, warnings }
}
