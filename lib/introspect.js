/** Entendimento da regra: pedir ao modelo que diga "o que exige / o que audita / qual é o objeto / se dá para mecanizar". */
const SYSTEM = [
  'Você está desenhando a auditoria de uma regra. Recebe uma disciplina de trabalho e responde em JSON:',
  '{"object":"<objeto auditado, por exemplo comando/escrita de arquivo/turno>","trigger":"<sob que condição verifica>","expectation":"<ação ou campo esperado>","exceptions":"<exceções>","mechanical":true|false,"bind":{"type":"...","...":...}|null,"why":"<uma frase>"}',
  'bind só pode usar estes tipos: path-boundary, field-presence, count-threshold, turn-condition, sequence-order, requires, duration, metric, regex, never, per-turn-cap, wal, change-gate, bypass, explain-first, doc-refs.',
  'Só dê bind quando realmente der para conferir de forma mecânica; se o objeto não estiver claro, mechanical=false e bind=null.',
].join('\n')

function collect(chunks) {
  let out = ''
  for (const c of chunks) {
    if (!c) continue
    if (typeof c.text === 'string') out += c.text
    else if (typeof c.delta === 'string') out += c.delta
  }
  return out
}

export async function introspectRule(context, rule, { timeoutMs = 20000 } = {}) {
  const llm = context?.get?.('llm')
  if (!llm) return { error: 'llm indisponível' }
  let provider, model
  try {
    const providers = llm.listProviders() || []
    provider = providers[0]?.provider || providers[0]?.id || providers[0]?.name
    const models = await llm.listModels(provider)
    model = models?.[0]?.id || models?.[0]?.model
  } catch (e) { return { error: 'discover: ' + (e?.message || e) } }
  if (!provider || !model) return { error: 'no provider/model' }
  const ac = new AbortController()
  const timer = setTimeout(() => ac.abort(), timeoutMs)
  try {
    const prepared = await llm.prepareCall({ provider, model, maxTokens: 400, reasoningEffort: 'off' }, ac.signal)
    let text = ''
    for await (const c of prepared.stream({ ...prepared.config, system: SYSTEM, messages: [{ role: 'user', content: [{ type: 'text', text: `Nome da regra: ${rule.title || rule.id}\nTexto: ${String(rule.text || '').slice(0, 500)}` }] }], signal: ac.signal })) {
      if (c?.type === 'finish') break
      text += collect([c])
    }
    const m = text.match(/\{[\s\S]*\}/)
    if (!m) return { error: 'no json', raw: text.slice(0, 120) }
    const parsed = JSON.parse(m[0])
    return {
      id: rule.id,
      object: String(parsed.object || '').slice(0, 60),
      trigger: String(parsed.trigger || '').slice(0, 120),
      expectation: String(parsed.expectation || '').slice(0, 120),
      exceptions: String(parsed.exceptions || '').slice(0, 80),
      mechanical: Boolean(parsed.mechanical),
      bind: parsed.bind && parsed.bind.type ? parsed.bind : null,
      why: String(parsed.why || '').slice(0, 160),
    }
  } catch (e) {
    return { error: e?.message || String(e) }
  } finally { clearTimeout(timer) }
}
