import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dedupeRules } from '../lib/dedupe.js'

test('regra que já está no AGENTS.md não é injetada de novo', () => {
  const agents = '**Nunca** grave credenciais em arquivo; deve conter o cabeçalho type:'
  const rules = [
    { id: 'a', text: 'Nunca grave credenciais em arquivo' },
    { id: 'b', text: 'Esta é uma regra nova, que não existe no AGENTS' },
  ]
  const r = dedupeRules(rules, agents)
  assert.deepEqual(r.kept.map((x) => x.id), ['b'])
  assert.deepEqual(r.skipped.map((x) => x.id), ['a'])
})

test('sem conteúdo do AGENTS, tudo é mantido', () => {
  const rules = [{ id: 'a', text: 'x' }]
  assert.equal(dedupeRules(rules, '').kept.length, 1)
})
