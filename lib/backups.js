/** Backup e restauração dos arquivos do usuário: o policy.yaml ganha um snapshot antes de cada escrita e pode ser restaurado em um clique. */
import fs from 'node:fs'
import path from 'node:path'

const root = () => path.join(process.env.HOME || '', '.dsh', 'workspace', '.ruleset', 'backups')
const indexFile = () => path.join(root(), 'index.json')
export const policyPath = () => path.join(process.env.HOME || '', '.dsh', 'workspace', 'policy.yaml')

function readIndex() {
  try { return JSON.parse(fs.readFileSync(indexFile(), 'utf8')) } catch { return [] }
}
function writeIndex(list) {
  try {
    fs.mkdirSync(root(), { recursive: true })
    fs.writeFileSync(indexFile(), JSON.stringify(list.slice(-50), null, 2))
  } catch { /* ignore */ }
}

export function listBackups() {
  return readIndex().slice().reverse()
}

/** Chamado antes de escrever: devolve o item de backup (falha não bloqueia a escrita, mas o motivo fica registrado). */
export function backupPolicy(action = 'write', configuredPath = '') {
  try {
    const src = configuredPath || policyPath()
    if (!fs.existsSync(src)) return { ok: true, skipped: 'no-policy' }
    fs.mkdirSync(root(), { recursive: true })
    const ts = new Date().toISOString().replace(/[:.]/g, '-')
    const name = `policy-${ts}.yaml`
    fs.copyFileSync(src, path.join(root(), name))
    const item = { ts, file: name, action, bytes: fs.statSync(src).size, target: src }
    const list = readIndex()
    list.push(item)
    writeIndex(list)
    return { ok: true, item }
  } catch (e) {
    return { ok: false, error: e?.message || String(e) }
  }
}

export function restoreBackup(name, configuredPath = '') {
  const list = readIndex()
  const item = list.find((x) => x.file === name || x.ts === name)
  if (!item) return { ok: false, error: 'não existe esse backup' }
  const from = path.join(root(), item.file)
  if (!fs.existsSync(from)) return { ok: false, error: 'o arquivo de backup não existe mais' }
  const target = configuredPath || item.target || policyPath()
  try {
    // Guarda mais uma cópia antes de restaurar, para a própria restauração não ser irreversível
    backupPolicy('pre-restore', target)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.copyFileSync(from, target)
    return { ok: true, restored: item.file }
  } catch (e) {
    return { ok: false, error: e?.message || String(e) }
  }
}

/** Exportação antes de desinstalar: copia a policy atual e o AGENTS.md para um local que o usuário possa guardar. */
export function exportForKeep(dir, configuredPath = '') {
  try {
    const out = dir || path.join(process.env.HOME || '', '.dsh', 'workspace', '.ruleset', 'export')
    fs.mkdirSync(out, { recursive: true })
    const copied = []
    const source = configuredPath || policyPath()
    if (fs.existsSync(source)) {
      fs.copyFileSync(source, path.join(out, 'policy.yaml'))
      copied.push('policy.yaml')
    }
    const agents = path.join(process.env.HOME || '', '.dsh', 'workspace', 'AGENTS.md')
    if (fs.existsSync(agents)) {
      fs.copyFileSync(agents, path.join(out, 'AGENTS.md'))
      copied.push('AGENTS.md')
    }
    return { ok: true, dir: out, copied }
  } catch (e) {
    return { ok: false, error: e?.message || String(e) }
  }
}
