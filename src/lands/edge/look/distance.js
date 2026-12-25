import { hull, once, rolling } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'

// What is far away here left long ago and stopped somewhere: pieces of the old road, whole meadows, half a
// bridge, and behind each of them the dotted line of the way it has come.
const R = Math.round
const S = Math.sin

/** A piece of land that hangs in the air: flat above, torn below. */
export function piece(b, { x, y, wide, deep, air, seed }) {
  const { d } = b
  for (let u = 0; u < wide; u++) {
    const part = u / wide
    const top = y - R(1.6 * S(part * 9 + seed) + 1.2 * S(part * 23 + seed))
    const round = Math.sin(Math.PI * Math.min(1, Math.max(0.02, part))) ** 0.55
    const tooth = 0.72 + 0.2 * S(u * 0.19 + seed) + 0.16 * speck(u >> 2, seed, 3)
    const long = Math.max(3, R(deep * round * tooth))
    d(air.body, x + u, top, 1, long)
    d(air.lit, x + u, top, 1, part < 0.3 ? 3 : 2)
    if (u < wide * 0.2) d(air.pale, x + u, top + 3, 1, R(long * 0.55 * (1 - part * 4)))
    if (part > 0.62) d(air.shade, x + u, top + 3, 1, long - 3)
    else if (speck(u, seed, 6) < 0.32) d(air.shade, x + u, top + R(long * 0.45), 1, R(long * 0.4))
    if (speck(u, seed, 7) < 0.06) d(air.shade, x + u, top + long, 1, 3 + R(9 * speck(u, seed, 8)))
  }
}

function road({ d }, { x, y, wide, air }) {
  d(air.lit, x + 3, y - 4, wide - 6, 2)
  d(air.shade, x + 3, y - 2, wide - 6, 1)
  for (let u = 8; u < wide - 6; u += 26) {
    d(air.shade, x + u, y - 15, 1, 11)
    d(air.lit, x + u - 1, y - 17, 3, 3)
  }
}

function arches({ d }, { x, y, wide, air }, deep) {
  for (let u = 0; u < wide; u++) {
    const v = (u % 34) - 17
    const open = Math.abs(v) < 12 ? 7 + R(3 - Math.sqrt(Math.max(0, 144 - v * v)) * 0.3) : 0
    d(
      air.body,
      x + u,
      y,
      1,
      open || deep * (0.35 + 0.65 * speck(Math.floor((u + 17) / 34), x, 5)) + (u % 5),
    )
    if (v === 12) d(air.shade, x + u, y, 2, deep * 0.6)
  }
  d(air.lit, x, y - 2, wide, 2)
}

/** A pond that has come along, level to its rim. What runs over goes on falling: see `spill`. */
function pond({ d }, { x, y, wide, air }) {
  d(air.shade, x + 13, y - 1, wide - 14, 6)
  d('#c2c4de', x + 14, y - 1, wide - 16, 4)
  for (let n = 0; n < 9; n++) d(air.lit, x + 18 + speck(n, wide, 4) * (wide - 48), y + (n % 3), 12, 1)
  for (let n = 0; n < 7; n++)
    d(air.shade, x + 9 + n * 2 + 3 * speck(n, 3, 5), y - 6 - 6 * speck(n, 1, 5), 1, 13)
}

/** The thread of water at its right end, torn into drops further down. */
function spill({ d }, x, y, air, t) {
  for (let v = 0; v < 250; v += 3) {
    const thin = v / 250
    if (speck(Math.floor((v - t * 74) / 3), 2, 6) < thin) continue
    d(
      v % 9 ? '#fffaf0' : '#c2c4de',
      x + R(2 * S(v * 0.02 + t * 0.6) + 3 * Math.sqrt(thin)),
      y + v,
      thin < 0.6 ? 2 : 1,
      3,
    )
  }
}

/** The frame of a swing; its seat moves, see `sway`. */
function frame({ d, line }, { x, y, wide, air }) {
  const middle = x + wide / 2
  for (const side of [-19, 19]) {
    line(air.shade, middle + side, y - 32, middle + side - 6, y)
    line(air.shade, middle + side, y - 32, middle + side + 6, y)
  }
  d(air.shade, middle - 21, y - 34, 43, 2)
}

/** Nobody is on it, and it has not come to rest. */
function sway({ line, d }, x, y, air, t) {
  const turn = 0.5 * S(t * 1.5)
  const [u, v] = [x + 23 * S(turn), y - 32 + 23 * Math.cos(turn)]
  line(air.shade, x - 4, y - 32, u - 4, v)
  line(air.shade, x + 4, y - 32, u + 4, v)
  d(air.shade, u - 6, v, 13, 2)
}

/** Dots from where it hung to where it is now, the way everything here goes: down and to one side. */
export function trail({ d }, from, to, tone) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1])
  for (let n = 0; n < long; n += 7) {
    const u = n / long
    d(tone, from[0] + (to[0] - from[0]) * (1 - (1 - u) ** 1.7), from[1] + (to[1] - from[1]) * u, 2, 1)
  }
}

/**
 * A sky full of them. `list` holds `[x, y, wide, deep, what]`: what is '' for a meadow, 'road' for one with a
 * piece of road on it, 'arch' for a piece of the viaduct, 'pond' and 'swing' for two that still move. `home` how far up and to the side their dots begin.
 */
export function leavers({
  air,
  list,
  period = 1500,
  up = 420,
  down = 420,
  home = [-90, -110],
  seed = 0,
}) {
  return {
    period,
    seed,
    up,
    down,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      for (const [n, [x, y, wide, deep, what]] of list.entries()) {
        const one = { x, y, wide, deep, air, seed: seed + n * 7 }
        const side = n % 2 ? 1 : -1
        trail(b, [x + wide / 2 + side * home[0], y + home[1]], [x + wide / 2, y - 4], air.dots)
        if (what === 'arch') arches(b, one, deep)
        else piece(b, one)
        if (what === 'road') road(b, one)
        if (what === 'pond') pond(b, one)
        if (what === 'swing') frame(b, one)
        if (what === 'tree') {
          b.d(air.shade, x + wide * 0.6, y - 26, 2, 26)
          b.disk(air.shade, x + wide * 0.6, y - 30, 9, 7)
          b.disk(air.body, x + wide * 0.6 - 2, y - 32, 7, 5)
        }
        yield
      }
    },
    live(b, { t, foot, left, right }) {
      for (const [x, y, wide, , what] of list) {
        if (what !== 'pond' && what !== 'swing') continue
        for (let u = Math.floor((left - x - wide) / period) * period + x; u < right; u += period)
          if (what === 'pond') spill(b, u + wide - 3, y + foot + 1, air, t)
          else sway(b, u + wide / 2, y + foot, air, t)
      }
    },
  }
}

/** Great cliffs of chalk, near: only behind the rock she comes out of. */
export function cliffs({ air, seed = 0, period = 1100, up = 150, down = 420 }) {
  const line = rolling(
    period,
    [
      [1, 44],
      [3, 16],
      [8, 5],
    ],
    seed,
  )
  const top = (x) => R(line(x) / 9) * 9 + R(2 * S(x * 0.09))
  return {
    period,
    seed,
    up,
    down,
    over: null,
    under: air.body,
    ground: top,
    *paint({ d }) {
      for (let x = 0; x < period; x++) {
        const y = top(x)
        d(air.body, x, y, 1, down - y)
        d(air.lit, x, y, 1, 3)
        const step = top(x + 6) - top(x - 6)
        if (step < -4) d(air.pale, x, y, 1, 70 + R(40 * speck(x >> 3, seed)))
        // Flutes down the face.
        if (speck(x >> 2, seed, 2) < 0.34) d(air.shade, x, y + 9 + R(20 * speck(x >> 2, 3)), 1, down)
      }
      yield
      for (let v = 40; v < down; v += 37)
        for (let n = 0; n < 34; n++) {
          const x = speck(n, v, 4) * period
          d(air.flint, x, top(x) + v + R(5 * S(x * 0.02)), 3 + R(6 * speck(n, v, 5)), 2)
        }
    },
  }
}

// What is being drawn on the sheet: a hill, a road that goes up it and stops, and a sun, as places on the paper.
const drawing = [
  ...Array.from({ length: 150 }, (_, n) => [
    90 + n * 1.4,
    300 - 70 * Math.exp(-(((n * 1.4 - 100) / 52) ** 2)),
  ]),
  ...Array.from({ length: 40 }, (_, n) => [120 + n * 1.6, 296 - n * 1.36 + 5 * S(n * 0.32)]),
  ...Array.from({ length: 24 }, (_, n) => [244 + 11 * Math.cos(n * 0.27), 196 + 11 * S(n * 0.27)]),
]
// Seconds for all of it: it is drawn, looked at, and rubbed out again.
const [strokes, look, rub] = [46, 14, 9]

// The hand, counted from the point of its pencil: outlines, the farthest first.
const [skin, fold, sleeve, cuff, wood] = ['#dfe7fa', '#9fb0dc', '#7f92c6', '#c3d0f0', '#5f78b8']
const palm = [
  [22, -14],
  [38, -24],
  [58, -20],
  [74, 2],
  [66, 26],
  [44, 30],
  [27, 16],
]
const fingers = [
  [
    [30, 14],
    [16, 8],
    [14, 14],
    [22, 22],
    [40, 28],
  ],
  [
    [28, 4],
    [12, -1],
    [10, 5],
    [20, 12],
    [40, 17],
  ],
  [
    [34, -14],
    [18, -17],
    [8, -11],
    [10, -6],
    [22, -5],
    [38, 4],
  ],
]
const thumb = [
  [36, -8],
  [22, -12],
  [11, -8],
  [12, -3],
  [24, -1],
  [38, 6],
]
const pencil = [
  [0, 0],
  [7, -11],
  [44, -58],
  [51, -53],
  [12, -6],
]
const arm = [
  [50, 26],
  [76, 0],
  [570, 608],
  [516, 656],
]
const band = [
  [46, 30],
  [78, -4],
  [92, 12],
  [58, 48],
]

// Where the sheet lies in its strip, and a place on it in the pixels of the strip.
const [sheetX, sheetTop, wide, tall] = [560, -380, 330, 560]
export const at = (u, v) => [sheetX + u + v * 0.05, sheetTop + v + u * 0.035]
export const tone = '#5f78b8'

// Counted from the point of the pencil, which lies at (20, 70) of its sheet.
function drawHand(b, x, y, rubbing) {
  const at = (points) => points.map(([u, v]) => [x + u, y + v])
  const edged = (points, tone) => {
    hull(
      b,
      wood,
      points.map(([u, v]) => [x + u - 1, y + v - 1]),
    )
    hull(b, tone, at(points))
  }
  hull(b, sleeve, at(arm))
  // Its folds, and the light on its upper side.
  for (let n = 0; n < 18; n++) {
    const [u, v] = [96 + n * 24, 34 + n * 29]
    b.line(fold, x + u, y + v, x + u - 15, y + v + 4, 2)
  }
  b.line(cuff, x + 78, y + 2, x + 569, y + 607, 2)
  hull(b, cuff, at(band))
  edged(palm, skin)
  if (rubbing) {
    hull(
      b,
      '#d99aa4',
      at([
        [-8, -6],
        [14, -12],
        [20, 0],
        [-3, 6],
      ]),
    )
    hull(
      b,
      '#f1d8d0',
      at([
        [-8, -6],
        [-1, -8],
        [5, 4],
        [-3, 6],
      ]),
    )
  } else {
    hull(b, wood, at(pencil))
    hull(
      b,
      '#e6b7a4',
      at([
        [0, 0],
        [7, -11],
        [12, -6],
      ]),
    )
    b.d(wood, x, y - 2, 3, 3)
  }
  for (const finger of fingers) edged(finger, skin)
  edged(thumb, skin)
  b.line(fold, x + 44, y + 10, x + 56, y + 18, 2)
}

const hands = [false, true].map((rubbing) => once(610, 750, (b) => drawHand(b, 20, 70, rubbing)))
/** Somebody's hand, larger than a house. It has a pencil in it, or something to rub out with. */
export const hand = ({ ctx }, x, y, rubbing) => ctx.drawImage(hands[Number(!!rubbing)](), x - 20, y - 70)

/** A sheet of ruled paper standing on the sky, higher than anything. Nobody has told it that it is evening. */
export function sheet({ period = 1700, up = 420, down = 300 } = {}) {
  return {
    period,
    up,
    down,
    over: null,
    under: null,
    ground: () => 0,
    *paint(b) {
      const { d } = b
      for (const [color, off] of [
        ['#94a6d0', 4],
        ['#b4c4ea', 0],
      ])
        for (let v = 0; v < tall; v++) {
          // Towards its foot it goes over into the light in thinner and thinner stripes.
          const gone = Math.max(0, (v / tall - 0.5) * 2)
          if (v % 9 < gone * 9) continue
          for (let u = 0; u < wide; u += 10) {
            const [px, py] = at(u, v)
            if (!off || u > wide - 12) d(color, px + off, py + off, 10, 1)
          }
        }
      yield
      for (let v = 22; v < tall * 0.8; v += 13)
        for (let u = 0; u < wide; u += 2) {
          const [px, py] = at(u, v)
          d('#d8e2f8', px, py, 2, 1)
        }
      for (let v = 0; v < tall * 0.75; v += 2) {
        const [px, py] = at(44, v)
        d('#d99aa4', px, py, 1, 2)
      }
      yield
      // One corner has come loose and bends over.
      hull(b, '#8a9cc8', [at(wide - 40, 0), at(wide, 0), at(wide, 46)])
      hull(b, '#e6ecfb', [at(wide - 40, 0), at(wide - 34, 40), at(wide, 46)])
    },
    // Somebody is at work on it.
    live(b, { t, w, foot, left, right }, layer) {
      const now = w.reduced ? strokes + 1 : t % (strokes + look + rub)
      const all = drawing.length
      const first = Math.max(0, R(((now - strokes - look) / rub) * all))
      const last = Math.min(all, R((now / strokes) * all))
      for (let u = Math.floor((left - sheetX - wide) / period) * period; u < right; u += period) {
        const spot = (point) => {
          const [x, y] = at(point[0], point[1])
          return [x + u, y + foot]
        }
        for (let n = first; n < last; n++) b.d(tone, ...spot(drawing[n]), 2, 2)
        // There is only one hand, and sometimes it has something else to do.
        if (w.reduced || layer.taken) continue
        if (last < all) hand(b, ...spot(drawing[last]).map(R), false)
        else if (first && first < all) hand(b, ...spot(drawing[first]).map(R), true)
      }
    },
  }
}
