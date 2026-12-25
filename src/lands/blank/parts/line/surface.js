import { floorsUnder } from '../../../kit/floors.js'
import { size, topOf } from '../../../kit/tiles.js'

// The ground she stands on, wherever it is not the line: planks, a roof, a chair, a floor. What matters is
// where it ends or turns, and how it ran until then.
const above = 7
const below = 8
// So far past an edge half a foot still holds her, and so far ahead she has to know where it ends.
const toes = 5
const ahead = 4

/** The height of what holds her in a pixel column near this height, or null. */
function heightAt(w, h, own, x, y) {
  let best = null
  for (let v = y - above; v <= y + below && best === null; v++)
    if (w.plane.filled(x, v, v + 1, h.old) || w.plane.boards(x, v, h.old)) best = v
  const take = (v) => {
    if (v >= y - above && v <= y + below && (best === null || v < best)) best = v
  }
  for (const b of w.boxes) if (b.left <= x && b.right > x) take(b.top)
  for (const { thing, y: v, whole } of floorsUnder(w, h, x)) if (whole && thing !== own) take(v)
  return best
}

const lean = (from, to, over) => {
  if (from === null || to === null) return 0
  const fall = (to - from) / over
  return fall > 0.5 ? 1 : fall < -0.5 ? -1 : 0
}

/** How solid ground goes on past the pixel column `x`, or null where there is none. */
export const goesOn = (w, h, own, x, y, way) =>
  heightAt(w, h, own, x + 2 * way, y) === null ? null : lean(y, heightAt(w, h, own, x + 7 * way, y), 7)

/**
 * The corner of a square she is about to come to on ground that is not the line.
 * @returns {{ col: number, row: number, tilt: number, ground: number | null, edge: number, whole: boolean } | null}
 *   `edge` is the pixel column where the next square begins for her, `ground` how the ground goes on there,
 *   `whole` false where it ends in the middle of a square
 */
export function cornerAhead(w, h, land, own, way) {
  const x = Math.round(h.x)
  const y = Math.round(h.y)
  const at = (n) => heightAt(w, h, own, x + way * n, y)
  let end = null
  for (let n = -toes; n <= ahead; n++) {
    if (at(n) !== null) end = n
    else if (end !== null) break
  }
  if (end === null) return null
  const over = end === ahead
  // The line between two columns of pixels: the last one that holds her and the one after it.
  const last = x + way * end
  const right = way > 0 ? 1 : 0
  const next = way > 0 ? Math.ceil((x + 1) / size) * size : Math.floor(x / size) * size
  if (over && Math.abs(next - x) > ahead) return null
  const line = over ? next : last + right
  const near = Math.round(line / size) * size
  const whole = Math.abs(line - near) <= 2
  const lip = over ? next - right : last
  const height = heightAt(w, h, own, lip, y)
  if (height === null) return null
  const row = Math.round((height - topOf(land.row0)) / size)
  const off = Math.abs(topOf(land.row0 + row) - height)
  if (off > (over ? 6 : 3)) return null
  const beyond = heightAt(w, h, own, lip + way * 7, height)
  return {
    col: (whole ? near / size : Math.floor(line / size) + (way > 0 ? 0 : 1)) - land.col0,
    row,
    tilt: lean(heightAt(w, h, own, lip - way * 6, height), height, 6),
    ground: over ? lean(height, beyond, 7) : null,
    edge: way > 0 ? line : line - 1,
    whole,
  }
}
