import { speck } from '../../kit/paint/raster.js'
import { xOf, yOf } from './where.js'
import { back } from './walls.js'

// Where walls end and what holds the ledges. All of it is painted into the ground once.
const ink = '#13112a'
const R = Math.round
const css = (n) => `rgb(${n & 255},${(n >> 8) & 255},${(n >> 16) & 255})`

/** A wall that breaks off beside open air ends in its own bricks, some of them longer than others. */
export function broken(b, s, k) {
  if (!(s.flags & k.air)) return
  const isWall = (dc, dr) => s.open(dc, dr) && !s.is(dc, dr, k.air)
  const [left, top] = [s.x - 8, s.y]
  const brick = (x, y, w, h) => {
    b.d(ink, x - 1, y - 1, w + 2, h + 2)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        b.d(j ? css(back.tone(x + i, y + j, 60)) : '#6f6488', x + i, y + j, 1, 1)
  }
  for (let v = 0; v < 16; v += 8)
    for (const side of [-1, 1]) {
      if (!isWall(side, 0)) continue
      const long = 2 + R(speck(s.col, (top + v) >> 3, side + 3) * 11)
      brick(side < 0 ? left : left + 16 - long, top + v, long, 7)
    }
  for (let u = 0; u < 16; u += 8)
    for (const side of [-1, 1]) {
      if (!isWall(0, side)) continue
      const long = 2 + R(speck((left + u) >> 3, s.row, side + 5) * 8)
      brick(left + u, side < 0 ? top : top + 16 - long, 7, long)
    }
}
broken.across = broken.along = 1

// Where the wall of a house ends inside a room and the next one begins: left of which column, in which rows.
const ends = [
  [152, 43, 56], // the lamp shop, towards the mines
  [49, 12, 16], // the Round Room, towards the hills
  [32, 8, 18], // Number 11
  [120, 7, 10], // the school, at the gap by 4
]

/** Such a wall ends in its corner stones, long and short ones by turns as they were laid, and some have cracked. */
export function corners(b, s, k) {
  if (s.flags & k.solid) return
  const col = Math.floor((s.x - xOf(0)) / 16)
  const row = R((s.y - yOf(0)) / 16)
  if (!ends.some(([at, from, to]) => col === at && row >= from && row < to)) return
  const x = s.x - 8
  for (const n of [0, 1]) {
    const y = s.y + n * 8
    const [left, right] = [4, 5].map((salt) => (n ? 4 : 8) + R(speck(col, 2 * row + n, salt) * 4))
    b.d(ink, x - left - 1, y, left + right + 2, 8)
    b.d('#423a63', x - left, y, left + right, 7)
    b.d('#5a5080', x - left, y, left + right, 1)
    b.d('#5a5080', x - left, y, 1, 7)
    b.d('#352e54', x + right - 1, y + 1, 1, 6)
  }
}
corners.along = corners.across = 1

// The ledges of the hall are pieces of houses, and `furniture/hall.js` shows what holds each.
const byItself = (s) => s.x > xOf(44) && s.x < xOf(76) && s.y >= yOf(36) && s.y < yOf(54)

/** Whatever sticks out over nothing rests on brackets that are let into the wall behind it. */
export function corbels(b, s, k) {
  if (byItself(s)) return
  if (!(s.flags & k.solid) || ![2, 3, 6].includes(s.stuff) || !s.open(0, 1) || !s.open(0, 2)) return
  if (s.is(0, 1, k.air) || s.is(0, 1, k.climb)) return
  // Only under narrow pieces, near their free ends, not along the ceilings of rooms.
  let [l, r] = [0, 0]
  while (l < 7 && s.is(-l - 1, 0, k.solid) && s.open(-l - 1, 1)) l++
  while (r < 7 && s.is(r + 1, 0, k.solid) && s.open(r + 1, 1)) r++
  if (l + r > 5 || !(l === 0 || r === 0)) return
  if (!s.open(0, -1) && !s.open(0, -2)) return
  const side = l === 0 && !s.is(-1, 0, k.solid) ? 1 : -1
  // The edge of a trapdoor is no free end.
  if (![1, 2, 3, 4].every((n) => s.open(-side * n, 0))) return
  const x = s.x - side * 2
  const y = s.y + 16
  for (let i = 0; i < 15; i++) {
    const wide = R(11 * Math.sqrt(1 - (i / 15) ** 2))
    b.d(ink, side > 0 ? x - 5 : x + 5 - wide, y + i, wide + 1, 1)
    if (wide > 3) {
      b.d('#5d5680', side > 0 ? x - 4 : x + 6 - wide, y + i, wide - 2, 1)
      b.d('#857a9f', side > 0 ? x - 4 : x + 3, y + i, 2, 1)
    }
  }
}
corbels.along = 4
corbels.across = 7

// The old floors: from where to where, and at which row.
const floors = [
  [2, 88, 36],
  [104, 122, 36],
  [120, 152, 16],
]

/** The whole old street, drawn to scale: a pale line along the back walls that never minds what fell. */
export function level(b, s, k) {
  if (s.flags & (k.solid | k.air | k.water)) return
  const row = R((s.y - yOf(0)) / 16)
  const col = Math.floor((s.x - xOf(0)) / 16)
  for (const [from, to, at] of floors) {
    if (row !== at || col < from || col >= to) continue
    b.d('#6d6288', s.x - 8, s.y, 16, 3)
    b.d('#a99bb4', s.x - 8, s.y, 16, 1)
  }
}
level.along = level.across = 1

/** A few cords, a bent spoon, a cup hook: what still hangs from a roof of earth. */
export function hanging(b, s) {
  const pick = s.chance()
  if (pick > 0.16) return
  const x = s.x - 6 + R(s.chance() * 12)
  const y = s.roof(x - s.x + 8) - 1
  const long = 9 + R(s.chance() * 22)
  if (!s.open(0, 3)) return
  b.d(ink, x - 1, y, 3, long)
  b.d('#6f6680', x, y, 1, long)
  things[Math.floor((pick / 0.16) * things.length)]?.(b, x, y + long)
}

/** What came down as far as its string let it. `x`, `y` is the end of the string. Some hold nothing any more. */
const things = [
  // A ball
  ({ disk }, x, y) => {
    disk(ink, x, y + 3, 4)
    disk('#857a9f', x, y + 3, 3)
    disk('#cfc5d2', x - 1, y + 2, 1)
  },
  // A small box
  ({ d }, x, y) => {
    d(ink, x - 5, y, 11, 8)
    d('#694459', x - 4, y + 1, 9, 6)
    d('#c57351', x - 4, y + 1, 9, 1)
  },
  null,
  // A boot by its laces
  ({ d }, x, y) => {
    d(ink, x - 3, y, 6, 10)
    d(ink, x - 3, y + 6, 11, 5)
    d('#694459', x - 2, y + 1, 4, 9)
    d('#694459', x - 2, y + 7, 9, 2)
    d('#8a4a5b', x - 2, y + 1, 4, 1)
    d('#b8a6b8', x - 2, y + 9, 9, 1)
  },
  // A key
  ({ d, disk }, x, y) => {
    disk(ink, x, y + 3, 4)
    d(ink, x - 2, y + 6, 6, 11)
    disk('#6c628a', x, y + 3, 3)
    disk(ink, x, y + 3, 1)
    d('#6c628a', x, y + 6, 1, 10)
    for (const v of [11, 14]) d('#6c628a', x + 1, y + v, 2)
  },
  // A cup by its handle
  ({ d }, x, y) => {
    d(ink, x - 1, y, 3, 4)
    d(ink, x - 6, y + 2, 9, 9)
    d('#a9a0bd', x, y, 1, 4)
    d('#a9a0bd', x - 5, y + 3, 7, 7)
    d('#5f7478', x - 5, y + 5, 7, 1)
    d('#cfc5d2', x - 5, y + 3, 1, 7)
  },
  // A socket, two wires, no lamp
  ({ d }, x, y) => {
    d(ink, x - 3, y, 7, 6)
    d('#8a5236', x - 2, y + 1, 5, 4)
    d('#6f6680', x - 1, y + 6, 1, 5)
    d('#c57351', x + 1, y + 6, 1, 4)
  },
  null,
  // An umbrella that was hung up to dry
  ({ d }, x, y) => {
    d('#b9743f', x, y, 1, 4)
    for (let v = 0; v < 17; v++) {
      const half = v < 3 ? v : 4 - (v >> 2)
      d(ink, x - half - 1, y + 3 + v, 2 * half + 3)
      if (half >= 0) d(v % 5 === 4 ? '#5f2c40' : '#8a4a5b', x - half, y + 3 + v, 2 * half + 1)
    }
    d('#a9a0bd', x, y + 20, 1, 2)
  },
  // A birdcage. The door is open.
  ({ d }, x, y) => {
    d(ink, x - 6, y + 2, 13, 14)
    d('#272146', x - 5, y + 3, 11, 12)
    for (const u of [-5, -2, 1, 5]) d('#857a9f', x + u, y + 3, 1, 12)
    d('#857a9f', x - 3, y + 1, 7)
    d('#857a9f', x - 6, y + 15, 13)
    d('#cfc5d2', x + 6, y + 8, 4, 1)
  },
]
