import { rolling } from '../../kit/behind/marks.js'

// The near ridge: chalk hills, and on them what earlier towers have left. Nothing on it moves.
const R = Math.round
const period = 1600
const tones = { body: '#6d5c70', shade: '#5f5068', rim: '#d9b083', dark: '#56495f' }

// Where, how large, and which way it lies.
/** @type {[number, string, number][]} */
const ruins = [
  [120, 'arch', 1],
  [390, 'stump', 1],
  [640, 'dial', 1],
  [905, 'arch', 0.7],
  [1130, 'stairs', 1],
  [1420, 'stump', 0.7],
]

const drawn = {
  arch({ d }, x, y, k) {
    const [w, h] = [R(46 * k), R(58 * k)]
    d(tones.dark, x, y - h, w, h + 14)
    d(tones.rim, x, y - h, w, 1)
    d(tones.rim, x, y - h, 1, h)
    for (let i = 0; i < w - 16; i++) {
      const u = (2 * i) / (w - 17) - 1
      const top = R(h * 0.72 + Math.sqrt(1 - u * u) * 9 * k)
      d('#96747a', x + 8 + i, y - top, 1, top + 2)
    }
    d(tones.dark, x + 5, y - h - 5, R(12 * k), 5)
    d(tones.rim, x + 5, y - h - 5, R(12 * k), 1)
  },
  stump({ d }, x, y, k) {
    const w = R(50 * k)
    for (let i = 0; i < w; i++) {
      const h = R((30 + (Math.floor(i / 7) % 3) * 6 + i * 0.35) * k)
      d(tones.dark, x + i, y - h, 1, h + 14)
      d(tones.rim, x + i, y - h)
    }
    d(tones.rim, x, y - R(30 * k), 1, R(30 * k))
    for (const u of [0.24, 0.6]) d('#96747a', x + R(w * u), y - R(20 * k), R(6 * k), R(10 * k))
  },
  dial({ d, disk }, x, y) {
    disk(tones.dark, x, y - 8, 30)
    for (let n = 0; n < 24; n++) {
      const a = (n * Math.PI) / 12
      const long = n % 3 ? 3 : 6
      for (let i = 0; i < long; i++)
        d(tones.rim, x + Math.cos(a) * (28 - i), y - 8 + Math.sin(a) * (28 - i))
    }
  },
  stairs({ d }, x, y) {
    for (let n = 0; n < 8; n++) {
      d(tones.dark, x + n * 9, y - 8 - n * 8, 10, 24 + n * 8)
      d(tones.rim, x + n * 9, y - 8 - n * 8, 9, 1)
      d(tones.rim, x + n * 9, y - 8 - n * 8, 1, 8)
    }
  },
}

export function ridge() {
  const line = rolling(
    period,
    [
      [2, 26],
      [5, 12],
      [11, 4],
    ],
    4,
  )
  return {
    period,
    seed: 5,
    up: 150,
    down: 260,
    over: null,
    under: tones.shade,
    ground: line,
    *paint(b) {
      for (const [x, name, k] of ruins) drawn[name](b, x, R(line(x + 20)) + 6, k)
      yield
      for (let x = 0; x < period; x++) {
        const y = R(line(x))
        b.d(tones.body, x, y, 1, 260 - y)
        b.d(tones.rim, x, y)
        // Beds of dust in the slope as in all the rock here.
        for (let n = 1; n < 7; n++) {
          const v = R(y * 0.6 + n * 26 + 4 * Math.sin(x * 0.02 + n))
          if (v > y + 4 && (x + n * 90) % 210 < 150) b.d(tones.shade, x, v, 1, n % 3 ? 1 : 3)
        }
      }
    },
  }
}
