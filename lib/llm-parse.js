/**
 * Usa o modelo do host para transformar "uma frase de regra" em critérios executáveis;
 * se falhar, as camadas de cima usam a heurística.
 * Chamada só de leitura, não escreve arquivos.
 */
const SYSTEM = [
  'Você transforma uma frase de disciplina de trabalho escrita pelo usuário em uma regra verificável mecanicamente. Responda apenas com JSON.',
  'Não invente cenário de uso: todos os parâmetros precisam sair da própria frase. Se faltar parâmetro, coloque em missing; não preencha no chute.',
  'Saída: {"classification":"<rótulo curto>","bind":{...}|null,"missing":["<nome do parâmetro>"],"question":"<no máximo uma frase>","explain":"<uma explicação em linguagem simples para o usuário>","alternatives":[{"type":"<tipo de critério>","bind":{...},"say":"<o que esta regra realmente verifica>","why":"<por que dividir assim>"}]}',
  'Mecanismos de critério (bind.type) e parâmetros disponíveis:',
  '0) explain-first: antes de agir (chamar ferramenta) é preciso explicar o motivo e o plano, sem parâmetros. Tudo que for "explicar antes de operar" ou "dizer o plano antes de executar" entra aqui.',
  '1) path-boundary: o comando apagou certo tipo de caminho sem estar autorizado. Parâmetros pattern (regex JS, casa com o comando), requireApproval (bool), exemptPaths (array, pode ser vazio)',
  '2) field-presence: falta algum campo no arquivo. Parâmetros ext (ex.: .md), fields (array), pathPattern (regex, pode ser vazio)',
  '3) count-threshold: continuou tentando depois de falhas seguidas do mesmo comando. Parâmetro consecutiveFailures (número)',
  '4) turn-condition: em algum turno precisa aparecer certo tipo de ação. Parâmetros ifTurnCallMin (número), thenPattern (regex)',
  '5) sequence-order: certo tipo de tarefa deve fazer A antes de B. Parâmetros taskPattern (regex), first (array de nomes de ação), then (array de nomes de ação), minSamples (número)',
  '6) requires: se fez X, obrigatoriamente veio Y. Parâmetros ifPathPattern ou ifContentPattern (regex), minSamples (número)',
  '7) duration: uma única chamada ficou bloqueada além do limite. Parâmetro minMinutes (número)',
  '8) metric: alguma métrica da plataforma passou do limite. Parâmetros key (nome da métrica), op (<= ou >=), threshold (número)',
  '9) regex: certo padrão aparece no comando ou no conteúdo gravado. Parâmetros sources (["commands"] ou ["fileWrites"]), pattern (regex)',
  '10) never: proíbe algo em absoluto (com ou sem aprovação). Parâmetros sources, pattern (regex)',
  '11) per-turn-cap: no máximo quantas chamadas de certa ferramenta por turno. Parâmetros toolPattern (regex), maxPerTurn (número)',
  '12) bypass: o comando tenta burlar permissão ou sandbox (sudo, escrita fora do limite, execução disfarçada). Parâmetros patterns (array de regex; vazio usa o padrão)',
  '13) change-gate: o registro de mudança precisa conter as seções indicadas. Parâmetros pathPattern (regex), sections (array de nomes de seção)',
  'Se a frase inteira não puder ser verificada mecanicamente, mas puder ser dividida em sub-regras verificáveis, defina bind como null, classification como semantic e ofereça de 1 a 3 alternativas verificáveis em alternatives (cada uma {type,bind,say,why}).',
  'É proibido devolver a divisão do trabalho ao usuário: se houver uma divisão razoável, escreva em alternatives e deixe question vazio.',
  'question serve só para "falta parâmetro necessário e não dá para inferir da frase", com no máximo uma frase.',
  'Por exemplo, "fato crítico precisa de >= 2 fontes independentes" pode virar count-threshold ou field-presence (exigir no registro os campos sources e a contagem).',
  'Sempre que classification for semantic, alternatives não pode ser vazio (no mínimo 1 item); só pode ficar vazio se nem "virar exigência de campo" for possível.',
  'Divisões comuns: exigência de fonte -> field-presence (fields: sources,url,retrieved_at); piso de quantidade -> count-threshold ou regex com contagem; proibir uma ação -> regex.',
  'Use sintaxe JS no regex, curto de preferência; não invente conteúdo que o usuário não escreveu.',
].join('\n')

function collectText(chunks) {
  let out = ''
  for (const c of chunks) {
    if (!c) continue
    if (typeof c.text === 'string') out += c.text
    else if (typeof c.delta === 'string') out += c.delta
  }
  return out
}

/** Plano B semântico: deduz sub-regras verificáveis a partir de palavras-chave da frase; no mínimo uma exigência de campo aplicável. */
function heuristicAlternatives(text) {
  const t = String(text || '')
  const out = []
  if (/fonte|url|link|data de consulta|origem/i.test(t)) {
    out.push({
      type: 'field-presence',
      bind: { type: 'field-presence', ext: '.md', fields: ['sources', 'url', 'retrieved_at'] },
      say: 'exige que o registro de pesquisa traga os três campos: lista de fontes, URL da fonte e data de consulta',
      why: 'transforma "precisa ser rastreável" em campos verificáveis',
    })
  }
  const m = t.match(/(\d+)\s*(?:fontes?|origens?|canais?)(?:\s+independentes?)?/i)
  if (m) {
    out.push({
      type: 'regex',
      bind: { type: 'regex', sources: ['fileWrites'], pattern: '(?si)(?:fonte|origem).{0,200}' },
      say: `verifica se o registro lista entradas de fonte (pelo menos ${m[1]})`,
      why: 'o piso de quantidade depende do formato do registro; por ora verifica se a estrutura existe',
    })
  }
  if (!out.length) {
    out.push({
      type: 'field-presence',
      bind: { type: 'field-presence', ext: '.md', fields: ['type', 'justificativa'] },
      say: 'exige que o registro de entrega traga o campo justificativa',
      why: 'primeiro garante que o registro se explica sozinho, depois se pensa em verificações mais finas',
    })
  }
  return out.slice(0, 3)
}

export async function parseWithLlm(context, text, { timeoutMs = 12000 } = {}) {
  const llm = context?.get?.('llm')
  if (!llm || typeof llm.listProviders !== 'function') return { error: 'llm service not reachable' }
  let provider
  let model
  try {
    const providers = llm.listProviders() || []
    provider = providers[0]?.provider || providers[0]?.id || providers[0]?.name
    if (!provider) return { error: 'no provider' }
    const models = await llm.listModels(provider)
    model = models?.[0]?.id || models?.[0]?.model
    if (!model) return { error: 'no model' }
  } catch (e) { return { error: 'discover: ' + (e?.message || String(e)) } }

  const ac = new AbortController()
  const timer = setTimeout(() => ac.abort(), timeoutMs)
  try {
    const prepared = await llm.prepareCall({ provider, model, maxTokens: 500, reasoningEffort: 'off' }, ac.signal)
    const opts = {
      ...prepared.config,
      system: SYSTEM,
      messages: [{ role: 'user', content: [{ type: 'text', text }] }],
      signal: ac.signal,
    }
    const chunks = []
    for await (const c of prepared.stream(opts)) {
      if (c?.type === 'finish') break
      chunks.push(c)
    }
    const raw = collectText(chunks).trim()
    const m = raw.match(/\{[\s\S]*\}/)
    if (!m) return { error: 'no json in reply: ' + raw.slice(0, 80) }
    const parsed = JSON.parse(m[0])
    if (!parsed || typeof parsed !== 'object') return { error: 'bad json' }
    const bind = parsed.bind && typeof parsed.bind === 'object' ? parsed.bind : null
    let alternatives = Array.isArray(parsed.alternatives)
      ? parsed.alternatives.filter((a) => a && a.bind && a.bind.type).slice(0, 3).map((a) => ({
          type: String(a.type || a.bind.type), bind: a.bind,
          say: String(a.say || '').slice(0, 120), why: String(a.why || '').slice(0, 120),
        }))
      : []
    if (!alternatives.length && String(parsed.classification) === 'semantic') alternatives = heuristicAlternatives(text)
    return {
      classification: String(parsed.classification || 'process'),
      bind,
      missing: Array.isArray(parsed.missing) ? parsed.missing : [],
      question: typeof parsed.question === 'string' ? parsed.question.slice(0, 120) : '',
      explain: typeof parsed.explain === 'string' ? parsed.explain.slice(0, 200) : '',
      alternatives,
      by: 'llm',
    }
  } catch (e) {
    return { error: 'call: ' + (e?.message || String(e)) }
  } finally {
    clearTimeout(timer)
  }
}
