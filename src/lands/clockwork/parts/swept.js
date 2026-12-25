import { still } from '../../kit/paint/decor.js'
import { numeral } from '../look/numerals.js'

// The floor under the great pendulum. Somebody has laid a rug there, forty squares long, and the wind of the bob
// has worn it thin in the shape of a swing. Into the edge of the floor a scale is let in, and a light on it says
// how far the bob is out.
const R = Math.round
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = ['#3a2030', '#6d3a40', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb'] // prettier-ignore
const [long, tall] = [616, 12]

const rug = still(long + 16, tall, ({ d, rnd }) => {
  for (let x = 0; x < long; x++) {
    const part = Math.abs(x / long - 0.5) * 2
    // It is worn where the bob is lowest, and there one sees the threads.
    const worn = rnd() < 1.1 - part * 1.9
    const u = x % 44
    const [edge, ground, figure] = worn ? ['#b98a6a', '#8a5a52', '#a5746a'] : ['#e0a35a', '#7a2f3f', '#2f6d63'] // prettier-ignore
    d(ink, 8 + x, 1, 1, tall - 1)
    d(edge, 8 + x, 1, 1, 2)
    d(ground, 8 + x, 3, 1, 6)
    d(edge, 8 + x, 9, 1, 1)
    const gap = Math.abs(u - 22)
    if (gap < 12) d(figure, 8 + x, 5 - (gap < 6 ? 1 : 0), 1, gap < 6 ? 4 : 2)
    if (gap < 3) d(worn ? '#b98a6a' : '#ffcc87', 8 + x, 5, 1, 2)
    if (u === 0) d(edge, 8 + x, 3, 1, 6)
  }
  for (const [x, way] of [
    [7, -1],
    [long + 8, 1],
  ])
    // prettier-ignore
    for (let v = 2; v < tall; v += 2) d('#e0a35a', way < 0 ? x - 5 : x, v, 6, 1)
})

const [half, plate] = [282, 21]
const scale = still(2 * half + 12, plate, ({ d }) => {
  const m = half + 6
  d(ink, 0, 0, 2 * m, plate)
  d(dark, 1, 1, 2 * m - 2, plate - 2)
  d(face, 1, 1, 2 * m - 2, plate - 6)
  d(rim, 1, 1, 2 * m - 2, 1)
  for (let n = -44; n <= 44; n++) {
    const high = n % 11 ? (n % 11 === 5 || n % 11 === -5 ? 6 : 4) : 8
    d(n % 11 ? deep : ink, m + n * 6 - 1, 2, n % 11 ? 1 : 2, high)
  }
  for (const [n, word] of ['IIII', 'III', 'II', 'I', '', 'I', 'II', 'III', 'IIII'].entries())
    if (word) numeral(d, word, m + (n - 4) * 66, 12, cream)
  for (const u of [5, 2 * m - 8]) {
    d(ink, u, 13, 4, 4)
    d(cream, u, 13, 2, 1)
  }
})

const kind = {
  layer: -2,
  start(it) {
    it.bob = null
  },
  step(it) {
    it.bob ??= it.land.things.find((one) => one.name === 'bob') ?? null
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    rug(b.ctx, x, y + tall - 2)
    scale(b.ctx, x, y + 16 + plate)
    if (!it.bob) return
    // The light runs under the bob, and the marks it has just passed are still a little warm.
    const out = Math.max(-264, Math.min(264, R(it.bob.x - x)))
    const u = x + out
    b.d(ink, u - 5, y + 12, 11, 10)
    b.d(light, u - 4, y + 13, 9, 7)
    for (let v = 0; v < 5; v++) b.d(cream, u - 4 + v, y + 14 + v, 9 - 2 * v, 1)
  },
}

/** `x` is under the nail of the pendulum, its square stands on the floor. */
export const sweptFloor = (more) => ({ kind, w: long, h: 16, free: true, ...more })
