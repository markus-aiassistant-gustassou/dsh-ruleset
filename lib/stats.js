/** Julgamento de significância (portado do teste z de duas proporções do audit-verdict.py do OpenClaw). */
import fs from 'node:fs'
import path from 'node:path'

export const Z_CRIT = 1.96

export function twoPropZ(okCur, nCur, okBase, nBase) {
  if (nCur <= 0 || nBase <= 0) return null
  const p1 = okCur / nCur
  const p2 = okBase / nBase
  const p = (okCur + okBase) / (nCur + nBase)
  const se = Math.sqrt(p * (1 - p) * (1 / nCur + 1 / nBase))
  if (!Number.isFinite(se) || se <= 0) return null
  return (p1 - p2) / se
}

const file = () => path.join(process.env.HOME || '', '.dsh', 'workspace', '.ruleset', 'baseline.json')

export function loadBaseline() {
  try { return JSON.parse(fs.readFileSync(file(), 'utf8')) } catch { return {} }
}

export function saveBaseline(map) {
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true })
    fs.writeFileSync(file(), JSON.stringify(map, null, 2))
    return true
  } catch { return false }
}

/** Monta a linha de base com o resultado atual (guarda só as regras que dá para avaliar). */
export function buildBaseline(rows) {
  const map = {}
  for (const r of rows) {
    if (!r.base) continue
    map[r.id] = { n: r.base, ok: r.base - (r.hits || 0), at: new Date().toISOString() }
  }
  return map
}

/**
 * Compara com a linha de base: diferença não significativa vira inconclusive (cinza), piora significativa mantém violation.
 * Amostra pequena (menos de 30) devolve o estado original, para evitar falso positivo de amostra pequena.
 */
export function applySignificance(rows, baseline) {
  for (const r of rows) {
    const b = baseline[r.id]
    if (!b || !r.base || r.base < 30) continue
    const okCur = r.base - (r.hits || 0)
    const z = twoPropZ(okCur, r.base, b.ok, b.n)
    if (z === null) continue
    r.z = Number(z.toFixed(2))
    if (Math.abs(z) < Z_CRIT) {
      if (r.status === 'violation' || r.status === 'warn') {
        r.significance = 'inconclusive'
        r.detail = `${r.detail} (diferença em relação à linha de base não é significativa, z=${r.z})`
      }
    } else if (z < 0) {
      r.detail = `${r.detail} (piora significativa, z=${r.z})`
    }
  }
  return rows
}
