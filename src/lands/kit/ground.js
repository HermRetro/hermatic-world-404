import { size, solid, sill } from './tiles.js'

// Earth and rock never step by a clean square. A run of neighbouring floor
// squares becomes one rolling line, and a cave roof gets the same treatment
// from below. Built things keep their edges.
const reach = 12

function smooth(line, radius) {
  const n = line.length
  const sum = new Float64Array(n + 1)
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + line[i]
  const result = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    // Past its ends a run continues level, so it still meets its cliff or wall.
    const a = i - radius
    const b = i + radius + 1
    const left = Math.max(0, -a) * line[0]
    const right = Math.max(0, b - n) * line[n - 1]
    result[i] = (sum[Math.min(n, b)] - sum[Math.max(0, a)] + left + right) / (2 * radius + 1)
  }
  return result
}

/**
 * @param {{ cols: number, rows: number, bits: Uint8Array, stuff: Uint8Array, lean: Int8Array }} sheet
 * @param {number} row0 the sheet's first row on the shared grid
 * @param {(stuff: number) => boolean} natural
 */
export function contours(sheet, row0, natural) {
  const { cols, rows, bits, stuff, lean } = sheet
  const at = (c, r) => r * cols + c
  const full = (c, r) => r < 0 || r >= rows || (bits[at(c, r)] & solid) > 0
  const own = (i) => natural(stuff[i])

  function trace(isFace, leftEdge, rightEdge) {
    const faces = new Map()
    const taken = new Set()
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const first = at(c, r)
        if (taken.has(first) || !isFace(c, r)) continue
        const run = [[c, r]]
        taken.add(first)
        for (let [x, y] = run[0]; x + 1 < cols;) {
          const edge = rightEdge(x, y)
          let best = -1
          let gap = size + 1
          for (const next of [y, y - 1, y + 1]) {
            if (next < 0 || next >= rows || taken.has(at(x + 1, next)) || !isFace(x + 1, next)) continue
            const step = Math.abs(leftEdge(x + 1, next) - edge)
            if (step < gap) {
              gap = step
              best = next
            }
          }
          if (best < 0) break
          x++
          y = best
          taken.add(at(x, y))
          run.push([x, y])
        }
        const line = new Float32Array(run.length * size)
        for (const [n, [x, y]] of run.entries()) {
          const a = leftEdge(x, y)
          const b = rightEdge(x, y)
          for (let i = 0; i < size; i++) line[n * size + i] = a + ((b - a) * (i + 0.5)) / size
        }
        const soft = smooth(smooth(line, reach), reach)
        for (const [n, [x, y]] of run.entries()) {
          const part = new Int16Array(size)
          for (let i = 0; i < size; i++) part[i] = Math.round(soft[n * size + i])
          faces.set(at(x, y), part)
        }
      }
    }
    return faces
  }

  const top = (r) => (row0 + r) * size + sill
  const isFloor = (c, r) => {
    const i = at(c, r)
    if (!own(i)) return false
    if (lean[i]) return true
    return (bits[i] & solid) > 0 && r > 0 && !full(c, r - 1) && !lean[at(c, r - 1)]
  }
  const floors = trace(
    isFloor,
    (c, r) => top(r) + (lean[at(c, r)] > 0 ? size : 0),
    (c, r) => top(r) + (lean[at(c, r)] < 0 ? size : 0),
  )
  const roofs = trace(
    (c, r) => {
      const i = at(c, r)
      return own(i) && (bits[i] & solid) > 0 && r + 1 < rows && !full(c, r + 1) && !lean[at(c, r + 1)]
    },
    (c, r) => top(r + 1),
    (c, r) => top(r + 1),
  )
  return { floors, roofs }
}
