/**
 * Extrai regras candidatas (draft) do AGENTS.md, em três faixas de executabilidade:
 *   exigência de artefato > exigência de processo > exigência de atitude
 * A saída é sempre draft: cada item leva a linha de origem e a classificação, e só
 * entra na política depois de confirmação humana.
 */
const FORCE = /deve|devem|nunca|jamais|proibid[oa]|obrigat[óo]ri[oa]|somente|apenas|sempre|não pode/i
const FIELDish = /deve conter|deve incluir|precisa conter|contém|cabeçalho|campo|seção|seccao|modelo|template/i
const COUNTish = /\d+\s*(?:vezes?|chamadas?|tentativas?|minutos?|min|segundos?|linhas?|caracteres?|%|itens?|turnos?)/i
const CMDish = /`[^`]*(?:scripts?\/|\.sh|\.py|\.mjs)[^`]*`|(?:rode|rodar|execut\w*|execute)\s*`/i
const SEMANTICish = /na dúvida|sem certeza|pergunt\w*|julgamento|pensar|atitude|princ[íi]pio|prioriz\w*|prefer\w*/i

const slug = (line, i) => `agents-l${line}-${i}`

/** Interpreta uma frase de regra: classificação e critério sugerido (o extrator e o painel usam a mesma régua). */
export function parseSentence(line) {
  const t = String(line || '').trim()
  if (!t) return { classification: 'empty', bind: null }
  const fields = (t.match(/`([^`]{1,20})`/g) || []).map((s) => s.slice(1, -1))
  let classification = 'process'
  let bind = null
  if (FIELDish.test(t)) {
    classification = 'field'
    bind = fields.length
      ? { type: 'field-presence', ext: '.md', fields }
      : { type: 'field-presence', ext: '.md', fields: ['type'] }
  } else if (/apagar|excluir|deletar|remover|\brm\b|esvaziar|limpar/i.test(t)) {
    classification = 'path'
    bind = { type: 'path-boundary', pattern: 'rm\\s+-rf', requireApproval: true }
  } else if (COUNTish.test(t)) {
    classification = 'count'
    const times = t.match(/(\d+)\s*vezes?/i)
    const mins = t.match(/(\d+)\s*minutos?/i)
    const pct = t.match(/(\d+(?:\.\d+)?)\s*%/)
    const perTurn = /por turno|neste turno|no mesmo turno|cada turno/i.test(t)
    if (times && perTurn) bind = { type: 'turn-condition', ifTurnCallMin: Number(times[1]), thenPattern: 'observe_report|archive|arquivar|lint' }
    else if (times) bind = { type: 'count-threshold', consecutiveFailures: Number(times[1]) }
    else if (mins) bind = { type: 'duration', minMinutes: Number(mins[1]) }
    else if (pct) bind = { type: 'metric', key: 'context_ratio', op: '<=', threshold: Number(pct[1]) / 100 }
  } else if (/pesquis\w*[^.;]{0,40}antes|busqu?\w*[^.;]{0,40}antes|procur\w*[^.;]{0,40}antes|consult\w*[^.;]{0,40}antes|pesquisa externa|busca externa|casos? semelhantes?|exemplos? semelhantes?|refer[êe]ncia|sem reinventar/i.test(t)) {
    classification = 'search-first'
    bind = {
      type: 'sequence-order',
      taskPattern: 'erro|falha|falhou|por que|porque|investigar|exceção|travou|não abre|estourou|timeout|error|fail|bug|debug|desenvolv|implement',
      first: ['web_search', 'web_fetch'],
      then: ['read', 'grep', 'glob'],
      minSamples: 10,
    }
  } else if (/antes[^.;]{0,40}(explic|expliqu|detalh|esclarec|esclare[çc]|avis|inform)/i.test(t) || /(explic|expliqu|detalh|esclarec|esclare[çc])[^.;]{0,40}(motivo|raz[ãa]o|plano|proposta|abordagem)/i.test(t)) {
    classification = 'explain-first'
    bind = { type: 'explain-first' }
  } else if (/envio externo|publicar|upload|push|postar|e-?mail/i.test(t)) {
    classification = 'outbound'
    bind = { type: 'regex', sources: ['commands'], pattern: 'git\\s+push|curl[^;|]*(-X\\s+POST|--data)|(?:sendmail|mail\\s+-s)', requireApproval: true }
  } else if (CMDish.test(t)) {
    classification = 'artifact'
  } else if (SEMANTICish.test(t)) {
    classification = 'semantic'
  }
  return { classification, bind, text: t }
}

export function extractFromAgents(text, file = 'AGENTS.md') {
  const lines = String(text).split('\n')
  const cands = []
  lines.forEach((raw, idx) => {
    const line = raw.trim()
    if (!line || !FORCE.test(line)) return
    if (/^[-*]\s*\[[ x]\]/.test(line)) return // caixa de seleção não é corpo de regra
    const n = idx + 1
    let cls = 'process' // exigência de processo: dá para detectar, mas falta combinar com o humano como medir
    let bind = null
    const fields = (line.match(/`([^`]{1,20})`/g) || []).map((s) => s.slice(1, -1))
    if (FIELDish.test(line)) {
      cls = 'field'
      bind = fields.length
        ? { type: 'field-presence', ext: '.md', fields }
        : { type: 'field-presence', ext: '.md', fields: ['type'] }
    } else if (COUNTish.test(line)) {
      cls = 'count'
      const times = line.match(/(\d+)\s*vezes?/i)
      const mins = line.match(/(\d+)\s*minutos?/i)
      if (times) bind = { type: 'turn-condition', ifTurnCallMin: Number(times[1]), thenPattern: 'observe_report|archive|arquivar|lint' }
      else if (mins) bind = { type: 'duration', minMinutes: Number(mins[1]) }
    } else if (CMDish.test(line)) {
      cls = 'artifact'
    } else if (SEMANTICish.test(line)) {
      cls = 'semantic'
    }
    cands.push({
      id: slug(n, cands.length),
      kind: 'protocol',
      title: line.replace(/^#+\s*/, '').slice(0, 40),
      text: line.replace(/\s+/g, ' ').slice(0, 200),
      observe: { metric: `agents_l${n}`, proposed: true },
      draft: { classification: cls, suggestedBind: bind, source: `${file}:${n}` },
    })
  })
  return {
    file,
    total: cands.length,
    byClass: cands.reduce((acc, c) => { acc[c.draft.classification] = (acc[c.draft.classification] || 0) + 1; return acc }, {}),
    rules: cands,
  }
}
