import { size, sill, solid, colOf, rowOf } from '../tiles.js'

// Where a room is open, in upright runs, so that water in it is painted up to the rock and never over it.
// Looked up once for every block of eight squares and again every now and then, since ground may change.
const block = 8 * size
const strip = size / 4
const stale = 40
const known = new WeakMap()

const buried = (plane, x, y, old) => {
  const [col, row] = [colOf(x), rowOf(y)]
  return [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ].every(([i, j]) => plane.bitsAt(col + i, row + j, old) & solid)
}

function look(plane, x0, y0, old) {
  const runs = []
  for (let x = x0; x < x0 + block; x += strip) {
    let from = null
    const close = (y) => {
      if (from === null) return
      const same = runs.find((one) => one.right === x && one.top === from && one.bottom === y)
      if (same) same.right += strip
      else runs.push({ left: x, right: x + strip, top: from, bottom: y })
      from = null
    }
    for (let top = y0; top < y0 + block; top += size) {
      const u = x + strip / 2
      if (!plane.filled(u, top, top + size, old)) from ??= top
      else if (buried(plane, u, top, old)) close(top)
      else
        for (let y = top; y < top + size; y++)
          if (plane.filled(u, y, y + 1, old)) close(y)
          else from ??= y
    }
    close(y0 + block)
  }
  return runs
}

/** Calls `visit(left, top, right, bottom)` for every open run inside a rectangle, cut to that rectangle. */
export function openings(w, { left, top, right, bottom }, visit, old = false) {
  let blocks = known.get(w.plane)
  if (!blocks) known.set(w.plane, (blocks = { map: new Map(), renewed: -1 }))
  if (blocks.map.size > 160) blocks.map.clear()
  for (let y = Math.floor((top - sill) / block) * block + sill; y < bottom; y += block)
    for (let x = Math.floor(left / block) * block; x < right; x += block) {
      const key = x + ',' + y + old
      let one = blocks.map.get(key)
      // One block for each step at most, so a large hall costs no more than a small one.
      const again = one && w.ticks - one.at > stale && blocks.renewed !== w.ticks
      if (!one || again) {
        if (again) blocks.renewed = w.ticks
        blocks.map.set(key, (one = { at: w.ticks, runs: look(w.plane, x, y, old) }))
      }
      for (const run of one.runs) {
        const [a, b] = [Math.max(left, run.left), Math.min(right, run.right)]
        const [c, d] = [Math.max(top, run.top), Math.min(bottom, run.bottom)]
        if (a < b && c < d) visit(a, c, b, d)
      }
    }
}
