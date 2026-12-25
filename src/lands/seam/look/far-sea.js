import { rolling } from '../../kit/behind/marks.js'
import { woven } from './far.js'

// The sea behind the windows. Light falls into it from a surface nobody can see from there.
const R = Math.round
const S = Math.sin
const period = 1280

/** Water that is bright above and lost below, with broad shafts of light. */
export function light() {
  const tones = ['#2b7288', '#24647c', '#1f566f', '#1b4962', '#173c55', '#133049', '#10263e']
  return woven({
    tones,
    high: 420,
    low: 200,
    every: 78,
    seed: 2,
    then({ d, rnd }) {
      for (let n = 0; n < 9; n++) {
        const x = ((n + rnd() * 0.7) * period) / 9
        const wide = 14 + rnd() * 40
        for (let y = -420; y < 120; y += 2)
          d('#b7e3d014', x + (y + 420) * 0.22, y, wide * (1 + (y + 420) / 900), 2)
      }
    },
  })
}

const greens = { body: '#17465a', shade: '#133a50', rim: '#2f7682' }

/** Weeds as high as towers, and among them the roof of something that was put there for decoration. */
export function kelp({ seed = 0 } = {}) {
  const line = rolling(period, [
    [2, 16],
    [5, 7],
  ])
  return {
    period,
    seed,
    up: 420,
    down: 260,
    over: null,
    under: greens.shade,
    ground: line,
    *paint(b) {
      const { d, rnd } = b
      house(b, 830, line(830) + 26)
      yield
      for (let n = 0; n < 15; n++) {
        const x = ((n + rnd() * 0.8) * period) / 15
        const tall = 130 + rnd() * 270
        const sway = rnd() * 6
        const at = (v) => x + 9 * S(v * 0.016 + sway) * (v / tall + 0.3)
        for (let v = -40; v < tall; v += 2) {
          d(greens.body, at(v) - 2, line(x) - v, 5, 2)
          d(greens.rim, at(v) - 2, line(x) - v, 1, 2)
        }
        // Leaves on both sides in turn, smaller towards the tip.
        for (let v = 16, k = 0; v < tall - 6; v += 15, k++) {
          const way = k % 2 ? 1 : -1
          const long = 12 + 15 * (1 - v / tall)
          for (let u = 0; u < long; u++) {
            const h = Math.max(1, 5 * S((u / long) * Math.PI))
            const y = line(x) - v - u * 0.45 + (u * u) / (long * 2.4)
            d(greens.body, at(v) + way * u, y - h / 2, 1, h)
            if (h > 2) d(greens.rim, at(v) + way * u, y - h / 2, 1, 1)
          }
        }
        yield
      }
      for (let x = 0; x < period; x++) {
        d(greens.body, x, line(x), 1, 260 - line(x))
        d(greens.rim, x, line(x))
      }
    },
  }
}

// It looks like a library. It is a hand high, or a hundred feet: from here one cannot tell.
function house({ d }, x, y) {
  for (let n = 0; n < 34; n++) d(greens.body, x - n * 2.6, y - 120 + n, n * 5.2 + 1)
  for (let n = 0; n < 34; n++) d(greens.rim, x - n * 2.6, y - 120 + n, 3)
  d(greens.shade, x - 80, y - 86, 160, 90)
  for (const u of [-74, -46, -18, 10, 38, 66]) {
    d(greens.body, x + u, y - 84, 10, 90)
    d(greens.rim, x + u, y - 84, 2, 90)
  }
  d(greens.body, x - 92, y - 90, 184, 7)
  d(greens.rim, x - 92, y - 90, 184, 1)
  d('#ffcc87', x - 34, y - 58, 5, 8)
}

const near = { body: '#103349', shade: '#0d293f', rim: '#246476' }

/** Round hills of gravel close to the glass, with short weeds on them. */
export function bed({ seed = 0 } = {}) {
  const line = rolling(
    period,
    [
      [3, 26],
      [7, 10],
      [40, 2],
    ],
    seed,
  )
  return {
    period,
    seed,
    up: 130,
    down: 420,
    over: null,
    under: near.shade,
    ground: line,
    *paint(b) {
      const { d, disk, rnd } = b
      for (let n = 0; n < 34; n++) {
        const x = rnd() * period
        const tall = 18 + rnd() * 58
        for (let v = -6; v < tall; v += 2) {
          const u = R(6 * S(v * 0.05 + n) * (v / tall))
          d(near.body, x + u, line(x) - v, 4 * (1 - v / tall) + 1, 2)
          d(near.rim, x + u, line(x) - v, 1, 2)
        }
      }
      yield
      for (let x = 0; x < period; x++) {
        d(near.body, x, line(x), 1, 420 - line(x))
        d(near.rim, x, line(x))
      }
      yield
      for (let n = 0; n < 240; n++) {
        const x = rnd() * period
        const y = line(x) + 5 + rnd() ** 2 * 130
        const r = 3 + rnd() * 6
        disk(near.shade, x + 1, y + 1, r, r * 0.7)
        disk(near.body, x, y, r - 1, (r - 1) * 0.7)
        d(near.rim, x - r * 0.4, y - r * 0.55, r * 0.9)
      }
    },
  }
}
