import { woven } from './far.js'

// The library behind the glass, as large as a town. What stands on its desk is as high as houses.
const R = Math.round
const period = 1280

/** Lamplight that nobody has put out, brightest where the desk begins. */
export function dusk() {
  return woven({
    tones: ['#2c2140', '#382845', '#483249', '#5b3e4d', '#734d50', '#8f6153', '#ab7a58'],
    high: 420,
    low: 90,
    every: 62,
    seed: 3,
    then({ disk }) {
      // One round lamp, far down the hall.
      for (const [r, a] of [
        [150, '14'],
        [104, '1a'],
        [66, '22'],
        [36, '33'],
      ])
        disk('#ffcc87' + a, 420, -190, r)
      disk('#d6a066', 420, -190, 15)
      disk('#fff3bb', 420, -190, 11)
    },
  })
}

const case_ = { body: '#4a3246', shade: '#36253c', rim: '#7d5750', gap: '#291c34' }
const bound = ['#6b4048', '#5a3f55', '#74524c', '#4d4458', '#7d5a4c', '#594048']

/** Bookcases like cliffs with streets between them. */
export function colossal({ seed = 0 } = {}) {
  const row = 62
  return {
    period,
    seed,
    up: 420,
    down: 200,
    over: null,
    under: case_.shade,
    ground: () => 0,
    *paint({ d, rnd }) {
      const cliffs = [
        [30, 250, 400],
        [345, 150, 262],
        [560, 270, 372],
        [905, 190, 420],
        [1140, 110, 236],
      ]
      for (const [x, wide, tall] of cliffs) {
        d(case_.gap, x - 3, -tall - 3, wide + 6, tall + 203)
        d(case_.body, x, -tall, wide, tall + 200)
        for (let y = -tall + 14; y < 196; y += row) {
          d(case_.gap, x + 10, y, wide - 20, row - 9)
          for (let u = x + 12; u < x + wide - 22;) {
            const w = 6 + R(rnd() * 11)
            const h = row - 14 - R(rnd() * 20)
            if (rnd() > 0.1) {
              const tone = bound[Math.floor(rnd() * bound.length)]
              d(tone, u, y + row - 9 - h, w - 1, h)
              d(case_.rim, u, y + row - 9 - h, 1, h)
              if (w > 9) d(case_.rim, u + 2, y + row - 22, w - 5, 2)
            }
            u += w
          }
          d(case_.rim, x + 8, y + row - 9, wide - 16, 1)
        }
        d(case_.rim, x, -tall, 2, tall + 200)
        d(case_.rim, x, -tall, wide, 2)
        d(case_.shade, x + wide - 6, -tall, 6, tall + 200)
        yield
      }
    },
  }
}

const near = { body: '#38263d', shade: '#2a1d34', rim: '#9c6b55', lit: '#d6a066' }

/** The desk, a plain of oak, and what lies about on it. */
export function giants({ seed = 0 } = {}) {
  return {
    period,
    seed,
    up: 250,
    down: 420,
    over: null,
    under: near.shade,
    ground: () => 0,
    *paint(b) {
      const { d } = b
      pile(b, 90, [120, 104, 132, 96], 30)
      cup(b, 330)
      yield
      ink(b, 560)
      spectacles(b, 730)
      yield
      pile(b, 960, [150, 128], 36)
      candle(b, 1150)
      yield
      d(near.body, 0, 0, period, 420)
      d(near.rim, 0, 0, period, 2)
      d(near.shade, 0, 24, period, 396)
      d(near.rim, 0, 24, period, 1)
      for (let x = 0; x < period; x += 160) d(near.shade, x, 3, 2, 21)
      for (let n = 0; n < 40; n++) {
        const x = b.rnd() * period
        d(near.body, x, 40 + b.rnd() * 200, 40 + b.rnd() * 90, 1)
      }
    },
  }
}

function pile({ d }, x, widths, high) {
  for (const [n, wide] of widths.entries()) {
    const y = -(n + 1) * high
    const u = x - wide / 2 + (n % 2 ? 9 : -5)
    d(near.shade, u - 1, y, wide + 2, high)
    d(near.body, u, y + 1, wide, high - 2)
    d('#8a6458', u + 6, y + 6, wide - 6, high - 12)
    for (let v = y + 9; v < y + high - 7; v += 4) d('#6a4a50', u + 6, v, wide - 6, 1)
    d(near.body, u, y + 1, 7, high - 2)
    d(near.rim, u, y, wide, 2)
  }
}

function cup({ d, line, disk }, x) {
  for (const [u, top, tone] of /** @type {[number, number, string][]} */ ([
    [-20, -186, '#8f6153'],
    [-3, -214, '#6b4048'],
    [14, -172, '#74524c'],
  ])) {
    line(near.shade, x + u, -70, x + u * 1.6, top, 11)
    line(tone, x + u, -70, x + u * 1.6, top, 9)
    line(near.rim, x + u - 3, -70, x + u * 1.6 - 3, top, 1)
    d('#d6a066', x + u * 1.6 - 4, top - 7, 8, 8)
    d(near.shade, x + u * 1.6 - 1, top - 11, 3, 5)
  }
  d(near.shade, x - 37, -92, 74, 93)
  d(near.body, x - 36, -91, 70, 92)
  disk(near.shade, x, -91, 36, 7)
  d(near.rim, x - 36, -91, 2, 91)
  d(near.rim, x - 30, -60, 58, 2)
}

function ink({ d, disk }, x) {
  d(near.shade, x - 47, -62, 94, 63)
  d(near.body, x - 46, -61, 90, 62)
  disk(near.body, x, -62, 46, 12)
  d(near.shade, x - 17, -92, 34, 24)
  d(near.body, x - 16, -91, 30, 24)
  d(near.rim, x - 21, -96, 42, 6)
  d(near.lit, x - 21, -96, 42, 1)
  d(near.rim, x - 46, -58, 2, 58)
  d('#8a6458', x - 26, -46, 52, 26)
}

function spectacles({ d, disk }, x) {
  for (const u of [-34, 34]) {
    disk(near.rim, x + u, -27, 29, 28)
    disk('#5b3e4d', x + u, -27, 25, 24)
    d('#8f6153', x + u - 12, -40, 9, 3)
  }
  d(near.rim, x - 7, -31, 14, 3)
  d(near.rim, x + 62, -33, 58, 3)
}

function candle({ d, disk }, x) {
  disk(near.shade, x, -6, 38, 9)
  disk(near.rim, x, -9, 37, 7)
  disk(near.body, x, -8, 35, 6)
  d(near.shade, x - 13, -120, 27, 112)
  d('#8a6458', x - 12, -119, 24, 111)
  d(near.lit, x - 12, -119, 4, 104)
  d(near.shade, x, -127, 2, 9)
}
