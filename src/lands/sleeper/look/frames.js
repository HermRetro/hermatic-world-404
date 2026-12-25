import { ink } from '../../../art/brush.js'
import { carriageAt, colAt, rowAt } from './places.js'

// Every hole in a wall of the train gets a frame of walnut and brass, with a sill and thin bars between the
// panes. Where a carriage is open to the gap beside it the wall ends in a post.
// Lit edge, face, upper edge, sill, light on the sill.
const walnut = ['#ed965b', '#7c4650', '#d4825f', '#a85c50', '#ffcc87']
const woods = {
  cold: ['#f0f6ee', '#7fb6c6', '#f0f6ee', '#a9d3d8', '#ffffff'],
  dining: ['#ffcc87', '#9f514b', '#ffcc87', '#c57351', '#fff3bb'],
  sleeping: ['#c9a0a8', '#555073', '#c9a0a8', '#77708c', '#e8dcf0'],
  works: ['#c9e0b8', '#2f6b5f', '#7fb08a', '#4f8a78', '#e8f0c8'],
  engine: ['#ffcc87', '#a5643c', '#ffcc87', '#c57351', '#fff3bb'],
}
// Odile has painted her shutters herself.
const house = ['#ffcc87', '#2f6b57', '#7fb08a', '#ed965b', '#fff3bb']
const thick = 5
const pane = 4

const wall = (s, k, dc, dr) => s.open(dc, dr) && !s.is(dc, dr, k.air)

// Hatches are open to the sky, windows have something over them.
function overhead(s, k) {
  for (let n = 1; n < 14; n++) if (!s.is(0, -n, k.air)) return true
  return false
}

export function frames(b, s, k) {
  const [col, row] = [colAt(s.x), rowAt(s.y + 1)]
  if (!s.is(0, 0, k.air) || row < 17 || row > 33) return
  const { x, y } = s
  const l = x - 8
  const [lit, face, brow, sill, light] =
    col > 170 && col < 190 ? house : (woods[carriageAt(col)] ?? walnut)
  const sides = [-1, 1].filter((side) => wall(s, k, side, 0))
  if (!overhead(s, k) || col === 171 || col === 188) {
    // Beside a roof there is nothing to frame.
    if (row < (col > 168 && col < 191 ? 25 : 23) || col > 388) return
    for (const side of sides) {
      const at = side < 0 ? l - 6 : l + 16
      b.d(ink, at, y, 6, 16)
      b.d('#5a3158', at + 1, y, 4, 16)
      b.d('#ed965b', side < 0 ? at + 4 : at + 1, y, 1, 16)
    }
    return
  }
  const [over, under] = [wall(s, k, 0, -1), wall(s, k, 0, 1)]
  for (const side of sides) {
    const at = side < 0 ? l - thick : l + 16
    b.d(
      ink,
      at - 1,
      y - (over ? thick + 1 : 0),
      thick + 2,
      16 + (over ? thick + 1 : 0) + (under ? thick + 1 : 0),
    )
    b.d(face, at, y - (over ? thick : 0), thick, 16 + (over ? thick : 0) + (under ? thick : 0))
    b.d(lit, side < 0 ? at + thick - 1 : at, y, 1, 16)
  }
  if (over) {
    b.d(ink, l, y - thick - 1, 16, thick + 1)
    b.d(face, l, y - thick, 16, thick)
    b.d(brow, l, y - thick, 16, 1)
    b.d(ink, l, y, 16, 2)
  }
  if (under) {
    const [out, on] = [sides.includes(-1) ? 2 : 0, sides.includes(1) ? 2 : 0]
    b.d(ink, l - out, y + 15, 16 + out + on, thick + 3)
    b.d(sill, l, y + 16, 16, thick)
    b.d(light, l, y + 16, 16, 1)
  }
  // Round corners, in the colour of the frame.
  for (const side of sides)
    for (const [there, foot] of [
      [over, false],
      [under, true],
    ])
      if (there)
        for (let n = 0; n < 5; n++) {
          const wide = 5 - n
          b.d(face, side < 0 ? l : l + 16 - wide, foot ? y + 15 - n : y + n, wide, 1)
          b.d(ink, side < 0 ? l + wide : l + 15 - wide, foot ? y + 15 - n : y + n, 1, 1)
        }
  let left = 0
  while (left < 12 && s.is(-left - 1, 0, k.air)) left++
  let right = 0
  while (right < 12 && s.is(right + 1, 0, k.air)) right++
  if (left && left % pane === 0 && right) {
    b.d(ink, l - 2, y, 4, 16)
    b.d(face, l - 1, y, 2, 16)
  }
  // Glass: a short stroke of light here and there.
  if (left % pane === 1 && over) for (let n = 0; n < 8; n++) b.d('#8fa0c0', l + 12 - n, y + 4 + n, 1, 1)
}
frames.along = 24
frames.across = 13
