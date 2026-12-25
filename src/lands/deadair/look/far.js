import { drift, speck } from '../../kit/paint/raster.js'

// What each programme has behind it. All of it stays darker than the cut of the snow: it is air, and one
// sees it as a shade in the noise that drifts. When she stands it is the whole picture, so all of it is drawn
// large, and no two places in the land look at the same part.
const S = Math.sin
const period = 1280
const high = 640

const strip = (paint, more = {}) => ({
  period,
  up: high,
  down: 0,
  endless: true,
  over: null,
  under: null,
  ground: () => 0,
  paint,
  ...more,
})

/** Fills a strip four pixels at a time with one of a few tones; `level(x, y)` runs from 0 to 1. */
function* shaded({ d }, inks, level, grain = 4) {
  for (let y = -high; y < 0; y += grain) {
    let from = 0
    let last = null
    for (let x = 0; x <= period; x += grain) {
      const n = Math.max(0, Math.min(inks.length - 1, Math.floor(level(x, y) * inks.length)))
      const ink = x < period ? inks[n] : null
      if (ink === last) continue
      if (last) d(last, from, y, x - from, grain)
      from = x
      last = ink
    }
    if (y % 64 === 0) yield
  }
}

// Soft noise that ends where it began.
const loop = (x, y, wide, tall, salt) => {
  const u = x / period
  const a = drift(x / wide, y / tall, salt)
  const b = drift((x - period) / wide, y / tall, salt)
  return a * (1 - u) + b * u
}

// Where the sun stands on the map, for whoever wakes it.
/** @type {[number, number]} */
export const sun = [200, -200]

/** The map of the Weather: banks of pressure, a sun as large as a house, and rain that has been drawn. */
export const weather = strip(function* (b) {
  const { d, disk } = b
  // Between the banks run the lines of equal pressure, as on the map he points at.
  yield* shaded(b, ['#070914', '#0e1223', '#171e36', '#212c4b', '#3f4c76'], (x, y) => {
    const n = loop(x, y, 300, 150, 61)
    if (Math.abs(n * 11 - Math.round(n * 11)) < 0.09) return 1
    return Math.min(0.79, 0.8 * (n * 0.75 + loop(x, y, 90, 60, 62) * 0.25) + 0.05 * S(n * 40))
  })
  const [x, y] = sun
  for (let n = 0; n < 16; n++) {
    const a = (n * Math.PI) / 8
    const from = n % 2 ? 118 : 126
    const to = n % 2 ? 150 : 186
    for (let r = from; r < to; r += 3)
      d(
        '#46537e',
        x + Math.cos(a) * r - 4,
        y + S(a) * r - 4,
        8 - ((r - from) >> 4),
        8 - ((r - from) >> 4),
      )
  }
  disk('#455382', x, y, 104)
  disk('#46537e', x, y, 96)
  disk('#455382', x - 14, y - 12, 74)
  yield
  for (const [cx, cy, size] of [
    [980, -430, 1],
    [560, -470, 0.8],
    [800, -110, 1.2],
  ]) {
    for (const [u, v, r] of [
      [-46, 0, 26],
      [-14, -20, 36],
      [28, -8, 32],
      [58, 6, 20],
    ])
      disk('#37446f', cx + u * size, cy + v * size, r * size)
    d('#37446f', cx - 66 * size, cy, 136 * size, 24 * size)
    for (let n = 0; n < 9; n++)
      for (let j = 0; j < 3; j++)
        d('#46537e', cx + (n * 14 - 60 - j * 4) * size, cy + (34 + j * 15) * size, 3, 8)
    yield
  }
})

// Who is at home over there, `(d, x, y)` from the middle of the sill.
const shade = '#241a30'
const at = [
  // Somebody who looks out.
  (d, x, y) => {
    d(shade, x - 6, y - 36, 12, 12)
    d(shade, x - 11, y - 23, 22, 23)
  },
  // A cat.
  (d, x, y) => {
    d(shade, x - 8, y - 12, 14, 12)
    d(shade, x + 1, y - 20, 9, 10)
    d(shade, x + 1, y - 23, 2, 3)
    d(shade, x + 8, y - 23, 2, 3)
    d(shade, x - 11, y - 22, 3, 20)
  },
  // A plant that has grown for years.
  (d, x, y) => {
    d(shade, x - 6, y - 12, 12, 12)
    for (let n = 0; n < 7; n++)
      d(shade, x - 12 + n * 4, y - 20 - ((n * 7) % 5) * 5, 3, 12 + ((n * 7) % 5) * 5)
  },
  // A lamp on a table, and nobody.
  (d, x, y) => {
    d(shade, x - 13, y - 10, 26, 3)
    d(shade, x - 1, y - 26, 2, 16)
    d(shade, x - 7, y - 34, 14, 9)
  },
]

/** The street outside the house of the Serial: one lit window above the other, and washing. */
export const street = strip(function* (b) {
  const { d } = b
  yield* shaded(b, ['#0a0a14', '#121120', '#1c182d'], (x, y) => loop(x, y, 200, 220, 63))
  for (let n = 0; n < 5; n++) {
    const x = n * 256 + 20
    const wide = 200
    d('#1f192f', x, -high, wide, high)
    d('#312743', x, -high, 3, high)
    d('#312743', x + wide - 3, -high, 3, high)
    for (let y = -high; y < 0; y += 8) d('#282039', x + 6 + ((y >> 3) & 1) * 9, y, wide - 20, 1)
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 3; i++) {
        const [u, v] = [x + 22 + i * 58, -high + 24 + j * 128]
        const lamp = speck(n * 3 + i, j, 64)
        d('#443656', u - 4, v - 4, 48, 72)
        d(lamp < 0.4 ? '#664a57' : '#0b0a13', u, v, 40, 64)
        d('#443656', u + 18, v, 4, 64)
        d('#443656', u, v + 26, 40, 4)
        if (lamp < 0.4) {
          d('#5a4555', u, v, 7, 64)
          d('#5a4555', u + 33, v, 7, 64)
          at[Math.floor(lamp * 10)](d, u + 20, v + 64)
        }
        d('#5b4767', u - 7, v + 68, 54, 5)
      }
    yield
  }
})

const deep = 260
/** The moor of Nature: ridges in the mist at dawn, grass taller than any of them, and all of it again in water. */
export const moors = strip(
  function* (b) {
    const { d, disk } = b
    d('#0d1521', 0, -high, period, high)
    // The sun is up, but not yet out of the mist.
    for (const [r, ink] of [
      [112, '#1a2b37'],
      [90, '#2a414d'],
      [68, '#3e5c67'],
    ])
      disk(ink, 330, -330, r)
    // Every ridge is light where it stands out of the mist and dark below.
    /** @type {[number, string][]} */
    const depths = [
      [0, '#3e5c67'],
      [10, '#334d58'],
      [24, '#21353f'],
      [40, '#131f28'],
      [58, '#0a1218'],
    ]
    for (let n = 0; n < 5; n++) {
      const top = -360 + n * 76
      for (let x = 0; x < period; x += 4) {
        const a = (x / period) * Math.PI * 2
        const y = top + 26 * S(a * (2 + n) + n * 2) + 12 * S(a * (5 + n) + n) + 5 * S(a * 17 + n * 4)
        for (const [from, ink] of depths) d(ink, x, y + from, 4, Math.max(0, -y - from))
      }
      yield
    }
    d('#0b141b', 0, 0, period, deep)
    for (let n = 0; n < 64; n++) {
      const x = speck(n, 1, 65) * period
      const tall = 40 + speck(n, 2, 65) * 150
      const lean = speck(n, 3, 65) - 0.4
      const bent = (j) => x + lean * (j * j) * 0.006
      for (let j = 0; j < tall; j += 3) {
        d('#405c61', bent(j), -j, 4, 3)
        if (j % 9 < 5) d('#2d4650', bent(j) + 2 * S(j * 0.2), j * 0.8, 4, 3)
      }
      if (n % 3) continue
      d('#405c61', bent(tall) - 2, -tall - 14, 8, 16)
      d('#2d4650', bent(tall) - 2, tall * 0.8, 8, 12)
    }
    yield
    // Long quiet lines on the water, further apart the nearer they are.
    for (let n = 0; n < 60; n++) {
      const y = 4 + (n * n * deep) / 3700
      d(n % 4 ? '#2d4650' : '#3e5c67', speck(n, 4, 65) * period, y, 40 + speck(n, 5, 65) * 150, 4)
    }
  },
  { down: deep, endless: false, over: '#0d1521', under: '#0b141b' },
)

// What a lamp of the Quiz throws on the curtain. Nobody has an answer to it.
const mask = ['.####.', '##..##', '....##', '...##.', '..##..', '......', '..##..']
const question = (x, y) => mask[Math.floor(y / 20)]?.[Math.floor(x / 20)] === '#'

/** The curtain of the Quiz, from the roof to the floor, and four lamps that look for somebody on it. */
export const curtain = strip(function* (b) {
  const inks = ['#050714', '#0a0e28', '#121a44', '#1d2964', '#2a3a86', '#3a4f9c']
  // Middle and size of each circle of light, and where its lamp hangs.
  const lamps = [
    [400, -112, 104, 250],
    [640, -270, 80, 560],
    [900, -300, 88, 1000],
    [590, -520, 64, 700],
  ]
  yield* shaded(b, inks, (x, y) => {
    const a = (x / period) * Math.PI * 2
    const fold = 0.5 + 0.5 * S(a * 26 + 1.1 * S(a * 9) + y * 0.002)
    let light = fold * 0.5
    for (const [n, [u, v, r, from]] of lamps.entries()) {
      if (Math.hypot(x - u, y - v) < r)
        light = !n && question(x - u + 60, y - v + 70) ? 0.05 : 0.72 + fold * 0.27
      else if (y < v) {
        // The way of the light, from the lamp to the circle.
        const far = (y + high) / (v + high)
        if (Math.abs(x - from - (u - from) * far) < 8 + (r - 8) * far) light += 0.17
      }
    }
    return light
  })
})

/** The fifth channel: a clear night. The sky is quite black, so there is no snow in it, only stars. */
export const night = strip(function* (b) {
  const { d } = b
  d('#000000', 0, -high, period, high)
  yield
  // A band of small ones lies across it.
  for (let n = 0; n < 900; n++) {
    const x = speck(n, 1, 67) * period
    const off = speck(n, 2, 67) + speck(n, 3, 67) - 1
    const y = -330 + 110 * S((x / period) * Math.PI * 2) + off * 120
    d(n % 3 ? '#26304f' : '#46537e', x, y, 2, 2)
  }
  yield
  for (let n = 0; n < 403; n++) {
    const [x, y] = [speck(n, 1, 66) * period, -speck(n, 2, 66) * high]
    d('#46537e', x, y, 2, 2)
    if (n % 9) continue
    const long = n % 27 ? 2 : 4
    d('#46537e', x - long, y, long * 2 + 2, 2)
    d('#46537e', x, y - long, 2, long * 2 + 2)
  }
})
