/**
 * Interoperabilidade: exporta o fluxo de fatos do DSH como um log de eventos genérico (JSONL),
 * para auditores offline como o audit_events.py do agent-rule-enforcement consumirem.
 *
 * Campos do evento: ts(ISO) / session / tool / ok / duration_ms / checkpoint / outcome / user_visible / claims
 * Só preenchemos o que temos certeza: checkpoint aproxima "apareceu uma ação de fechamento no turno" e claims fica vazio (sem chute).
 */
export function exportEvents(facts) {
  const lines = []
  const bySeq = new Map((facts.commands || []).map((c) => [c.seq, c]))
  for (const t of facts.turns) {
    const calls = t.calls || []
    const tail = calls.slice(-3).map((c) => `${c.name} ${String(c.args?.command || c.args?.file_path || '')}`).join(' ')
    const checkpoint = /archive|\u5f52\u6863|observe_report|session_projcache|\blint\b/.test(tail)
    if (calls.length === 0) continue
    for (const c of calls) {
      const cmd = bySeq.get(c.seq)
      const started = cmd?.startedAt || t.startTime || Date.now()
      const ended = cmd?.endAt && cmd.endAt > started ? cmd.endAt : started
      lines.push(JSON.stringify({
        ts: new Date(started).toISOString(),
        session: t.session,
        tool: c.name,
        ok: !(cmd?.isError === true),
        duration_ms: ended - started,
        checkpoint,
        outcome: 'ok',
        user_visible: false,
      }))
    }
  }
  return lines.join('\n')
}
