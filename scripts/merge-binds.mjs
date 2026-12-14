#!/usr/bin/env node
/**
 * Pega o observe.bind de uma política que já tem binds (como examples/policy.full.yaml)
 * e mescla na política de destino, só acrescentando bind, sem mudar outros campos.
 *
 * Uso: node scripts/merge-binds.mjs <politica-destino> <fonte-dos-binds> [--write]
 */
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { validatePolicy } from '../lib/validate.js'

const require = createRequire(import.meta.url)
const yaml = require('js-yaml')

const [, , target, source, flag] = process.argv
if (!target || !source) {
  console.error('Uso: node scripts/merge-binds.mjs <politica-destino> <fonte-dos-binds> [--write]')
  process.exit(2)
}
const write = flag === '--write'

const dst = yaml.load(fs.readFileSync(target, 'utf8'))
const src = yaml.load(fs.readFileSync(source, 'utf8'))
const bindById = new Map(
  (src.rules || []).filter((r) => r?.observe?.bind).map((r) => [r.id, r.observe.bind]),
)

const added = []
const skippedHas = []
const missing = []
for (const r of dst.rules || []) {
  const bind = bindById.get(r.id)
  if (!bind) { missing.push(r.id); continue }
  if (r.observe?.bind) { skippedHas.push(r.id); continue }
  r.observe = { ...(r.observe || {}), bind }
  added.push(r.id)
}

console.log(`Destino: ${target}`)
console.log(`Binds a acrescentar: ${added.length}`)
for (const id of added) console.log('  +', id)
if (skippedHas.length) console.log(`Já tinham bind (puladas): ${skippedHas.join(', ')}`)
if (missing.length) console.log(`Sem bind correspondente na fonte: ${missing.join(', ')}`)

const v = validatePolicy(dst)
console.log(`Validação: ${v.ok ? 'aprovada' : 'falhou ' + v.errors.slice(0, 3).join('; ')}`)

if (!write) { console.log('(simulação; use --write para gravar)'); process.exit(0) }
if (!v.ok) { console.error('Validação falhou, gravação recusada'); process.exit(1) }

const backup = `${target}.bak-${new Date().toISOString().replace(/[:.]/g, '-')}`
fs.copyFileSync(target, backup)
fs.writeFileSync(target, yaml.dump(dst, { noRefs: true, lineWidth: 200 }))
console.log(`Gravado; cópia de segurança: ${backup}`)
