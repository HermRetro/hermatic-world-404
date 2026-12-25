import { hull, once } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'
import { broken } from '../tower/times.js'

// What else came out of the tower when it broke: stones, beams, tiles, a door, a chair. It fills the valley from the
// floor to the roof, every piece on its way by T, and in the end it lies behind the road. Nobody can stand on
// any of it, so it is as dim as the clouds and has no bright upper edge.
const R = Math.round
const [body, shade, line, edge, calm] = ['#6f5b72', '#584962', '#43385a', '#8a6f79', '#ecc991']
const turns = 12
const sheet = 50

const box = (w, h, x = 0, y = 0) => [
  [x - w, y - h],
  [x + w, y - h],
  [x + w, y + h],
  [x - w, y + h],
]
const wheel = (r, many, tooth = 0) =>
  Array.from({ length: many }, (_, n) => {
    const a = (n * 2 * Math.PI) / many
    const far = r + (n % 4 < 2 ? tooth : 0)
    return [far * Math.cos(a), far * Math.sin(a)]
  })
// An outline with holes in it, as one line that goes in and out again the same way.
const pierced = (outer, ...holes) => [
  ...outer,
  outer[0],
  ...holes.flatMap((hole) => [...hole, hole[0], outer[0]]),
]

// What there is, as outlines round the middle, and dark lines on it.
const shapes = [
  { parts: [box(6, 4)] },
  { parts: [box(11, 6)], lines: [box(1, 6, 3)] },
  { parts: [box(20, 2)], lines: [box(14, 0.5)] },
  // A corner of a wall.
  {
    parts: [
      [
        [-13, -9],
        [4, -9],
        [4, -3],
        [13, -3],
        [13, 9],
        [1, 9],
        [1, 5],
        [-13, 5],
      ],
    ],
    lines: [box(8.5, 0.5, -4, -2), box(0.5, 3, -4, 2), box(6, 0.5, 7, 3)],
  },
  // A window with its frame.
  { parts: [pierced(box(9, 13), box(6, 4, 0, -6), box(6, 4, 0, 5))] },
  // A door.
  { parts: [box(8, 16)], lines: [box(5, 5, 0, -8), box(5, 5, 0, 7), box(1, 1, 5, 0)] },
  // A chair.
  { parts: [box(1.2, 11, -6, 0), box(7, 1.2, 0, 1), box(1.2, 5, 6, 6)] },
  // Roof tiles that still hold on to each other.
  {
    parts: [
      [
        [-10, -6],
        [10, -6],
        [10, 2],
        [5, 6],
        [0, 2],
        [-5, 6],
        [-10, 2],
      ],
    ],
    lines: [box(10, 0.5, 0, -2), box(0.5, 4, 0, -2)],
  },
  // A wheel of the great clock.
  { parts: [pierced(wheel(12, 32, 3), wheel(7, 12).reverse()), box(8, 1), box(1, 8)] },
  // An umbrella.
  {
    parts: [
      [
        [-15, 0],
        [-12, -7],
        [-5, -11],
        [5, -11],
        [12, -7],
        [15, 0],
        [8, -2],
        [0, 0],
        [-8, -2],
      ],
      box(0.8, 9, 0, 6),
      box(3, 1, 2, 15),
    ],
  },
]

const turned = (points, a, dx, dy) => {
  const [c, s] = [Math.cos(a), Math.sin(a)]
  return points.map(([x, y]) => [dx + x * c - y * s, dy + x * s + y * c])
}

// Every shape in twelve positions, once as it flies and once as it hangs, with one light edge.
const images = shapes.map(({ parts: outlines, lines = [] }) =>
  Array.from({ length: turns }, (_, n) =>
    [edge, calm].map((rim) =>
      once(sheet, sheet, (b) => {
        const a = (n * 2 * Math.PI) / turns
        const m = sheet / 2
        const lower = { d: (color, x, y, w, h) => y > m && b.d(color, x, y, w, h) }
        for (const one of outlines) hull(b, rim, turned(one, a, m - 1, m))
        for (const one of outlines) hull(b, body, turned(one, a, m, m))
        for (const one of outlines) hull(lower, shade, turned(one, a, m, m))
        for (const one of lines) hull(b, line, turned(one, a, m, m))
      }),
    ),
  ),
)

// Where each comes from and goes: when it breaks loose, when it lies, from which column and row to which column,
// how far it is thrown up on the way, and how often it turns.
const moments = [broken.belfry, broken.supper, broken.workshop, broken.workshop, broken.stumpRoof]
const rows = [22, 33, 38, 43, 48]
const floor = 65.6
const parts = Array.from({ length: 96 }, (_, n) => {
  const chance = (salt) => speck(n, salt, 57)
  const which = Math.floor(chance(1) * moments.length)
  return {
    shape: Math.floor(chance(2) * shapes.length),
    start: moments[which] + 1.2 * chance(3),
    end: 25 + 14 * chance(4),
    from: 34 + 14 * chance(5),
    to: 50 + 67 * chance(6),
    row: rows[which] + 4 * chance(7),
    thrown: 6 + 30 * chance(8),
    spin: R(3 + 9 * chance(9)) * (n % 2 ? 1 : -1),
    lies: n % 2 ? 0 : 6,
  }
})

/** Column and row of the middle of a part at a time, or null as long as it is still a part of the tower. */
export function partAt(one, t) {
  if (t < one.start) return null
  const u = Math.min(1, (t - one.start) / (one.end - one.start))
  const col = one.from + (one.to - one.from) * (1 - (1 - u) ** 1.7)
  const row = Math.max(7.5, one.row - one.thrown * 4 * u * (1 - u) ** 1.5 + (floor - one.row) * u ** 2.4)
  return [col, row, u]
}

/** A layer of the backdrop that lies where she walks, `left` and `top` being the corner of the land. */
export function wreck(left, top) {
  return {
    period: 256,
    up: 1,
    down: 1,
    over: null,
    under: null,
    ground: () => 0,
    paint() {},
    live({ ctx }, s) {
      const { kept, state } = s.w.lands.get('still')
      const t = s.w.reduced ? R(kept.t / 2.5) * 2.5 : kept.t
      const hangs = state.goes ? 0 : 1
      for (const one of parts) {
        const at = partAt(one, t)
        if (!at) continue
        const [x, y] = [left + at[0] * 16, top + at[1] * 16]
        if (x < s.left - 40 || x > s.right + 40 || y < s.top - 40 || y > s.bottom + 40) continue
        const turn = at[2] < 1 ? Math.floor(at[2] * one.spin) : one.lies
        const image = images[one.shape][(((turn + one.lies) % turns) + turns) % turns]
        ctx.drawImage(image[at[2] < 1 ? hangs : 0](), R(x) - sheet / 2, R(y) - sheet / 2)
      }
    },
  }
}
