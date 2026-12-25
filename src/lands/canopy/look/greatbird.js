import { ink, cream } from '../../../art/brush.js'
import { limb, poses } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'

// The bird the Hill is. A finch like any other here, only that a meadow has grown on her back. Every picture looks
// to the right; standing she is drawn around the middle of her feet, flying around the middle of her body.
const S = Math.sin
const R = Math.round

// Four tones of every part of her, from the shade to the light. `near` is she herself, `far` the same behind the
// crowns, where the air is violet and only what is turned to the evening still has a colour.
const looks = {
  near: {
    line: ink,
    cap: ['#262a4c', '#3a3f68', '#555a86', '#8387ad'],
    back: ['#3b2440', '#603449', '#85494c', '#b0705f'],
    breast: ['#98443f', '#c85f45', '#e58452', '#ffb468'],
    belly: ['#a97a78', '#d8a583', '#f3cf9c', cream],
    quill: ['#2a2140', '#43294a', '#603449', '#98544e'],
    bar: ['#c5a28c', cream],
    beak: ['#4a4560', '#7f7890', '#b9b0b8', cream],
    leg: ['#6d3945', '#b0605a', '#d98d70'],
    turf: ['#2c4a45', '#4d7a56', '#8fae62', '#e4dc92'],
  },
  far: {
    line: '#33254a',
    cap: ['#3f3258', '#493a60', '#56456a', '#735a76'],
    back: ['#43304f', '#523a56', '#66475c', '#8a5a62'],
    breast: ['#7a4a58', '#a05c58', '#c97a5c', '#f0a468'],
    belly: ['#7f5866', '#a6766c', '#cf9c78', '#f3cf9c'],
    quill: ['#372a4a', '#432f50', '#52395a', '#6f4a5e'],
    bar: ['#9c7674', '#d8b08c'],
    beak: ['#4d4058', '#6a5a68', '#8f7a7c', '#c5a08c'],
    leg: ['#4d3650', '#6d4858', '#8a5a62'],
    turf: ['#3b4460', '#47605e', '#6b7f5c', '#a99c68'],
  },
}

/** A closed curve through all points, as many between two of them as it takes to look round. */
function curve(points, fine = 10) {
  const n = points.length
  return points.flatMap((_, i) => {
    const [a, b, c, e] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n])
    return Array.from({ length: fine }, (_, k) => {
      const u = k / fine
      return [0, 1].map(
        (j) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * u +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * u * u +
            (3 * b[j] - a[j] - 3 * c[j] + e[j]) * u * u * u),
      )
    })
  })
}

/** The rows of what lies inside a closed outline: `[y, from, to]`. */
function rows(points) {
  const list = []
  const ys = points.map(([, y]) => y)
  for (let y = Math.ceil(Math.min(...ys)); y < Math.max(...ys); y++) {
    const cuts = []
    let [x0, y0] = points.at(-1)
    for (const [x1, y1] of points) {
      if (y0 <= y !== y1 <= y) cuts.push(R(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)))
      ;[x0, y0] = [x1, y1]
    }
    cuts.sort((a, b) => a - b)
    for (let i = 1; i < cuts.length; i += 2)
      if (cuts[i] > cuts[i - 1]) list.push([y, cuts[i - 1], cuts[i]])
  }
  return list
}

/**
 * Feathers in rows like shingles. `partAt(x, y)` names four tones, `lift(x, y)` makes a place lighter or darker.
 */
function feathered(
  { d },
  look,
  points,
  partAt,
  { cell = [15, 11], lift } = /** @type {Record<string, any>} */ ({}),
) {
  const area = rows(curve(points))
  const [top, foot] = [new Map(), new Map()]
  for (const [y, from, to] of area)
    for (let x = from; x < to; x++) {
      if (!top.has(x)) top.set(x, y)
      foot.set(x, y)
    }
  for (const [y, from, to] of area) {
    d(look.line, from - 2, y, to - from + 4)
    d(look.line, from, y - 2, to - from, 5)
  }
  const [wide, high] = cell
  for (const [y, from, to] of area) {
    let start = from
    let last = null
    for (let x = from; x <= to; x++) {
      let tone = null
      if (x < to) {
        // The lower edge of a feather lies in the shade of the one over it.
        const row = Math.floor((y + 0.06 * x) / high)
        const u = (((x + (row % 2 ? wide / 2 : 0)) % wide) + wide) % wide
        const v = (((y + 0.06 * x) % high) + high) % high
        const edge = high - 1 - 5 * ((2 * u) / wide - 1) ** 2
        const deep = (y - top.get(x)) / Math.max(1, foot.get(x) - top.get(x))
        const level =
          3.1 -
          2.7 * deep +
          (lift?.(x, y) ?? 0) +
          (Math.abs(v - edge) < 1 ? -0.9 : v < edge && v > edge - 3 ? 0.35 : 0) +
          0.5 * (speck(x >> 1, y >> 1, 5) - 0.5)
        tone = look[partAt(x, y)][Math.max(0, Math.min(3, R(level)))]
      }
      if (tone === last) continue
      if (last) d(last, start, y, x - start)
      start = x
      last = tone
    }
  }
}

/** One long feather, darker along one edge. */
function quill(b, look, from, to, half, light = 0) {
  const [[x0, y0], [x1, y1]] = [from, to]
  const mid = [x0 + (x1 - x0) * 0.6, y0 + (y1 - y0) * 0.6, half]
  const line = (grow, dx, tone) =>
    limb(b, tone, [[x0, y0, half * 0.7], /** @type {any} */ (mid), [x1, y1, half * 0.35]], grow, dx) // prettier-ignore
  line(1.6, 0, look.line)
  line(0, 0, look.quill[1 + light])
  line(-half * 0.45, -1, look.quill[2 + light] ?? look.quill[3])
  b.line(look.quill[0], x0, y0, x1, y1)
}

function beak(b, look, x, y, open = 0) {
  const { d } = b
  // Two halves of a short cone. The lower one goes down when she calls.
  for (let u = 0; u < 40; u++) {
    const rise = 17 * (1 - (u / 40) ** 1.5)
    d(look.line, x + u, y - rise - 2, 1, rise + 5 + 9 * (1 - u / 40))
  }
  for (let u = 0; u < 37; u++) {
    const rise = 17 * (1 - (u / 40) ** 1.5)
    d(look.beak[2], x + u, y - rise, 1, rise)
    d(look.beak[3], x + u, y - rise, 1, 2)
    if (u > 30) continue
    const low = 10 * (1 - u / 32)
    const drop = open * u * 0.45
    if (open) {
      d('#98443f', x + u, y, 1, drop + 1)
      d(look.line, x + u, y + drop, 1, low + 4)
    }
    d(look.beak[1], x + u, y + 2 + drop, 1, low)
    d(look.beak[0], x + u, y + 1 + low + drop)
  }
  if (!open) d(look.line, x, y, 36)
  d(look.line, x + 6, y - 9, 3, 2)
}

/** `eye` 0 is shut, 1 half open, 2 open. */
function eye({ d, disk }, look, x, y, how) {
  if (!how) {
    for (let u = -8; u <= 8; u++) d(look.line, x + u, y + 4 - (u * u) / 16, 1, 2)
    return
  }
  disk(look.beak[2], x, y, 10)
  disk(look.line, x, y, 8.4)
  disk('#2d2140', x, y + 1, 6)
  d(cream, x + 1, y - 5, 3, 3)
  d(cream, x - 3, y + 3, 2, 2)
  if (how < 2) for (let v = -11; v < 0; v++) d(look.cap[1], x - 10, y + v, 21)
  if (how < 2) d(look.line, x - 9, y - 1, 19, 2)
}

/** Grass and heather along a stretch of her back. */
function turf({ d }, look, from, to, lineAt) {
  for (let x = from; x < to; x++) {
    const y = lineAt(x)
    const end = Math.min(1, (x - from) / 16, (to - x) / 16)
    const deep = end * (13 + 3 * S(x * 0.23) + 2 * S(x * 0.61))
    d(look.turf[0], x, y, 1, deep)
    d(look.turf[1], x, y - 1, 1, deep * 0.7)
    d(look.turf[2], x, y - 2, 1, deep * 0.35)
    d(look.turf[3], x, y - 3, 1, end > 0.4 ? 1 : 0)
    if (speck(x, 3, 9) < 0.22) d(look.turf[2], x, y - 3 - 6 * end * speck(x, 4, 9), 1, 6)
    if (speck(x, 5, 9) < 0.05) d('#c98a9a', x, y - 9, 2, 2)
    // A root that has come out.
    if (speck(x, 6, 9) < 0.06) d(look.back[0], x, y + deep, 1, 4 + 9 * speck(x, 7, 9))
  }
}

const standing = [
  [156, -166], [146, -188], [122, -203], [92, -201], [64, -184], [28, -162], [-24, -146], [-84, -130],
  [-134, -110], [-172, -92], [-184, -78], [-160, -62], [-118, -42], [-60, -26], [4, -20], [64, -28], [114, -52],
  [144, -86], [154, -118], [158, -142],
] // prettier-ignore

// One colour goes over into another with the ends of feathers, not along a line.
const frayed = (x, y) =>
  14 * (speck(Math.floor(x / 5), Math.floor(y / 2), 8) - 0.5) +
  9 * Math.abs(S(y * 0.285)) +
  6 * S(y * 0.06)

// Which part of her is where, standing.
function part(x, y) {
  if (x > 40 && y < -164 - (x - 150) * 0.1) return 'cap'
  if (x > 34 && x < 88 && y < -146 + (x - 34) * -0.34) return 'cap'
  if (x < 40 && y < -112 - x * 0.32) return 'back'
  if (x - 0.9 * y < 92 + frayed(x, y)) return 'belly'
  return 'breast'
}

function folded(b, look) {
  // The quills first, the lowest last, then what covers them in rows with two light bars.
  for (let n = 0; n < 7; n++)
    quill(b, look, [20 - n * 9, -98 + n * 5], [-206 + n * 15, -74 + n * 4.4], 7.5, n % 2)
  const cover = [[78, -122], [44, -140], [-14, -132], [-72, -110], [-98, -90], [-74, -70], [-20, -62], [44, -74], [74, -96]] // prettier-ignore
  feathered(b, look, cover, (x, y) => (x + y * 0.4 > 8 ? 'back' : 'quill'), {
    cell: [17, 13],
    lift: () => 0.2,
  })
  for (const [x0, y0, long] of [
    [6, -128, 58],
    [-52, -112, 42],
  ])
    // prettier-ignore
    for (let v = 0; v < long; v++) {
      const x = x0 + 9 * S((v / long) * Math.PI) + v * 0.34
      b.d(look.bar[0], x - 1, y0 + v, 9)
      b.d(look.bar[1], x, y0 + v, 7 - (v % 9 > 6 ? 3 : 0))
    }
}

function legs(b, look, sunk) {
  for (const [x, back] of [
    [-22, 1],
    [26, 0],
  ]) {
    // prettier-ignore
    const tones = back ? [look.line, look.leg[0], look.leg[1]] : [look.line, look.leg[1], look.leg[2]]
    const top = -40 + sunk
    for (const [tone, grow, dx] of /** @type {const} */ ([
      [tones[0], 2, 0],
      [tones[1], 0, 0],
      [tones[2], -3, -1],
    ])) {
      // prettier-ignore
      limb(b, tone, [[x - 8, top, 9], [x, -8, 5]], grow, dx) // prettier-ignore
      for (const [u, v] of [[34, -1], [28, 3], [-24, 0]]) limb(b, tone, [[x, -6, 5], [x + u * 0.6, -5 + v, 4], [x + u, -1 + v, 1.6]], grow, dx) // prettier-ignore
    }
    for (let v = top + 12; v < -10; v += 6) b.d(tones[0], x - 6, v, 7)
  }
}

// How she stands: `eye`, `open` the beak, `sunk` how far down she is before she jumps, `ruffled` while she shakes.
const stances = [
  { eye: 0 },
  { eye: 1 },
  { eye: 2 },
  { eye: 2, open: 1 },
  { eye: 0, ruffled: 5 },
  { eye: 2, sunk: 16 },
]
/** @type {Record<string, number>} */
export const stance = { asleep: 0, waking: 1, awake: 2, calling: 3, shaking: 4, crouched: 5 }

/** Draws her standing: `(ctx, x, y, stance, toTheLeft)`. */
export const stands = poses(
  480,
  256,
  (b, n) => {
    const look = looks.near
    const { eye: how, open = 0, sunk = 0, ruffled = 0 } = /** @type {any} */ (stances[n])
    legs(b, look, sunk)
    const { ctx } = b
    ctx.translate(0, sunk)
    // Her tail, four feathers one over the other.
    for (let m = 3; m >= 0; m--)
      quill(b, look, [-140, -92 + m * 5], [-226 - m * 4, -78 + m * 9], 9, m % 2)
    const round = standing.map(([x, y], i) => [
      x + (ruffled && x < 60 ? (i % 2 ? 1 : -0.4) * ruffled * 0.6 : 0),
      y + (ruffled ? (y < -90 ? -1 : 1) * (i % 2 ? 1 : 0.2) * ruffled : 0),
    ])
    feathered(b, look, round, part, {
      lift: (x, y) => (part(x, y) === 'breast' ? 0.5 + (x - 70) / 110 : 0),
    })
    folded(b, look)
    turf(b, look, -132, 34, (x) => -156 + (34 - x) * 0.06 + ((34 - x) / 166) ** 2 * 44 - ruffled)
    beak(b, look, 152, -152, open)
    eye(b, look, 124, -168, how)
  },
  246,
)

const body = [
  [150, -14], [144, -32], [124, -46], [96, -48], [66, -38], [20, -32], [-40, -26], [-96, -14], [-128, -4],
  [-100, 12], [-40, 34], [20, 44], [76, 40], [116, 26], [142, 6],
] // prettier-ignore

function side(x, y) {
  if (x > 66 && y < -16 - (x - 150) * 0.1) return 'cap'
  if (x > 46 && x <= 96 && y < -14 - (x - 46) * 0.2) return 'cap'
  if (y < -8 - x * 0.04 && x < 74) return 'back'
  return x - 0.8 * y < 6 + frayed(x, y) ? 'belly' : 'breast'
}

// Three strokes and how she glides: where the bones of a wing go and where its feathers end, from the tip inwards.
const strokes = [
  { bones: [[44, -20], [70, -84], [36, -122]], ends: [[-34, -146], [-112, -108], [-104, -24]] },
  { bones: [[44, -20], [74, -46], [30, -72]], ends: [[-70, -112], [-134, -70], [-104, -12]] },
  { bones: [[44, -12], [72, 36], [44, 84]], ends: [[-14, 138], [-92, 98], [-104, 18]] },
  { bones: [[44, -18], [66, -38], [6, -50]], ends: [[-128, -72], [-146, -40], [-104, -6]] },
] // prettier-ignore
/** @type {Record<string, number>} */
export const stroke = { up: 0, middle: 1, down: 2, glide: 3 }

/** A place on the way through three points. */
function along([a, b, c], u) {
  const [p, q, v] = u < 0.5 ? [a, b, u * 2] : [b, c, u * 2 - 1]
  return [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v]
}

function wing(b, look, { bones, ends }, far) {
  const own = far
    ? { ...look, quill: [look.quill[0], ...look.quill], back: [look.back[0], ...look.back] }
    : look
  const [dx, dy] = far ? [34, -8] : [0, 0]
  const moved = (points) => points.map(([x, y]) => [x + dx, y + dy])
  const [arm, tips] = [moved(bones), moved(ends)]
  const many = 13
  // From her body outwards, so that the longest lies on top.
  for (let n = 0; n < many; n++) {
    const u = n / (many - 1)
    quill(b, own, along(arm, 0.1 + 0.9 * u), along(tips, 1 - u), 8.5, n % 2)
  }
  const over = Array.from({ length: 7 }, (_, n) => {
    const u = n / 6
    const [from, to] = [along(arm, 0.04 + 0.96 * u), along(tips, 1 - u)]
    const part = 0.42 - 0.12 * u
    return [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part]
  })
  const front = Array.from({ length: 5 }, (_, n) => along(arm, 1 - n / 4)).map(([x, y]) => [x + 6, y])
  feathered(b, own, [...over, ...front], () => 'back', { cell: [15, 11] })
  // The light bar on it, one bright end after the other.
  for (const [x, y] of curve(over).slice(6, -16)) b.d(own.bar[far ? 0 : 1], x - 2, y - 2, 5, 5)
}

function flying(b, look, n) {
  const pose = strokes[n]
  wing(b, look, pose, true)
  for (let m = 4; m >= 0; m--) quill(b, look, [-96, -2 + m * 2], [-206 + m * 5, -20 + m * 11], 9, m % 2)
  for (const v of [0, 7]) limb(b, look.leg[v ? 1 : 0], [[-30, 32 + v, 5], [-90, 14 + v, 3], [-122, 8 + v, 2]]) // prettier-ignore
  feathered(b, look, body, side, { lift: (x, y) => (side(x, y) === 'breast' ? 0.6 : 0.1) })
  turf(b, look, -96, 34, (x) => -34 + ((34 - x) / 130) ** 2 * 18)
  beak(b, look, 146, 0)
  eye(b, look, 122, -20, 2)
  wing(b, look, pose, false)
}

const [across, tall] = [460, 320]
/** Draws her flying: `(ctx, x, y, stroke, toTheLeft)`. */
export const flies = poses(across, tall, (b, n) => flying(b, looks.near, n), tall / 2)
/** The same far behind the crowns. */
export const fliesFar = poses(across, tall, (b, n) => flying(b, looks.far, n), tall / 2)
