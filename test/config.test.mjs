import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Config, plain, resolveConfig } from '../lib/config.js'
import * as plugin from '../lib/index.js'

test('Config exporta os campos da página de settings como volatile com os padrões do patch', () => {
  const parsed = Config({})
  for (const field of ['policyPath', 'guardEnabled', 'injectMode', 'includeHeader', 'windowHours', 'playbook']) {
    assert.equal(typeof parsed[field].get, 'function', `${field} deveria ser volatile`)
  }
  assert.equal(parsed.policyPath.get(), '')
  assert.equal(parsed.guardEnabled.get(), true)
  assert.equal(parsed.injectMode.get(), 'compact')
  assert.equal(parsed.includeHeader.get(), true)
  assert.equal(parsed.windowHours.get(), 720)
  assert.equal(parsed.playbook.get(), true)
  assert.deepEqual(parsed.guardPatterns, [])
  assert.equal(typeof plugin.Config, 'function', 'lib/index.js precisa exportar Config')
})

test('plain e resolveConfig desembrulham referências volatile ao vivo', () => {
  assert.equal(plain({ get: () => 7 }), 7)
  assert.equal(plain({ get: () => ({ get: () => 'valor' }) }), 'valor')
  const live = {
    policyPath: { get: () => '/tmp/policy.yaml' },
    guardEnabled: { get: () => false },
    injectMode: { get: () => 'full' },
    includeHeader: { get: () => false },
    windowHours: { get: () => 48 },
    playbook: { get: () => false },
    guardPatterns: { get: () => ['^rm\\b'] },
  }
  assert.deepEqual(resolveConfig(live), {
    policyPath: '/tmp/policy.yaml',
    guardEnabled: false,
    injectMode: 'full',
    includeHeader: false,
    windowHours: 48,
    playbook: false,
    guardPatterns: ['^rm\\b'],
  })
  assert.deepEqual(resolveConfig(Config({})), {
    policyPath: '',
    guardEnabled: true,
    injectMode: 'compact',
    includeHeader: true,
    windowHours: 720,
    playbook: true,
    guardPatterns: [],
  })
})

test('apply lê a configuração ao vivo sem remontar o plugin (policy, injeção, playbook e guarda)', async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'ruleset-live-'))
  const oldHome = process.env.HOME
  process.env.HOME = home
  const policyFile = path.join(home, 'custom-policy.yaml')
  fs.writeFileSync(policyFile, [
    'version: 1',
    'rules:',
    '  - id: rule-a',
    '    kind: protocol',
    '    title: Rule A',
    '    text: Never delete outside the workspace',
    '',
  ].join('\n'))
  const state = {
    policyPath: '',
    guardEnabled: true,
    injectMode: 'compact',
    includeHeader: true,
    windowHours: 720,
    playbook: true,
    guardPatterns: [],
  }
  const live = Object.fromEntries(Object.keys(state).map((key) => [key, { get: () => state[key] }]))
  const sections = {}
  let guardHandler = null
  const ctx = {
    effect: (fn) => fn(),
    inject: () => () => {},
    systemPrompt: { section: (section) => { sections[section.name] = section; return () => {} } },
    tools: { register: () => () => {} },
    on: (event, handler) => { if (event === 'tools/pre-execute') guardHandler = handler; return () => {} },
  }
  plugin.apply(ctx, live)
  try {
    const rulesSection = sections.RULESET
    const playbookSection = sections['RULESET-PLAYBOOK']
    assert.ok(rulesSection && playbookSection, 'as duas seções do prompt devem ser registradas')
    assert.doesNotMatch(rulesSection.text(), /Rule A/, 'sem política não há regras carregadas')
    state.policyPath = policyFile
    assert.match(rulesSection.text(), /Rule A[^\n]*Never delete outside the workspace/s)
    state.injectMode = 'off'
    assert.equal(rulesSection.text(), '', 'injectMode volatile off deve valer ao vivo')
    state.injectMode = 'compact'
    assert.match(rulesSection.text(), /Rule A/)
    assert.match(playbookSection.text(), /# Experiência com critérios/)
    state.playbook = false
    assert.equal(playbookSection.text(), '', 'playbook volatile false deve valer ao vivo')
    state.playbook = true
    assert.match(playbookSection.text(), /# Experiência com critérios/)

    assert.equal(typeof guardHandler, 'function', 'a guarda deveria registrar o handler')
    const next = async () => ({ kind: 'allow' })
    const blocked = await guardHandler({ name: 'bash', arguments: { command: 'sudo ls' } }, next)
    assert.equal(blocked.kind, 'ask')
    state.guardEnabled = false
    const allowed = await guardHandler({ name: 'bash', arguments: { command: 'sudo ls' } }, next)
    assert.equal(allowed.kind, 'allow', 'guardEnabled volatile false deve valer ao vivo')
  } finally {
    if (oldHome === undefined) delete process.env.HOME
    else process.env.HOME = oldHome
    fs.rmSync(home, { recursive: true, force: true })
  }
})
