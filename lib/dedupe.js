/**
 * Deduplicação da injeção: o próprio DSH já injeta o AGENTS.md do workspace.
 * Se o texto da regra já aparece no AGENTS.md, ele não é injetado de novo (mas continua participando da avaliação).
 * Só leitura, não grava nenhum arquivo do usuário: ao remover o plugin, o prompt e o AGENTS.md ficam como estavam.
 */
const norm = (s) => String(s || '')
  .replace(/[`*_#>]/g, '')
  .replace(/\s+/g, '')
  .toLowerCase()

export function dedupeRules(rules, agentsText) {
  const hay = norm(agentsText)
  if (!hay) return { kept: rules, skipped: [] }
  const kept = []
  const skipped = []
  for (const r of rules) {
    const probe = norm(r.text).slice(0, 40)
    if (probe && hay.includes(probe)) skipped.push(r)
    else kept.push(r)
  }
  return { kept, skipped }
}
