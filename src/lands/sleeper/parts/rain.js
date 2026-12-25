import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'

// It rains on every window of the train and nowhere between two carriages: along the edge of each roof runs a
// pipe full of small holes. Whoever turns it off, in the Works, writes `land.kept.dry`.
const size = 16
/** First and last column of every pipe. Upper Lane has none, the washing gets wet by itself. */
const pipes = [
  [12, 36],
  [44, 76],
  [84, 116],
  [124, 156],
  [204, 236],
  [244, 276],
  [304, 316],
  [324, 356],
  [363, 370],
]
const [from, to] = [21, 34]
const step = 9

export const rains = (land) => !land.kept.dry

/** Behind the walls: one sees it only through the panes. */
export function drops({ d, ctx }, land, left, right, t) {
  if (!rains(land)) return
  const before = ctx.globalAlpha
  ctx.globalAlpha = before * 0.55
  const top = land.top + from * size
  const deep = (to - from) * size
  for (const [a, b] of pipes) {
    const first = Math.max(land.left + a * size, Math.floor(left / step) * step)
    const last = Math.min(land.left + (b + 1) * size, right)
    for (let x = first; x < last; x += step) {
      const n = Math.floor(x / step)
      const fast = 230 + 90 * speck(n, 1, 61)
      for (let k = 0; k < 3; k++) {
        const v = (t * fast + deep * (speck(n, 2, 61) + k / 3)) % deep
        d(n % 3 ? '#8fb0d8' : '#c9dcf0', x + 7 * speck(n, k, 62), top + v, 1, n % 3 ? 7 : 11)
      }
    }
  }
  ctx.globalAlpha = before
}

const kind = {
  always: true,
  layer: -4,
  start(it, w) {
    // Where the roof lies below every square of a pipe; none over a hatch.
    it.runs = []
    for (const [a, b] of pipes)
      for (let col = a; col <= b; col++) {
        const x = it.land.left + col * size
        const row = [17, 18, 19, 20, 21, 22].find((n) => {
          const y = it.land.top + n * size
          return w.plane.filled(x + 8, y + 4, y + 8)
        })
        const last = it.runs.at(-1)
        if (row === undefined) continue
        const y = it.land.top + row * size
        if (last && last.y === y && last.right === x) last.right += size
        else it.runs.push({ y, left: x, right: x + size })
      }
    // Round the corners of a roof it does not go.
    it.runs = it.runs.filter(({ left, right }) => right - left > 3 * size)
  },
  step(it, w) {
    if (!rains(it.land) || w.time < it.nextDrop) return
    it.nextDrop = w.time + 2.3
    const { x, y } = w.hero
    const pipe = it.runs.find((run) => x >= run.left && x < run.right)
    if (pipe) w.noise('rain', x, pipe.y, { pitch: 0.57, volume: y <= pipe.y ? 0.37 : 0.22 })
  },
  paint(it, { d, ctx }, w, t) {
    const middle = -ctx.getTransform().e + ctx.canvas.width / 2
    const far = ctx.canvas.width / 2 + 20
    for (const { y, left, right } of it.runs) {
      if (right < middle - far || left > middle + far) continue
      for (let x = left + 6; x < right; x += 48) d(ink, x, y - 5, 3, 5)
      d(ink, left - 2, y - 9, right - left + 4, 6)
      d('#4d5a86', left - 1, y - 8, right - left + 2, 4)
      d('#a9b4c4', left - 1, y - 8, right - left + 2, 1)
      for (const x of [left - 2, right - 1]) d('#c57351', x, y - 10, 3, 8)
      if (!rains(it.land)) continue
      // Every fourth hole spits.
      for (let x = left + 12; x < right - 4; x += 12) {
        const k = (t * 1.6 + speck(x, 3, 63)) % 1
        d('#c9dcf0', x, y - 9 - Math.round(4 * Math.sin(k * 3.14)), 1, 2)
      }
    }
  },
}

export const rain = (land) => ({
  kind,
  id: 'pipes',
  era: 'now',
  x: land[0] + 3200,
  y: land[1] + 20 * size,
  free: true,
  w: 6400,
  h: 40,
})
