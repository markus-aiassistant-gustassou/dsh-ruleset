/**
 * Sugestões para escrever regras: transforma em checagem reutilizável aquela experiência de "como ajustar um critério de tarefa longa".
 * Base (lição da revisão de 2026-11-24):
 *  - o critério precisa ser avaliável na hora de começar; contar ou medir só no fim do turno não serve como portão
 *  - as isenções precisam estar escritas na regra, senão o modelo inventa desculpa
 *  - todo limiar precisa de origem, senão o número fica variando
 *  - o objeto precisa ser estreitado (pathPattern / excludePath), senão atinge arquivo sem relação
 */

const POST_HOC = /fim do turno|fim desta rodada|depois do fato|estat[íi]stica do turno|acumulad|dura[çc][ãa]o total|passados? .* segundos?|termin(ou|ar) de rodar/i
const HAS_EXEMPT = /isen[çc]|exce[çc]|exceto|salvo se|tarefa curta|pode n[ãa]o fazer|dispensad/i
const THRESHOLD = /\d+\s*(vezes?|segundos?|minutos?|horas?|%|ocorr[êe]ncias?|chamadas?)/i

/** Sugestão de coluna: decide se a regra vai em "passar disso é acidente / precisa de avaliação mecânica / só dica". */
export function tierAdvice(rule) {
  const text = String(rule.text || '')
  const cur = rule.tier || (rule.kind === 'constraint' ? 'redline' : 'hard')
  const binds = Array.isArray(rule.observe?.binds) ? rule.observe.binds : (rule.observe?.bind ? [rule.observe.bind] : [])
  const redWords = /credencia|privacidade|envio externo|excluir|apagar|remover|eleva[çc][ãa]o de privil[ée]gio|sudo|burla|bypass|vazament|n[ãa]o pode|proibid/i
  let want = 'hard'
  let why = 'Precisa de avaliação mecânica, então vai na restrição rígida'
  if (redWords.test(text) && (rule.kind === 'constraint' || /nunca|nenhuma exce[çc][ãa]o/.test(text))) { want = 'redline'; why = 'Envolve linha vermelha intransponível (credencial/privacidade/destrutivo/elevação de privilégio)' }
  else if (!binds.length) { want = 'soft'; why = 'Não tem critério mecânico, só pode servir de dica, então vai na regra flexível' }
  if (want === cur) return null
  return { level: 'info', code: 'tier', say: `Sugestão: colocar na coluna "${want === 'redline' ? 'Linha vermelha' : want === 'hard' ? 'Restrição rígida' : 'Regra flexível'}" (hoje está em ${cur})`, fix: why, action: { kind: 'set-tier', tier: want } }
}

export function adviseRule(rule) {
  const text = String(rule.text || '')
  const binds = Array.isArray(rule.observe?.binds) ? rule.observe.binds : (rule.observe?.bind ? [rule.observe.bind] : [])
  const out = []
  const push = (level, code, say, fix, action) => out.push({ level, code, say, fix, action: action || null })

  if (!binds.length) {
    push('info', 'no-predicate', 'Esta regra não tem critério mecânico, entra apenas como dica na injeção', 'Se ela na verdade pode ser mecanizada, use a sugestão de "saúde das regras"; senão, mantenha só como dica', { kind: 'suggest-bind' })
  }

  for (const b of binds) {
    // Critério posterior: depende de número que só dá para calcular no fim do turno
    if ((b.type === 'turn-condition' || b.type === 'duration' || b.type === 'count-threshold') && POST_HOC.test(text)) {
      push('warn', 'post-hoc', `"${rule.title || rule.id}" depende de estatística feita depois (contagem ou duração que só se conhece no fim do turno), não dá para decidir na hora de começar e não serve como portão`, 'Transforme em algo avaliável no começo, por exemplo declare-first (declarar o plano antes), e rebaixe contagem e duração para verificador posterior', { kind: 'replace-bind', bind: { type: 'declare-first', maxExemptCalls: 2 } })
    }
    // Falta de isenção
    if ((b.type === 'turn-condition' || b.type === 'declare-first') && !HAS_EXEMPT.test(text)) {
      push('warn', 'no-exemption', `"${rule.title || rule.id}" não escreve isenções, então o modelo inventa desculpa para pular`, 'Escreva a isenção de forma explícita: ação única + sem busca externa + até N chamadas, e a isenção precisa dizer o motivo', { kind: 'append-text', text: '(Isenção: ação única, sem busca externa, até 2 chamadas está isenta; a isenção precisa dizer o motivo)' })
    }
    // Objeto sem estreitamento
    if (b.type === 'field-presence' && !b.pathPattern && !b.excludesPath && !b.excludePath) {
      push('warn', 'no-scope', `"${rule.title || rule.id}" verifica campos sem limitar o alcance dos arquivos, então atinge todo .md`, 'Acrescente pathPattern (por exemplo notas|saída|pesquisa) e excludePath (AGENTS|README|SKILL)', { kind: 'update-bind', patch: { pathPattern: '(^|/)(output|notes|records|reports)/|pesquisa|research', excludePath: '(AGENTS|README|CLAUDE|SKILL)\\.md$' } })
    }
    // Limiar sem origem
    if (THRESHOLD.test(text) && !/medido|medi[çc][ãa]o|calibrad|calibra[çc][ãa]o|com base|origem|veio de/.test(text)) {
      push('info', 'no-source', `"${rule.title || rule.id}" tem números sem indicar de onde vieram`, 'Acrescente uma frase "o limiar veio de medição ou calibração", senão depois ninguém tem coragem de mexer', { kind: 'append-text', text: '(Origem do limiar: medição ou calibração)' })
    }
    // metric sem key
    if (b.type === 'metric' && !b.key) push('error', 'metric-no-key', `"${rule.title || rule.id}" tem metric sem key`, 'Preencha key (por exemplo context_ratio) e a direção op', { kind: 'update-bind', patch: { key: 'context_ratio', op: '<=', threshold: 0.4 } })
  }
  const tier = tierAdvice(rule)
  if (tier) out.push(tier)
  return { id: rule.id, title: rule.title, tier: rule.tier, suggestions: out }
}

export function adviseAll(rules) {
  const items = []
  for (const r of rules) {
    const a = adviseRule(r)
    if (a.suggestions.length) items.push(a)
  }
  const count = (lv) => items.reduce((n, i) => n + i.suggestions.filter((s) => s.level === lv).length, 0)
  return { items, summary: { rules: rules.length, rulesWithAdvice: items.length, error: count('error'), warn: count('warn'), info: count('info') } }
}
