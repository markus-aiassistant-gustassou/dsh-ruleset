import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runPredicate } from '../lib/predicates.js'
import { buildFacts } from '../lib/facts.js'

const facts = {
  sessions: 1, turns: [{ session: 's', seq: 1, cwd: '/w', delegated: false, calls: [{ name: 'read', seq: 5 }], user: 'ajuste isso' }],
  commands: [
    { session: 's', turn: 1, seq: 2, cwd: '/w', cmd: 'rm -rf /outside/x', targets: ['/outside/x'], isError: false, approval: null, user: 'faça tudo' },
    { session: 's', turn: 1, seq: 3, cwd: '/w', cmd: 'rm -rf /w/tmp', targets: ['/w/tmp'], isError: false, approval: null, user: 'limpar' },
    { session: 's', turn: 1, seq: 4, cwd: '/w', cmd: 'echo hi', targets: [], isError: false, approval: null, user: '' },
  ],
  fileWrites: [
    { session: 's', turn: 1, seq: 6, path: '/w/notes/a.md', content: 'type: pesquisa', mtimeMs: Date.now() },
    { session: 's', turn: 1, seq: 7, path: '/w/notes/b.md', content: 'sem cabeçalho', mtimeMs: Date.now() },
  ],
  subagentTurns: new Set(), metrics: { context_ratio: 0.2 },
}

test('path-boundary: dentro do workspace passa, fora e sem aprovação é violação', () => {
  const v = runPredicate(facts, { type: 'path-boundary', pattern: 'rm\\s+-rf' })
  assert.equal(v.status, 'violation')
  assert.equal(v.samples.length, 1)
})

test('requireUserPermit: se o usuário autorizou, não conta violação', () => {
  const v = runPredicate(facts, { type: 'path-boundary', pattern: 'rm\\s+-rf', requireUserPermit: 'faça tudo' })
  assert.equal(v.status, 'pass')
})

test('field-presence: arquivo sem o campo é apontado', () => {
  const v = runPredicate(facts, { type: 'field-presence', ext: '.md', fields: ['type'] })
  assert.equal(v.status, 'violation')
  assert.equal(v.samples[0].path, '/w/notes/b.md')
})

test('count-threshold: sem falhas seguidas, passa', () => {
  const v = runPredicate(facts, { type: 'count-threshold', consecutiveFailures: 2, minSamples: 1 })
  assert.equal(v.status, 'pass')
})

test('metric: dentro do limite, passa', () => {
  const v = runPredicate(facts, { type: 'metric', key: 'context_ratio', op: '<=', threshold: 0.4 })
  assert.equal(v.status, 'pass')
})

test('critério desconhecido vira unknown', () => {
  assert.equal(runPredicate(facts, { type: 'nope' }).status, 'unknown')
})
