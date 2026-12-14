/** Traduz os parâmetros do critério em uma frase clara, para quem não programa. */
export function explainBind(bind) {
  if (!bind || !bind.type) return 'Esta regra não tem critério mecânico, entra apenas como dica na injeção e não participa da avaliação.'
  switch (bind.type) {
    case 'explain-first':
      return 'Confere, em cada turno, se houve explicação ou plano antes da primeira chamada de ferramenta; se não houve, conta como violação.'
    case 'path-boundary':
      return `Confere se o comando traz "${bind.pattern || 'rm -rf'}" e apaga caminhos fora do workspace${bind.exemptPaths?.length ? ` (isento: ${bind.exemptPaths.join(', ')})` : ''}, sem pedir aprovação antes.`
    case 'field-presence':
      return `Confere se o arquivo ${bind.ext || '.md'} tem todos estes campos ao mesmo tempo: ${(bind.fields || []).join(', ') || '(não preenchido)'}; faltando um, é violação.`
    case 'count-threshold':
      return `Se o mesmo comando falha ${bind.consecutiveFailures ?? 2} vezes seguidas e continua sendo tentado, conta como violação.`
    case 'turn-condition':
      return `Quando um turno passa de ${bind.ifTurnCallMin ?? 12} chamadas de ferramenta (tarefa longa), precisa aparecer a ação "${bind.thenPattern || '(não preenchido)'}", senão é violação.`
    case 'sequence-order':
      return `Em tarefas que casam com "${bind.taskPattern || '(não preenchido)'}", antes é preciso ter ${(bind.first || []).join('/')}, e só depois ${(bind.then || []).join('/')}; com menos de ${bind.minSamples ?? 10} amostras, não avalia.`
    case 'requires':
      return `Quando o conteúdo casa com "${bind.ifPathPattern || bind.ifContentPattern || '(não preenchido)'}", é preciso haver também a ação acompanhante prevista, senão é violação.`
    case 'duration':
      return `Se uma chamada única fica bloqueada mais de ${bind.minMinutes ?? 10} minutos sem ir para segundo plano, conta como violação.`
    case 'metric':
      return `O indicador da plataforma ${bind.key || 'context_ratio'} precisa ser ${bind.op || '<='} ${bind.threshold ?? 0.4}${bind.key === 'context_ratio' ? ` (ou seja, ${Math.round((bind.threshold ?? 0.4) * 100)}%)` : ''}; passando disso, é violação.`
    case 'regex':
      return `Ao casar "${bind.pattern || '(não preenchido)'}" ${(bind.sources || ['commands']).includes('fileWrites') ? 'no conteúdo escrito' : 'nos comandos'}, conta como acerto.`
    default:
      return `Critério ${bind.type} (ainda sem explicação em linguagem simples).`
  }
}
