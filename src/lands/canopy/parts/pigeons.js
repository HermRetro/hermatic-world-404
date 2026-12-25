import { ink } from '../../../art/brush.js'
import { plot } from '../../kit/parts/loads/pictures.js'

// How the Pair look: at rest on their hat stand, flying with the cloth between them, and with something in it.
const R = Math.round
/** Seconds they need to tuck something in. */
export const wrapping = 0.7
export const ease = (u) => u * u * (3 - 2 * u)

const grey = {
  K: ink,
  G: '#8a86a6',
  L: '#b9b2c9',
  W: '#fff5d9',
  P: '#c98a9a',
  D: '#4d4a68',
  O: '#efa855',
  N: '#5fb7a6',
  R: '#e0483f',
}
const sits = [
  '.....KKKK...',
  '....KGGGGK..',
  '....KGKGGKO.',
  '....KNWGGK..',
  '...KGNWPPK..',
  '..KGGLPPPPK.',
  '.KGLLLGPPPK.',
  'KDGLLLGPPK..',
  'KDDGGGGPK...',
  '.KKDDGKKK...',
  '....R..R....',
]
const up = [
  '.....KK.......',
  '....KLWK......',
  '...KLLWK......',
  '...KGLWK.KKK..',
  '..KKGGGKKGGGK.',
  '.KDGGGGGNWGKGO',
  'KDDGGGPPNWGGK.',
  '.KKKPPPPPPPK..',
  '....KKKKKKK...',
]
const down = [
  '.........KKK..',
  '..KKKKKKKGGGK.',
  '.KDGGGGGNWGKGO',
  'KDDGGGPPNWGGK.',
  '.KKGGLPPPPPK..',
  '...KGLWKKKK...',
  '...KGLWK......',
  '....KLWK......',
  '.....KK.......',
]

function bird(b, x, y, dir, wing) {
  const rows = wing ? up : down
  plot(b, rows, grey, R(x) - 7, R(y) - 5, dir < 0)
}

/** Where the two of them are, and how far the cloth is down. */
export function shown(it, b, w) {
  const { mode, spent, goal } = it
  const beat = w.reduced ? 1 : Math.floor(spent * 9) % 2
  const [x, y] = [it.lastX, it.lastY]
  const high = goal === w.hero ? 30 : 16
  const over = [x, y - high - 26]
  if (mode === 'come' || mode === 'leave') {
    const u = mode === 'come' ? 1 - ease(Math.min(1, spent / 1.3)) : ease(Math.min(1, spent / 1.4))
    const away = [over[0] + (it.fromX - x) * u, over[1] - 210 * u]
    for (const s of [-1, 1])
      bird(
        b,
        away[0] + s * 17,
        away[1] + s * 3 + (beat ? 1 : 0),
        it.fromX > x === (mode === 'leave') ? 1 : -1,
        (beat + s) % 2 !== 0,
      )
    if (u < 0.96) folded(b, R(away[0]), R(away[1]) + 8)
    return
  }
  const u = mode === 'wrap' ? ease(Math.min(1, spent / wrapping)) : 1
  sack(b, R(x), R(y), high, u, it.tilt)
  for (const s of [-1, 1])
    bird(
      b,
      over[0] + s * (15 + 6 * (1 - u)),
      over[1] + (beat ? 1 : 0) + s * it.tilt * 0.6,
      -s,
      (beat + s) % 2 !== 0,
    )
}

const check = (u, v) => (((u >> 2) + (v >> 2)) % 2 ? '#e0483f' : '#fff3bb')
// Between them on the way it hangs like washing.
function folded(b, x, y) {
  for (let u = -14; u < 14; u += 4) {
    const v = R(5 * (1 - (u / 14) ** 2))
    b.d(ink, x + u, y + v - 1, 4, 7)
    b.d(check(u + 16, 0), x + u, y + v, 4, 3)
    b.d(check(u + 16, 4), x + u, y + v + 3, 4, 2)
  }
}

// Round her it reaches to her shoulders, her boots stick out below. Strings go up to the two.
function sack(b, x, y, high, u, tilt) {
  const wide = high > 20 ? 17 : 12
  const top = y - R(high * 0.62)
  for (const s of [-1, 1])
    b.line(
      '#fff3bb',
      x + s * wide,
      top + 1,
      x + s * (15 + 6 * (1 - u)),
      y - high - 20 + R(s * tilt * 0.6),
    )
  const deep = R((high * 0.62 + 4) * u)
  for (let v = 0; v < deep; v++) {
    const part = v / Math.max(1, high * 0.62 + 4)
    const half = R(wide * Math.sqrt(Math.max(0, 1 - part ** 3)))
    b.d(ink, x - half - 1, top + v, half * 2 + 2, 1)
    for (let i = -half; i < half;) {
      const next = Math.min(half, (Math.floor((i + 32) / 4) + 1) * 4 - 32)
      b.d(check(i + 32, v), x + i, top + v, next - i, 1)
      i = next
    }
  }
  b.d(ink, x - 6, top + deep, 12, 1)
}

export function blanket(b, { x, y }) {
  b.disk(ink, x, y - 2, 11, 5)
  b.disk('#6fa05c', x, y - 2, 10, 4)
  b.d('#b9c46a', x - 8, y - 3, 16, 1)
  b.d('#ffe59a', x - 6, y - 5, 8, 1)
}

/** Their hat stand, with both of them on it when they are at home. */
export function stand(it, b, home) {
  const [x, y] = [R(it.homeX), R(it.homeY)]
  b.d(ink, x - 2, y - 46, 5, 46)
  b.d('#9f514b', x - 1, y - 45, 3, 45)
  b.d('#d48a59', x - 1, y - 45, 1, 45)
  b.d(ink, x - 9, y - 3, 19, 4)
  b.d('#9f514b', x - 8, y - 2, 17, 2)
  b.d(ink, x - 19, y - 42, 39, 4)
  b.d('#d48a59', x - 18, y - 41, 37, 2)
  if (!home) return
  plot(b, sits, grey, x - 17, y - 53)
  plot(b, sits, grey, x + 5, y - 53, true)
}
