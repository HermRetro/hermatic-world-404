import { ink } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { sheet } from './sheet.js'
import { at, tall, wide } from './size.js'

// Where a piece of the country is missing one sees what is behind all the others: a back, grey and creased,
// that rises and falls. It fills the gap, and its flanks go down into the clouds.
const skin = ['#242644', '#3a3656', '#555073', '#77708c', '#a9a2c0']
const breath = 1.6

// Rows of her outline: the nape on the left, the shoulders, a hollow, the hips. The pieces before and behind
// hide where she goes on.
const line = [
  [0, 23.7],
  [70, 21.2],
  [120, 17.8],
  [190, 15.8],
  [300, 17],
  [410, 16.4],
  [500, 17.1],
  [590, 20.6],
  [640, 24.7],
]
const spine = (x) => {
  const n = line.findIndex(([to]) => x < to)
  const [[from, a], [to, b]] = [line[n - 1], line[n]]
  const k = (x - from) / (to - from)
  return Math.round(at(a + (b - a) * k * k * (3 - 2 * k)))
}
const [west, east] = [222, 436]

// Folds run round her like the lines of a map, closer where she bends.
function toneOf(x, y, deep) {
  const bend = 40 * drift(x * 0.011, y * 0.007, 25) + 9 * drift(x * 0.05, y * 0.02, 26)
  const crease = (deep * 0.8 + bend + 14 * Math.sin(x * 0.0147)) % 21
  const shade = drift(x * 0.016, y * 0.022, 27)
  const light = deep < 2 ? 4 : deep < 10 + 16 * shade ? 3 : deep < 70 + 170 * shade ? 2 : 1
  return crease < 1.6 + shade ? light - 1 : light
}

const hide = sheet(wide, tall, (b) => {
  const { d } = b
  for (let x = 0; x < wide; x++) {
    const top = spine(x)
    // Below she goes over into the dark, in rags like the clouds down there.
    const foot = Math.min(tall, at(43) + 60 * drift(x * 0.03, 4, 24) - 40 * drift(x * 0.11, 7, 24))
    let [from, was] = [top, -1]
    for (let y = top; y <= foot; y++) {
      const tone = y + 1 > foot ? -1 : toneOf(x, y, y - top)
      if (tone === was) continue
      if (was >= 0) d(skin[was], x, from, 1, y - from)
      ;[from, was] = [y, tone]
    }
    d(ink, x, top - 1, 1, 1)
    // Down on the skin, against the light.
    if (drift(x * 0.9, 2, 28) > 0.66) d(skin[3], x, top - 2 - (x % 3), 1, 2)
  }
  ear(b)
  blanket(b)
})

// Of her head there is only an ear, laid back, as large as a door.
function ear({ d }) {
  for (let v = 0; v < 150; v++) {
    const n = v / 150
    const long = Math.round(74 * Math.sin(Math.PI * n ** 0.7) ** 0.7 + 5 * drift(v * 0.06, 3, 30))
    const y = at(23) + v
    d(ink, 0, y, long + 2, 1)
    d(skin[2], 0, y, long, 1)
    d(skin[3], long - 4, y, 4, 1)
    d('#7a4260', 0, y, Math.max(0, long - 20), 1)
    if (v % 19 < 2) d('#5a3158', 6, y, Math.max(0, long - 34), 1)
  }
}

// Rails and sleepers, stitched all the way across.
function blanket({ d }) {
  for (let x = west; x < east; x++) {
    const top = spine(x) - 4
    const long = 122 + Math.round(6 * Math.sin(x / 9))
    const fold = drift(x * 0.045, 5, 29) > 0.6
    d(ink, x, top - 1, 1, long + 3)
    d(fold ? '#5a3158' : '#7a4260', x, top, 1, long)
    d('#c57351', x, top, 1, 2)
    if (x === west || x === east - 1) d(ink, x, top, 1, long)
    for (const v of [9, long - 9]) if (x % 9 < 5) d('#ffc08a', x, top + v, 1, 2)
    if ((x - west) % 24 < 7) d(fold ? '#41234b' : '#5a3158', x, top + 42, 1, 36)
    for (const v of [48, 70]) d('#ffc08a', x, top + v, 1, 2)
    if (x % 7 < 3) d('#ed965b', x, top + long, 1, 9)
  }
}

// Two ropes go over her, each as thick as an arm, and two thin ones from piece to piece.
const ropes = sheet(wide, tall, ({ d }) => {
  for (const [from, way] of [
    [168, -1],
    [480, 1],
  ])
    for (let v = -8; v < 410; v++) {
      const x = Math.round(from + way * 40 * Math.sin(v * 0.0085))
      const y = spine(from) + v
      if (y > at(42) + 8 * drift(x, 1, 24)) break
      d(ink, x - 1, y, 13, 1)
      d((v + x) % 9 < 5 ? '#d4a27c' : '#a5743c', x, y, 11, 1)
      d('#e8c99a', x, y, 2, 1)
    }
  for (const [row, sag] of [
    [27, 34],
    [33, 12],
  ])
    for (let u = 0; u < wide; u += 2) {
      const n = u / wide
      const y = Math.round(at(row) + sag * 4 * n * (1 - n))
      d('#21162a', u, y + 1, 2, 3)
      d('#d4a27c', u, y, 2, 2)
      if (u % 32 === 0) d('#e8c99a', u, y - 1, 4, 6)
    }
})

/** The gap as a piece like the others; she breathes, and while the country stands she sits down. */
export function back(t, { still = false, sits = false } = {}) {
  const lift = still ? 0 : Math.round(5 * Math.sin((t * 2 * Math.PI) / breath))
  const low = (y) => y - lift + (sits ? 14 : 0)
  return {
    flat(ctx, x, y) {
      hide.flat(ctx, x, low(y))
      ropes.flat(ctx, x, y)
    },
    strip(ctx, u, strip, x, y, shown) {
      hide.strip(ctx, u, strip, x, low(y), shown)
      ropes.strip(ctx, u, strip, x, y, shown)
    },
  }
}
