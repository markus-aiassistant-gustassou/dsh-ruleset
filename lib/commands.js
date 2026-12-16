/**
 * Canal de comandos do host: `/ruleset <json>`. A UI usa este caminho quando não existe rota HTTP (no aplicativo de desktop).
 * Só faz o despacho; a implementação fica em service.js.
 */
import { createService } from './service.js'

export function registerCommands(ctx, configOf) {
  if (typeof ctx?.inject !== 'function') return () => {}
  let dispose = () => {}
  const sub = ctx.inject(['commands'], (scope) => {
    const commands = scope.get?.('commands')
    if (!commands?.register) return
    const svc = createService(ctx, configOf)
    const off = commands.register({
      definitionId: 'dsh-ruleset:dispatch',
      name: 'ruleset',
      description: 'canal interno do ruleset: /ruleset {"op":"report","args":{...}}',
      recordInput: false,
      input: { hint: '{"op":"report","args":{}}' },
      handler: async (invocation) => {
        const raw = String(invocation?.rawInput || '').trim()
        let req = null
        try { req = JSON.parse(raw) } catch { return { kind: 'error', text: 'JSON inválido: ' + raw.slice(0, 80) } }
        const op = String(req?.op || '')
        const fn = svc[op]
        if (typeof fn !== 'function') return { kind: 'error', text: 'operação desconhecida: ' + op }
        try {
          const out = await fn(req.args || {})
          return { kind: 'success', text: JSON.stringify(out) }
        } catch (e) {
          return { kind: 'error', text: 'a operação falhou: ' + (e?.message || String(e)) }
        }
      },
    })
    dispose = typeof off === 'function' ? off : () => {}
  })
  return () => { dispose(); sub?.() }
}
