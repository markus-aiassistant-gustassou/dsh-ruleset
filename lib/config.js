/**
 * Esquema de configuração do dsh-ruleset.
 *
 * Os padrões ficam definidos aqui para que o formulário e o cordis.patch.yml
 * não divirjam. Os campos editados pela página de configurações são
 * `.volatile()`: o Schemastery os transforma em referências lidas com `.get()`,
 * e o Loader atualiza essas referências ao salvar, sem remontar o plugin.
 * Por isso todo uso no Host passa por `resolveConfig()`/`plain()`.
 *
 * @module dsh-ruleset/config
 */
import z from '@deepseek-ai/schemastery'

export const Config = z.object({
  policyPath: z
    .string()
    .default('')
    .description('Caminho para o arquivo de política. Vazio usa $DSH_RULESET_POLICY ou ~/.dsh/workspace/policy.yaml.')
    .volatile(),
  guardEnabled: z
    .boolean()
    .default(true)
    .description('Pede confirmação antes de rodar um comando que acerta um padrão de linha vermelha.')
    .volatile(),
  injectMode: z
    .union([z.const('compact'), z.const('full'), z.const('off')])
    .default('compact')
    .description('Como as regras entram no prompt do sistema: compact, full ou off.')
    .volatile(),
  includeHeader: z
    .boolean()
    .default(true)
    .description('Inclui o cabeçalho da seção de regras no texto injetado no prompt.')
    .volatile(),
  windowHours: z
    .number()
    .min(1)
    .default(720)
    .description('Janela de observação padrão, em horas, usada pela auditoria e pelo painel.')
    .volatile(),
  playbook: z
    .boolean()
    .default(true)
    .description('Injeta no prompt o guia prático embutido sobre como escolher critérios de avaliação.')
    .volatile(),
  guardPatterns: z
    .array(z.string())
    .default([])
    .description('Padrões regex extras da guarda de pré execução. Vazio usa os padrões embutidos.'),
})

/**
 * Desembrulha referências volatile em valores simples.
 * @param {unknown} value
 * @returns {unknown}
 */
export function plain(value) {
  if (value === null || typeof value !== 'object') return value
  if (typeof value.get === 'function') return plain(value.get())
  if (Array.isArray(value)) return value.map(plain)
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, plain(child)]))
}

/**
 * Resolve a configuração ao vivo, aplicando os mesmos padrões do esquema.
 * @param {object|undefined} applied - configuração recebida pelo apply ou pelo patch.
 * @returns {{policyPath:string, guardEnabled:boolean, injectMode:'compact'|'full'|'off', includeHeader:boolean, windowHours:number, playbook:boolean, guardPatterns:string[]}}
 */
export function resolveConfig(applied) {
  const c = plain(applied ?? {})
  const mode = ['compact', 'full', 'off'].includes(c.injectMode) ? c.injectMode : 'compact'
  return {
    policyPath: typeof c.policyPath === 'string' ? c.policyPath : '',
    guardEnabled: c.guardEnabled !== false,
    injectMode: mode,
    includeHeader: c.includeHeader !== false,
    windowHours: Number(c.windowHours) > 0 ? Number(c.windowHours) : 720,
    playbook: c.playbook !== false,
    guardPatterns: Array.isArray(c.guardPatterns)
      ? c.guardPatterns.filter((item) => typeof item === 'string')
      : [],
  }
}

export default Config
