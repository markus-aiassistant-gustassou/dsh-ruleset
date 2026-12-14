import test from 'node:test'
import assert from 'node:assert/strict'

test('o plugin carrega e registra ferramentas e rotas (evita que erro de sintaxe ou import duplicado derrube o pacote inteiro)', async () => {
  const mod = await import('../lib/index.js')
  const entries = []
  const ctx = {
    effect: (fn) => fn(),
    inject: (deps, cb) => cb({
      get: () => ({ fetch: { register: (o) => { entries.push(o.path); return () => {} } } }),
      effect: (fn) => fn(),
    }),
    systemPrompt: { section: () => () => {} },
    tools: { register: (t) => { entries.push(`tool:${t.name}`); return () => {} } },
  }
  mod.apply(ctx, {})
  assert.ok(entries.includes('tool:ruleset_audit'), 'falta ruleset_audit')
  assert.ok(entries.includes('tool:ruleset_parse'), 'falta ruleset_parse')
  assert.ok(entries.includes('/api/dsh-ruleset/report'), 'falta a rota report')
  assert.ok(entries.includes('/api/dsh-ruleset/judge'), 'falta a rota judge')
})
