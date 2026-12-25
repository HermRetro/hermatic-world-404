import { drift } from './raster.js'

// Where a wall ends and the open air begins, and where one ground meets another: with these two passes
// nothing of that runs along squares.
const R = Math.round
const css = (n) => `rgb(${n & 255},${(n >> 8) & 255},${(n >> 16) & 255})`

/** How far something reaches over a line at a place along it, in pixels. */
const ragged = (along, across, most) =>
  R(
    Math.max(
      1,
      Math.min(
        15,
        most * (1.5 * drift(along * 0.055, across * 0.13, 21) - 0.25) + 1.2 * Math.sin(along * 0.7),
      ),
    ),
  )

const sides = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
]

// Runs along one side of a square and gives the ragged strip there: along it `n`, away from it `m`.
/** @type {(left: number, top: number, side: number[], most: number, line: number, visit: (x: number, y: number, inside: boolean) => void) => void} */
function strip(left, top, [dc, dr], most, line, visit) {
  for (let n = 0; n < 16; n++) {
    const reach = ragged((dc ? top : left) + n, dc ? left : top, most)
    for (let m = 0; m < reach + line; m++)
      visit(left + (dc ? (dc < 0 ? m : 15 - m) : n), top + (dr ? (dr < 0 ? m : 15 - m) : n), m < reach)
  }
}

const roomOf = ({ sheet, def, col0, row0 }, s) =>
  def.rooms[sheet.owner[(s.row - row0) * sheet.cols + s.col - col0]]

/** @type {(s: any) => boolean} */
const never = () => false

/**
 * The wall behind `.` breaks off unevenly in the `:` squares beside it.
 *
 * - `edge` the colour of the line along the break, null for none
 * - `straight(s)` whether the wall ends in a frame at this open square and does not break off
 * - `most` how far it reaches into the open, in pixels up to 15
 */
export function torn({ edge = '#11172f', most = 13, straight = never } = {}) {
  function pass(b, s, k, { land }) {
    if (!(s.flags & k.air)) return
    if (straight(s)) return
    const wall = land.look.backs?.[roomOf(land, s)?.back] ?? land.look.back
    for (const side of sides) {
      const [dc, dr] = side
      if (!s.open(dc, dr) || s.is(dc, dr, k.air) || s.is(dc, dr, k.water)) continue
      strip(s.x - 8, s.y, side, most, edge ? 2 : 0, (x, y, inside) =>
        b.d(inside ? css(wall.tone(x, y, 60)) : edge, x, y, 1, 1),
      )
    }
  }
  pass.along = pass.across = 1
  return pass
}

// How far a pixel lies under the open above its square and over the one below, 40 where there is none.
function depth(s, x, y) {
  const u = x - s.x + 8
  return [
    s.open(0, -1) ? Math.max(0, y - s.floor(u)) : 40,
    s.open(0, 1) ? Math.max(0, s.roof(u) - 1 - y) : 40,
  ]
}

/**
 * One ground lies unevenly over the other beside it.
 *
 * - `over(a, z)` whether material `a` covers the edge of `z`, by their numbers from 1 to 6
 * - `edge`, `most` as for `torn`
 */
export function seams({ over, edge = '#11172f', most = 9 }) {
  function pass(b, s, k, { land }) {
    if (!(s.flags & k.solid)) return
    const { sheet, look, col0, row0 } = land
    for (const side of sides) {
      const [dc, dr] = side
      if (!s.is(dc, dr, k.solid)) continue
      const stuff = sheet.stuff[(s.row + dr - row0) * sheet.cols + s.col + dc - col0]
      if (!stuff || stuff === s.stuff || !over(stuff, s.stuff)) continue
      const { tone } = look.materials[stuff]
      strip(s.x - 8, s.y, side, most, edge ? 2 : 0, (x, y, inside) =>
        b.d(inside ? css(tone(x, y, ...depth(s, x, y), 40)) : edge, x, y, 1, 1),
      )
    }
  }
  pass.along = pass.across = 1
  return pass
}
