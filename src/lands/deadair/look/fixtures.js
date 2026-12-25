import { ink } from '../../../art/brush.js'
import { fittings, growth } from '../../kit/paint/fittings.js'
import { calmAt, mastWall, xOf, yOf } from '../places.js'

const R = Math.round

/** Boards of light wood, so that they are ground in the snow too. */
export const boards = fittings({
  plank: ['#e0a06c', '#c98462', '#ad6c60'],
  rim: '#fff3bb',
  cord: '#c98462',
  prop: ['#ad6c60', '#e0a06c'],
})
/** On the Serial everything one climbs belongs to the house. */
export const stairs = fittings({
  plank: ['#d48a59', '#bf7161', '#a5585a'],
  rim: '#fff3bb',
  cord: '#a9a2c0',
  prop: ['#a5585a', '#d48a59'],
})

/** On the fifth channel four stars bear her in the hall. Nothing holds them, and all other boards are boards. */
export function stars(b, s, k) {
  if (!s.is(0, 0, k.ledge) || s.x > xOf(64)) return boards(b, s, k)
  if (s.is(-1, 0, k.ledge)) return
  const [x, y] = [s.x + 8, s.y + 1]
  b.d('#5a6a9c', x - 13, y, 26, 1)
  b.d('#a9b8e0', x - 7, y, 14, 1)
  b.d('#5a6a9c', x, y - 5, 1, 11)
  b.d('#fff8e0', x - 2, y - 1, 5, 3)
}

stars.along = boards.along

const frost = growth({ spike: ['#7383ad', '#dbe3f1'], spikes: 0.3, roots: 0, stones: 0 })
const roots = growth({ spike: ['#2a1b38', '#694459'], spikes: 0.18, roots: 0, stones: 0 })
/** Ice under the roofs in the snow, short dark stone where it is calm, nothing in the round black room. */
export function grown(b, s, k, scene) {
  const place = calmAt(s.x, s.y + 20)
  if (place?.name === 'spot') return
  const pass = place ? roots : frost
  pass(b, s, k, scene)
}
grown.along = 5
grown.across = 3

// Iron branches, bare like a tree in winter. `[col, row]` of the foot, height, lean and the arms on it:
// [height, how far to the left, how far to the right].
const trees = [
  {
    at: [128, 36],
    tall: 192,
    arms: [
      [60, 26, 34],
      [96, 44, 20],
      [128, 18, 58],
      [154, 30, 30],
      [178, 24, 44],
    ],
  },
  {
    at: [153, 36],
    tall: 196,
    arms: [
      [84, 52, 22],
      [118, 24, 44],
      [150, 60, 26],
      [176, 22, 30],
    ],
  },
]
const iron = [ink, '#7d7497', '#d9d3e6']
/** One tree of iron over the middle of its foot. `tones` are outline, face and light. */
export function branch(b, x, foot, { tall, arms }, [outline, face, light] = iron) {
  const rod = (u, v, w, h) => {
    b.d(outline, u - 1, v - 1, w + 2, h + 2)
    b.d(face, u, v, w, h)
    b.d(light, u, v, w > h ? w : 1, w > h ? 1 : h)
  }
  rod(x - 2, foot - tall, 4, tall)
  rod(x - 7, foot - 5, 14, 5)
  for (const [up, left, right] of arms) {
    rod(x - left, foot - up, left + right, 2)
    for (let u = -left + 3; u < right; u += 13) if (Math.abs(u) > 4) rod(x + u, foot - up - 9, 2, 20)
  }
}
/** The aerials: posts of iron with crossed rods, and wires from one to the other. */
export function aerials(b, s) {
  for (const tree of trees)
    if (s.x === xOf(tree.at[0]) + 8 && s.y === yOf(tree.at[1])) branch(b, s.x, s.y, tree)
}
aerials.along = 13
aerials.across = 5

/** Where the mast is open a sill and a lintel of iron, and a small red lamp over every door. */
export function doorways(b, s) {
  if (!mastWall(s.x) || !(s.flags & 1) || !s.open(0, 1)) return
  b.d(ink, s.x - 8, s.y + 12, 16, 5)
  b.d('#a9a2c0', s.x - 8, s.y + 13, 16, 2)
  if (s.is(-1, 1, 1) || s.is(1, 1, 1)) return
  b.d('#c57351', R(s.x) - 2, s.y + 6, 4, 4)
}
doorways.along = 2

// Rods from the roof of the hall that carry the gangway of the Quiz, and the lamps under it.
const gangway = { row: 54, cols: [64, 71, 78, 85, 92, 99] }
export function rods(b, s) {
  if (s.y !== yOf(gangway.row) || !gangway.cols.includes(Math.round((s.x - 8 - xOf(0)) / 16))) return
  let up = 1
  while (up < 20 && s.open(0, -up)) up++
  const top = s.y - (up - 1) * 16
  b.d(ink, s.x - 2, top - 6, 4, s.y - top + 6)
  b.d('#6f94cf', s.x - 1, top - 6, 2, s.y - top + 6)
  b.d('#a9c0f2', s.x - 5, s.y - 3, 10, 3)
  // A lamp hangs halfway to the next rod, with its shade open to the stage.
  if (s.x > xOf(98)) return
  const [x, y] = [s.x + 56, s.y + 16]
  b.d('#6f94cf', x - 1, y, 2, 7)
  for (let n = 0; n < 12; n++) b.d(n > 9 ? '#fff3bb' : '#4a70b4', x - 5 - n, y + 6 + n, 10 + n * 2, 1)
}
rods.along = 20
rods.across = 6

// The rail over the Moon Store: from the roof, along all of its walls. Whatever is too large to be carried hangs
// from it, and it rests in a cradle.
const [railFrom, railTo, railRow] = [83, 117, 16]
export function rail(b, s) {
  const col = Math.round((s.x - 8 - xOf(0)) / 16)
  if (s.y !== yOf(railRow) || col < railFrom || col > railTo) return
  const y = s.y - 136
  if (col % 6 === 1) {
    let up = 9
    while (up < 16 && s.open(0, -up)) up++
    const top = s.y - (up - 1) * 16 - 6
    for (const x of [s.x - 4, s.x + 3]) {
      b.d(ink, x - 1, top, 3, y - top)
      b.d('#7d7497', x, top, 1, y - top)
    }
  }
  b.d(ink, s.x - 8, y - 1, 16, 7)
  b.d('#7d7497', s.x - 8, y, 16, 5)
  b.d('#d9d3e6', s.x - 8, y, 16, 1)
  if (col % 2) b.d(ink, s.x, y + 2, 2, 2)
}
rail.along = 16
rail.across = 1

// Two doors lead out of the house of the Serial, `[column, row]` of the lintel, and four squares high.
const doors = [
  [62, 71],
  [94, 71],
]
/** Their posts, so that the wall over a door rests on something. */
export function doorposts(b, s) {
  for (const [col, row] of doors) {
    if (s.y !== yOf(row) || s.x !== xOf(col) + 8) continue
    for (const x of [xOf(col), xOf(col + 2) - 5]) {
      b.d(ink, x - 1, s.y + 16, 7, 64)
      b.d('#d48a59', x, s.y + 16, 5, 64)
      b.d('#fff8e0', x, s.y + 16, 1, 64)
    }
  }
}
doorposts.along = 3
doorposts.across = 5
