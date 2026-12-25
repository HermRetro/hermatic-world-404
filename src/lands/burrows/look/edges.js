import { drift, speck } from '../../kit/paint/raster.js'

// Where a wall ends and the deep begins, and where one stuff meets another: nothing of that runs along squares.
const R = Math.round

const css = (n) => `rgb(${n & 255},${(n >> 8) & 255},${(n >> 16) & 255})`
const inkish = '#1a0f22'
// So far from any air a stuff has the tone of its inside, and so many squares that is.
const [inner, squares] = [60, 4]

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

const near = [-2, -1, 0, 1, 2]
const around = near.flatMap((dr) => near.map((dc) => [dc, dr]))
/** How far a pixel of the middle square is from the nearest of some others. */
const away = (u, v, squares) => {
  let least = 60
  for (const [dc, dr] of squares) {
    const x = Math.max(dc * 16 - u, 0, u - dc * 16 - 15)
    const y = Math.max(dr * 16 - v, 0, v - dr * 16 - 15)
    least = Math.min(least, Math.hypot(x, y))
  }
  return least
}

/** The wall behind a room breaks off in the open squares beside it. */
export function torn(b, s, k, { land }) {
  if (!(s.flags & k.air)) return
  const walls = around.filter(([dc, dr]) => s.open(dc, dr) && !s.is(dc, dr, k.air))
  if (!walls.some(([dc, dr]) => Math.abs(dc) < 2 && Math.abs(dr) < 2)) return
  const rock = around.filter(([dc, dr]) => !s.open(dc, dr))
  const wall = wallAt(land, s)
  const [left, top] = [s.x - 8, s.y]
  for (let v = 0; v < 16; v++)
    for (let u = 0; u < 16; u++) {
      const [x, y] = [left + u, top + v]
      // Rough in both directions, so that a corner is no corner any more.
      const reach = 15 * drift(x * 0.09, y * 0.09, 21) + 1.4 * Math.sin(x * 0.8 + y * 0.5)
      const far = away(u, v, walls)
      if (far > reach + 2) continue
      b.d(far > reach ? inkish : css(wall.tone(x, y, away(u, v, rock))), x, y, 1, 1)
    }
}

// Roots, moss and wool lie over the earth, and his blanket over him: never the other way round.
const over = (a, z) => (z === 1 && a > 1 && a !== 3) || (a === 4 && z > 4)
// A wall breaks off by whole and half bricks, course by course.
const broken = (x, y, side) =>
  [1, 7, 7, 14][Math.floor(speck(Math.floor((y - 4) / 8), side, x >> 4) * 4)]

/** What lies on top has an uneven edge. */
export function seams(b, s, k, { land }) {
  if (!(s.flags & k.solid) || (s.stuff !== 1 && s.stuff < 5)) return
  const { sheet, look, col0, row0 } = land
  const stuffAt = (dc, dr) =>
    s.is(dc, dr, k.solid) ? sheet.stuff[(s.row + dr - row0) * sheet.cols + s.col + dc - col0] : 0
  const [left, top] = [s.x - 8, s.y]
  const lit = !s.is(0, -1, k.solid)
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
    // As deep as it lies where it comes from, or there would be a line between the two.
    let above = 0
    while (above < squares && s.is(dc, dr - above - 1, k.solid)) above++
    const deep = lit ? 0 : above < squares ? 16 * above : inner
    for (let n = 0; n < 16; n++) {
      const along = (dc ? top : left) + n
      const reach =
        stuff === 2
          ? dc
            ? broken(left, top + n, dc)
            : 0
          : R(Math.min(12, ragged(along, dc ? left : top, 9)))
      if (!reach) continue
      for (let m = 0; m < reach + 2; m++) {
        const u = dc ? (dc < 0 ? m : 15 - m) : n
        const v = dr ? (dr < 0 ? m : 15 - m) : n
        b.d(
          m < reach ? css(tone(left + u, top + v, deep + v, inner, inner)) : inkish,
          left + u,
          top + v,
          1,
          1,
        )
      }
    }
  }
}
torn.across = torn.along = 2
seams.across = 1
seams.along = squares + 1
