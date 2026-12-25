import { drift, speck } from '../../kit/paint/raster.js'

// What each programme has behind it. All of it stays darker than the cut of the snow: it is air, and one
// sees it as a shade in the noise that drifts.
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

/** The map of the Weather: banks of pressure, a sun as large as a house, and rain that has been drawn. */
export const weather = strip(function* (b) {
  const { d, disk } = b
  yield* shaded(b, ['#070914', '#0e1223', '#171e36', '#212c4b'], (x, y) => {
    const n = loop(x, y, 300, 150, 61) * 0.75 + loop(x, y, 90, 60, 62) * 0.25
    return n + 0.08 * S(n * 40)
  })
  const [x, y] = [420, -400]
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
    [90, -150, 0.8],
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
          d('#5a4555', u, v, 10, 64)
          d('#5a4555', u + 30, v, 10, 64)
        }
        d('#5b4767', u - 7, v + 68, 54, 5)
      }
    yield
  }
})

/** The moor of Nature: one ridge behind the other, and grass taller than any ridge. */
export const moors = strip(
  function* (b) {
    const { d } = b
    const inks = ['#121d27', '#192936', '#223643', '#2c4752', '#1f343e', '#14232b']
    d('#0d1521', 0, -high, period, high)
    for (const [n, ink] of inks.entries()) {
      const top = -430 + n * 62
      for (let x = 0; x < period; x += 4) {
        const a = (x / period) * Math.PI * 2
        const y = top + 26 * S(a * (2 + n) + n * 2) + 12 * S(a * (5 + n) + n) + 5 * S(a * 17 + n * 4)
        d(ink, x, y, 4, -y)
        d(n < 4 ? '#3e5c67' : '#314d57', x, y, 4, 2)
      }
      yield
    }
    for (let n = 0; n < 130; n++) {
      const x = speck(n, 1, 65) * period
      const tall = 40 + speck(n, 2, 65) * 150
      const lean = speck(n, 3, 65) - 0.4
      for (let j = 0; j < tall; j += 3) d('#375661', x + lean * (j * j) * 0.006, -j, 2, 3)
      if (n % 3 === 0) d('#405c61', x + lean * tall * tall * 0.006 - 1, -tall - 10, 4, 12)
    }
  },
  { endless: false, over: '#0d1521', under: '#0c151b' },
)

/** The curtain of the Quiz, from the roof to the floor, with the light of two lamps on it. */
export const curtain = strip(function* (b) {
  const { d } = b
  const inks = ['#050714', '#0a0e28', '#121a44', '#1d2964', '#2a3a86']
  yield* shaded(b, inks, (x, y) => {
    const a = (x / period) * Math.PI * 2
    const fold = 0.5 + 0.5 * S(a * 26 + 1.1 * S(a * 9) + y * 0.002)
    const pool = Math.max(0, 1 - Math.hypot(((x + 160) % 640) - 320, (y + 330) * 0.8) / 230)
    return fold * 0.62 + pool * 0.42
  })
  for (let x = 0; x < period; x += 80) {
    for (let u = 0; u < 80; u += 2) {
      const drop = 26 * S((u / 80) * Math.PI)
      d('#2d3e8f', x + u, -high + 40 + drop, 2, 6)
      d('#68495a', x + u, -high + 46 + drop, 2, 3)
    }
    yield
  }
})

/** The fifth channel: a clear night. */
export const night = strip(function* (b) {
  const { d } = b
  d('#070a1a', 0, -high, period, high)
  yield
  for (let n = 0; n < 403; n++) {
    const [x, y] = [speck(n, 1, 66) * period, -speck(n, 2, 66) * high]
    const size = n % 9 ? 1 : 2
    d(n % 7 ? '#2e3a61' : '#46537e', x, y, size, size)
  }
})
