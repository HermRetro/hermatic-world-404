import { size, solid, sill } from './tiles.js'

// Earth and rock never step by a clean square. A run of neighbouring floor
// squares becomes one rolling line, and a cave roof gets the same treatment
// from below. Built things keep their edges.
const reach = 12

// Adds up what lies around each pixel. Whole numbers stay whole, so a part of a line comes out as in the whole.
function gather(line, radius) {
  const n = line.length
  const sum = new Float64Array(n + 1)
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + line[i]
  const result = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    // Past its ends a run continues level, so it still meets its cliff or wall.
    const a = i - radius
    const b = i + radius + 1
    const left = Math.max(0, -a) * line[0]
    const right = Math.max(0, b - n) * line[n - 1]
    result[i] = sum[Math.min(n, b)] - sum[Math.max(0, a)] + left + right
  }
  return result
}
const share = (2 * reach + 1) ** 2

/**
 * The rolling lines of a page, or of the part of it inside `area` (left, top, right, bottom in squares).
 * A part comes out exactly as it would with everything else.
 * @param {{ cols: number, rows: number, bits: Uint8Array, stuff: Uint8Array, lean: Int8Array }} page
 * @param {number} row0 the page's first row on the shared grid
 * @param {(stuff: number) => boolean} natural
 */
export function contours(page, row0, natural, area = [0, 0, page.cols, page.rows]) {
  const { cols, rows, bits, stuff, lean } = page
  const [left, first, right, last] = area
  const at = (c, r) => r * cols + c
  const full = (c, r) => r < 0 || r >= rows || (bits[at(c, r)] & solid) > 0
  const own = (i) => natural(stuff[i])

  function trace(isFace, leftEdge, rightEdge) {
    const faces = new Map()
    const within = (c, r) => c >= left && c < right && r >= first && r < last && isFace(c, r)
    // The nearest face in the next column, the one on the same height first.
    const beside = (c, r, side) => {
      const edge = side > 0 ? rightEdge(c, r) : leftEdge(c, r)
      let best = null
      let gap = size + 1
      for (const next of [r, r - 1, r + 1]) {
        if (!within(c + side, next)) continue
        const step = Math.abs((side > 0 ? leftEdge : rightEdge)(c + side, next) - edge)
        if (step >= gap) continue
        gap = step
        best = next
      }
      return best
    }
    // Two faces are one line where each is the nearest of the other. So a line never depends on where
    // somebody began to look.
    const joined = (c, r, side) => {
      const next = beside(c, r, side)
      return next !== null && beside(c + side, next, -side) === r ? next : null
    }
    for (let c = left; c < right; c++) {
      for (let r = first; r < last; r++) {
        if (!within(c, r) || joined(c, r, -1) !== null) continue
        const run = [[c, r]]
        for (let [x, y] = run[0]; ; x++) {
          const next = joined(x, y, 1)
          if (next === null) break
          y = next
          run.push([x + 1, y])
        }
        const line = new Float64Array(run.length * size)
        for (const [n, [x, y]] of run.entries()) {
          const a = leftEdge(x, y)
          const b = rightEdge(x, y)
          for (let i = 0; i < size; i++) line[n * size + i] = a + ((b - a) * (i + 0.5)) / size
        }
        const soft = gather(gather(line, reach), reach)
        for (const [n, [x, y]] of run.entries()) {
          const part = new Int16Array(size)
          for (let i = 0; i < size; i++) part[i] = Math.round(soft[n * size + i] / share)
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

// How far a changed square reaches: a line forgets it after two squares and may climb one with each of them.
// Around that lies as much again for the lines to come in from.
export const ripple = 4

/**
 * Draws the lines of a page anew around squares that have changed.
 * @param {number[]} area
 */
export function retrace(page, row0, natural, area) {
  const [c0, r0, c1, r1] = area
  const grown = (n) => [
    Math.max(0, c0 - n),
    Math.max(0, r0 - n),
    Math.min(page.cols, c1 + n),
    Math.min(page.rows, r1 + n),
  ]
  const [left, top, right, bottom] = grown(ripple)
  const fresh = contours(page, row0, natural, grown(2 * ripple))
  for (const which of ['floors', 'roofs'])
    for (let r = top; r < bottom; r++)
      for (let i = r * page.cols + left; i < r * page.cols + right; i++) {
        const line = fresh[which].get(i)
        if (line) page[which].set(i, line)
        else page[which].delete(i)
      }
}
