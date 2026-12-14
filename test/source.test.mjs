import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { resolveRuleSource } from '../lib/source.js'

test('caminho de política explícito que não existe vira none, sem recuo', () => {
  const s = resolveRuleSource('/definitely/not/here.yaml')
  assert.equal(s.kind, 'none')
  assert.match(s.warnings[0], /não existe/)
})

test('sem política e com AGENTS.md, vira rascunho derivado do AGENTS', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rs-'))
  const agents = path.join(dir, 'AGENTS.md')
  fs.writeFileSync(agents, 'Deve conter o campo type:\nNunca delete arquivos fora do workspace\n')
  const old = process.env.DSH_RULESET_AGENTS
  const oldHome = process.env.HOME
  process.env.DSH_RULESET_AGENTS = agents
  process.env.HOME = dir
  try {
    const s = resolveRuleSource('')
    assert.equal(s.kind, 'agents-draft')
    assert.ok(s.policy.rules.length >= 1)
    assert.equal(s.policy.meta.draft, true)
  } finally {
    if (old === undefined) delete process.env.DSH_RULESET_AGENTS; else process.env.DSH_RULESET_AGENTS = old
    if (oldHome === undefined) delete process.env.HOME; else process.env.HOME = oldHome
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
