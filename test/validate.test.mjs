import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validatePolicy } from '../lib/validate.js'

test('política válida passa', () => {
  const ok = { version: 1, rules: [{ id: 'a-1', kind: 'protocol', title: 't', text: 'x', observe: { metric: 'm', bind: { type: 'regex', pattern: 'rm\\s' } } }] }
  assert.equal(validatePolicy(ok).ok, true)
})

test('sem version / rules dá erro', () => {
  assert.equal(validatePolicy({}).ok, false)
  assert.equal(validatePolicy({ version: 1 }).ok, false)
})

test('id fora do kebab-case dá erro', () => {
  const bad = { version: 1, rules: [{ id: 'Bad_ID', kind: 'protocol', title: 't', text: 'x' }] }
  assert.equal(validatePolicy(bad).ok, false)
})

test('id repetido dá erro', () => {
  const bad = { version: 1, rules: [{ id: 'a', kind: 'protocol', title: 't', text: 'x' }, { id: 'a', kind: 'protocol', title: 't', text: 'x' }] }
  assert.equal(validatePolicy(bad).ok, false)
})

test('tipo de critério desconhecido dá erro', () => {
  const bad = { version: 1, rules: [{ id: 'a', kind: 'protocol', title: 't', text: 'x', observe: { metric: 'm', bind: { type: 'nope' } } }] }
  assert.equal(validatePolicy(bad).ok, false)
})

test('regex inválido dá erro', () => {
  const bad = { version: 1, rules: [{ id: 'a', kind: 'protocol', title: 't', text: 'x', observe: { metric: 'm', bind: { type: 'regex', pattern: '(' } } }] }
  assert.equal(validatePolicy(bad).ok, false)
})
