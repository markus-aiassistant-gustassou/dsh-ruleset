/**
 * dsh-ruleset: transforma "disciplina de trabalho" em evidência observável.
 *
 * Um arquivo policy alimenta duas camadas:
 *   camada inject: injeta as regras no systemPrompt (para as regras serem conhecidas)
 *   camada observe: transforma as regras em veredito de três valores (pass / violation / unknown, com a evidência apontando de volta para o seq)
 *
 * Fronteira: avalia só o comportamento do agente, não a qualidade do plugin (esse é o território do dsh-standards/PerryLink).
 */
import { Config, resolveConfig } from './config.js'
import { resolveRuleSource } from './source.js'
import { composeSection } from './inject.js'
import { dedupeRules } from './dedupe.js'
import { registerRoutes } from './routes.js'
import { registerCommands } from './commands.js'
import { registerGuard } from './guard.js'
import { recordInjected } from './injected-log.js'
import { registerReportTool } from './observe.js'

export { Config }

export const name = 'dsh-ruleset'
export const inject = ['systemPrompt', 'tools']

const PLAYBOOK_TEXT = [
  '# Experiência com critérios ao escrever regras (embutido no ruleset)',
  '- Primeiro defina o objeto da auditoria (comando/arquivo/turno/registro) e só depois restrinja com pathPattern e excludePath; sem restringir, a regra acerta arquivos sem relação.',
  '- O regex precisa ancorar no início do trecho e ignorar texto entre aspas; não use palavra-chave genérica (isso já gerou 195 de 195 falsos positivos).',
  '- Quando existe fato da plataforma, não chute: aprovação em approval/*, sub-sessão em sandbox/mode, segundo plano em job/*, duração em turn/*.',
  '- Regra de linha vermelha deve preferir approval-gated; regra semântica (na dúvida perguntar, não concluir sem apontar evidência) fica só como dica, sem critério forçado.',
  '- Falso positivo precisa ser marcável e descontado; a mudança é comparada com a linha de base (intensidade menor que 1.96 significa sem mudança clara); o que gera muito ruído desce para stat.',
  '- Regra custa caro: toda regra entra no prompt, acima de 20 vale considerar fusão; rode a checagem de saúde das regras de tempos em tempos.',
].join('\n')

export function apply(ctx, config = {}) {
  // As referências volatile são resolvidas a cada uso para que salvar a configuração valha sem remontar o plugin.
  const configOf = () => resolveConfig(config)
  const sourceOf = () => resolveRuleSource(configOf().policyPath)

  // O nome da seção não pode coincidir com o STANDARDS do dsh-standards, senão o erro no registro derruba todo o apply
  try {
    ctx.effect(() => ctx.systemPrompt.section({
      name: 'RULESET',
      order: 499,
      text: () => {
        const current = configOf()
        const source = sourceOf()
        // A origem de rascunho (AGENTS.md) já é injetada pelo DSH, então por padrão não se injeta de novo
        const autoOff = source.kind === 'agents-draft'
        const mode = current.injectMode === 'off' || autoOff ? 'off' : current.injectMode
        const { kept } = dedupeRules(source.policy?.rules || [], source.agentsText)
        const text = composeSection(mode, { rules: kept }, { includeHeader: current.includeHeader })
        if (text) recordInjected(text, { rules: kept.length, mode })
        return text
      },
    }))
  } catch (e) {
    try { ctx.logger?.warn?.(`[ruleset] falha ao registrar a seção de injeção (talvez o dsh-standards esteja instalado junto): ${e?.message || e}`) } catch { /* ignore */ }
  }

  // Sempre registra a seção: o interruptor playbook é volatile e passa a valer na próxima montagem do prompt.
  try {
    ctx.effect(() => ctx.systemPrompt.section({
      name: 'RULESET-PLAYBOOK',
      order: 497,
      text: () => (configOf().playbook === false ? '' : PLAYBOOK_TEXT),
    }))
  } catch { /* falha no registro da seção não afeta as outras capacidades */ }

  ctx.effect(() => registerReportTool(ctx, configOf))
  ctx.effect(() => registerRoutes(
    ctx,
    (level, msg) => { try { ctx.logger?.[level]?.(`[ruleset] ${msg}`) } catch { /* ignore */ } },
    configOf,
  ))
  try { ctx.effect(() => registerCommands(ctx, configOf)) } catch { /* o serviço commands pode não existir */ }
  try { ctx.effect(() => registerGuard(ctx, configOf)) } catch { /* ignora quando o evento não existe */ }
}
