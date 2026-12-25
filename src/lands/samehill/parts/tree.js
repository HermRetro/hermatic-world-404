import { limb } from '../../kit/behind/marks.js'
import { still } from '../../kit/paint/decor.js'
import { grass, wood } from '../look/colours.js'
import { grown } from './growing.js'

// The one tree. In the first hill it is a sapling, in the second it has grown, and from the third on it is as
// high as the fog. In the fifth it stands on the other side. The boughs under her feet are squares of the
// pages `tall` and `turned`; here is what they look like.
const ink = '#11172f'
const R = Math.round
const size = 16
/** `[row, first column, last column]` of every bough, seen from the crest on row 20. */
export const boughs = [
  [17, 130, 133],
  [14, 134, 138],
  [11, 129, 133],
  [8, 133, 138],
  [5, 130, 138],
]
const [wide, high, middle, foot] = [260, 352, 130, 350]
// The trunk stands on the line between columns 133 and 134.
const u = (col) => middle + (col - 134) * size
const v = (row) => foot + (row - 20) * size

function leaves(b, x, y, r, side) {
  for (const [tone, grow, dx, dy] of [
    [ink, 1.6, 0, 0],
    [grass[1], 0, 0, 0],
    [grass[2], -r * 0.24, -r * 0.16, -r * 0.2],
    [grass[3], -r * 0.52, -r * 0.24, -r * 0.36],
  ]) {
    b.disk(tone, x + dx, y + dy, r + grow, (r + grow) * 0.72)
    b.disk(tone, x + dx + side * r * 0.8, y + dy + r * 0.26, (r + grow) * 0.7, (r + grow) * 0.52)
  }
  for (let n = 0; n < r * 1.3; n++) {
    const a = b.rnd() * 6.28
    const far = r * (0.4 + b.rnd() * 0.62)
    b.d(n % 5 ? grass[3] : grass[4], x + far * Math.cos(a), y + far * 0.72 * Math.sin(a), 3, 1)
  }
}

function giant(b) {
  const trunk = [
    [middle, foot + 2, 15],
    [middle - 1, v(18), 11],
    [middle + 3, v(13), 9.5],
    [middle - 2, v(8), 8],
    [middle + 1, v(4), 5.5],
    [middle - 3, v(1.6), 2],
  ]
  // Leaves behind everything, so that every bough stays clear.
  for (const [x, y, r, side] of [
    [u(131), v(2.6), 25, -1],
    [u(136.4), v(2.2), 27, 1],
    [u(133.6), v(0.9), 23, 1],
    [u(139), v(5.3), 17, 1],
    [u(129.2), v(11.3), 17, -1],
    [u(139), v(14.3), 15, 1],
    [u(130), v(17.4), 11, -1],
    [u(139), v(8.4), 16, 1],
  ])
    leaves(b, x, y, r, side)
  for (const side of [-1, 1])
    for (const [dx, dy] of [
      [26, 1],
      [18, 3],
    ])
      limb(b, ink, [
        [middle, foot - 14, 9],
        [middle + side * dx * 0.6, foot - 4, 5],
        [middle + side * dx, foot + dy, 1.5],
      ])
  limb(b, ink, trunk, 1.5)
  limb(b, wood[1], trunk)
  limb(b, wood[2], trunk, -3, -1.5)
  // Three thin arms go up into the leaves of the crown.
  for (const [col, row, from] of [
    [131, 2.9, 4.4],
    [136.2, 2.5, 3.9],
    [133.8, 1.4, 2.6],
  ]) {
    const points = [
      [middle, v(from), 4],
      [(middle + u(col)) / 2, v((from + row) / 2 + 0.15), 3],
      [u(col), v(row), 1.5],
    ]
    limb(b, ink, points, 1.5)
    limb(b, wood[1], points)
  }
  for (let y = v(3); y < foot; y += 5) {
    const x = middle + 6 * Math.sin(y * 0.05) + (b.rnd() - 0.5) * 10
    b.d(b.rnd() < 0.5 ? wood[1] : wood[3], x, y, 1, 4 + b.rnd() * 9)
  }
  for (const [row, from, to] of boughs) {
    const [a, z, y] = [u(from), u(to + 1), v(row)]
    for (const end of [a, z]) {
      const long = Math.abs(end - middle)
      if (long < 20) continue
      const way = Math.sign(end - middle)
      const points = [
        [middle, y + 26, 7],
        [middle + way * long * 0.4, y + 10, 5.5],
        [end - way * 5, y + 5, 3],
      ]
      limb(b, ink, points, 1.5)
      limb(b, wood[1], points)
      limb(b, wood[2], points, -1.5, 0)
    }
    b.d(ink, a, y - 1, z - a, 8)
    b.d(wood[2], a + 1, y, z - a - 2, 5)
    b.d(wood[1], a + 1, y + 5, z - a - 2, 1)
    b.d(wood[4], a, y, z - a, 2)
    for (let x = a + 4; x < z - 8; x += 9 + b.rnd() * 9) b.d(ink, x, y + 3, 5, 1)
    for (let x = a; x < z; x += 7) if (b.rnd() < 0.5) b.d(grass[5], x, y - 1, 3, 1)
  }
}

function sapling(tall) {
  return (b, w, h) => {
    const x = w / 2
    b.line(ink, x, h, x + 1, h - tall, 4)
    b.line(wood[3], x, h, x + 1, h - tall, 2)
    b.line(ink, x, h - tall * 0.5, x + 9, h - tall * 0.72, 3)
    b.line(wood[3], x, h - tall * 0.5, x + 9, h - tall * 0.72, 1)
    leaves(b, x, h - tall * 0.95, tall * 0.2, 1)
    leaves(b, x + 8, h - tall * 0.7, tall * 0.12, 1)
  }
}

/** The same drawing the other way round, a column at a time. */
const mirrored = ({ d, disk, line, rnd }, w) => ({
  d: (c, x, y, a = 1, h = 1) => d(c, w - x - a, y, a, h),
  disk: (c, x, y, ...more) => disk(c, w - x, y, ...more),
  line: (c, x0, y0, x1, y1, a) => line(c, w - x0, y0, w - x1, y1, a),
  rnd,
})

const drawings = {
  1: still(60, 64, sapling(44)),
  2: still(80, 96, sapling(74)),
  tall: still(wide, high, giant),
  turned: still(wide, high, (b, w) => giant(mirrored(b, w))),
}

const kind = {
  layer: -8,
  paint(it, { ctx }, w) {
    const { state, kept } = it.land
    const { tree } = state
    const small = drawings[kept.hill === 1 ? 1 : 2]
    if (tree === 'now') return small(ctx, it.x, it.y + 2)
    const part = grown(it.land, w)
    if (part < 1) {
      // Once it does that while she looks on.
      small(ctx, it.x, it.y + 2)
      ctx.save()
      ctx.beginPath()
      ctx.rect(it.x - wide / 2, it.y + 2 - high * part, wide, high)
      ctx.clip()
    }
    // The mirror of the ring lies in the middle of column 140.
    drawings[tree](ctx, R(it.x) + (tree === 'turned' ? 13 * size : 0), it.y + 2)
    if (part < 1) ctx.restore()
  },
}

/** Its square is the one left of the middle of the trunk, on the crest. */
export const tree = () => ({ kind, id: 'tree', era: 'now', w: 200, h: 336, dx: 8 })
