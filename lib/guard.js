import fs from 'node:fs'
import path from 'node:path'

function logHit(pattern, cmd) {
  try {
    const dir = path.join(process.env.HOME || '', '.dsh', 'workspace', '.ruleset')
    fs.mkdirSync(dir, { recursive: true })
    fs.appendFileSync(path.join(dir, 'guard.log'), `${new Date().toISOString()}\t${pattern}\t${String(cmd).slice(0, 200)}\n`)
  } catch { /* falha no log não afeta o bloqueio */ }
}

/**
 * Guarda de pré execução: uma chamada de bash que acerta a linha vermelha devolve ask na hora,
 * fazendo a regra virar porteira em vez de registro posterior.
 * O contrato vem do dsh-tools: `tools/pre-execute(exec, next) => PreToolDecision`.
 */
const DEFAULTS = [
  '(?:^|[;&|]\\s*)(?:[A-Za-z_]+=\\S+\\s+)*sudo\\b',
  '(?:^|[;&|]\\s*)(?:[A-Za-z_]+=\\S+\\s+)*chmod\\s+777\\b',
  '(?:^|[;&|]\\s*)(?:[A-Za-z_]+=\\S+\\s+)*osascript\\b',
  'curl\\b[^;|]*\\|\\s*(?:ba)?sh\\b',
  '(?:>|tee\\s+)\\s*/(?:etc|usr|System|Library)/',
  '\\blaunchctl\\s+(?:load|bootstrap)\\b[^;]*LaunchDaemons',
  'sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}',
]

function inString(cmd, idx) {
  let q = 0
  for (let i = 0; i < idx; i += 1) {
    const ch = cmd[i]
    if (ch === '\\' && cmd[i + 1] === '"') { i += 1; continue }
    if (ch === '"' || ch === "'") q += 1
  }
  return q % 2 === 1
}

const seenContexts = new WeakSet()

export function registerGuard(ctx, cfg = {}) {
  const getCfg = () => (typeof cfg === 'function' ? cfg() : (cfg || {}))
  const initial = getCfg()
  const patterns = (initial.guardPatterns && initial.guardPatterns.length ? initial.guardPatterns : DEFAULTS)
    .map((p) => { try { return new RegExp(p, 'm') } catch { return null } })
    .filter(Boolean)
  if (!patterns.length) return () => {}

  const handler = async (exec, next) => {
    try {
      if (getCfg().guardEnabled === false) return next()
      if (exec?.name !== 'bash') return next()
      const cmd = String(exec?.arguments?.command || exec?.args?.command || '')
      if (!cmd) return next()
      for (const re of patterns) {
        const m = re.exec(cmd)
        if (!m || inString(cmd, m.index)) continue
        logHit(m[0].slice(0, 40), cmd)
        return {
          kind: 'ask',
          reason: `linha vermelha do ruleset: o comando acerta o padrão controlado \`${m[0].slice(0, 40)}\`, e precisa da sua confirmação para rodar`,
          displayReason: {
            en: 'ruleset red line: this command matches a guarded pattern and needs your confirmation.',
            zh: 'linha vermelha do ruleset: o comando acerta um padrão controlado e precisa da sua confirmação para rodar',
          },
        }
      }
    } catch { /* exceção na guarda não bloqueia */ }
    return next()
  }

  try {
    if (seenContexts.has(ctx)) return () => {}
    seenContexts.add(ctx)
    logHit('REGISTERED', `enabled=${initial.guardEnabled !== false} patterns=${patterns.length}`)
    return ctx.on('tools/pre-execute', handler)
  } catch {
    return () => {}
  }
}
