import { drift } from '../../kit/paint/raster.js'

// Where a wall ends and the deep begins, and where one stuff meets another: nothing of that runs along squares.
const R = Math.round

const css = (n) => `rgb(${n & 255},${(n >> 8) & 255},${(n >> 16) & 255})`
const inkish = '#1a0f22'

/** How far something reaches over a line at a place along it, in pixels. */
const ragged = (along, across, most) =>
  Math.max(
    1,
    most * (1.5 * drift(along * 0.055, across * 0.13, 21) - 0.25) + 1.2 * Math.sin(along * 0.7),
  )

function wallAt(land, s) {
  const { sheet, def, look, col0, row0 } = land
  const room = def.rooms[sheet.owner[(s.row - row0) * sheet.cols + s.col - col0]]
  return look.backs[room?.back] ?? look.back
}

/** The wall behind a room breaks off in the open squares beside it. */
export function torn(b, s, k, { land }) {
  if (!(s.flags & k.air)) return
  const isWall = (dc, dr) => s.open(dc, dr) && !s.is(dc, dr, k.air)
  const wall = wallAt(land, s)
  const [left, top] = [s.x - 8, s.y]
  const dot = (x, y) => b.d(css(wall.tone(x, y, 60)), x, y, 1, 1)
  for (const side of [-1, 1]) {
    if (!isWall(side, 0)) continue
    for (let v = 0; v < 16; v++) {
      const reach = R(Math.min(15, ragged(top + v, left, 13)))
      for (let n = 0; n < reach; n++) dot(side < 0 ? left + n : left + 15 - n, top + v)
      b.d(inkish, side < 0 ? left + reach : left + 14 - reach, top + v, 2, 1)
    }
  }
  for (const side of [-1, 1]) {
    if (!isWall(0, side)) continue
    for (let u = 0; u < 16; u++) {
      const reach = R(Math.min(15, ragged(left + u, top, 13)))
      for (let n = 0; n < reach; n++) dot(left + u, side < 0 ? top + n : top + 15 - n)
      b.d(inkish, left + u, side < 0 ? top + reach : top + 14 - reach, 1, 2)
    }
  }
}

// Roots, moss and wool lie over the earth, never the other way round.
const over = (a, z) => a > 3 && z === 1

/** What grows lies over the earth beside it with an uneven edge. */
export function seams(b, s, k, { land }) {
  if (!(s.flags & k.solid) || s.stuff !== 1) return
  const { sheet, look, col0, row0 } = land
  const stuffAt = (dc, dr) =>
    s.is(dc, dr, k.solid) ? sheet.stuff[(s.row + dr - row0) * sheet.cols + s.col + dc - col0] : 0
  const [left, top] = [s.x - 8, s.y]
  for (const [dc, dr] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    // prettier-ignore
    const stuff = stuffAt(dc, dr)
    if (!over(stuff, s.stuff)) continue
    const { tone } = look.materials[stuff]
    for (let n = 0; n < 16; n++) {
      const along = (dc ? top : left) + n
      const reach = R(Math.min(12, ragged(along, dc ? left : top, 9)))
      for (let m = 0; m < reach + 2; m++) {
        const u = dc ? (dc < 0 ? m : 15 - m) : n
        const v = dr ? (dr < 0 ? m : 15 - m) : n
        b.d(m < reach ? css(tone(left + u, top + v, 40, 40, 40)) : inkish, left + u, top + v, 1, 1)
      }
    }
  }
}
torn.across = torn.along = seams.across = seams.along = 1
