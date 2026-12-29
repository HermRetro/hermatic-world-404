import { cream, ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { bend } from '../country/fold.js'
import { moving } from './moving.js'
import { follow } from './seat.js'

// Somebody has left a brush and a pot on the platform. A stroke in the air beside it stays there: the evening
// behind Little Wanting is a wall, and it is still wet. What she has painted goes by the windows from then on.
const pot = 68
/** Where her birds go, from the brush on: along the deck and over it. */
const flock = [
  [84, 58],
  [97, 67],
  [70, 74],
  [112, 60],
  [90, 84],
  [126, 72],
  [108, 92],
]
const drying = 2.6

function bird({ d }, x, y, age) {
  const wide = age < 0.25 ? 2 : 5
  for (let n = 0; n < wide; n++) {
    const up = n < 3 ? n : 5 - n
    d(ink, x - n, y - up, 1, 2)
    d(ink, x + n, y - up, 1, 2)
  }
  // Too much paint: it runs a little way down the sky.
  if (wide === 5) d(ink, x + 1, y + 1, 1, Math.round(6 * Math.min(1, age / drying)))
}

const strokes = (land) => ({
  ...moving({
    id: 'wet-sky',
    land,
    of: 'h',
    col: 8,
    row: 17,
    span: 384,
    draw(b, x, y, it, w) {
      const { land } = it
      const [count, fresh] = [land.kept.birds, w.time - (land.state.stroke ?? -99)]
      for (let n = 0; n < count; n++)
        bird(b, x + flock[n][0], y - flock[n][1], n === count - 1 ? fresh : drying)
    },
  }),
  layer: -2,
})

const brushpot = {
  always: true,
  layer: -1,
  reach: 9,
  touchedBy: {ink: true},
  step: follow,
  prompt: (it) => (it.away || it.land.kept.birds >= flock.length ? null : 'Paint'),
  use(it, w, h) {
    const { land } = it
    land.kept.birds++
    land.state.stroke = w.time
    const [u, v] = flock[land.kept.birds - 1]
    h.dir = 1
    w.noise('drip', it.x, it.y)
    w.puff({ x: it.x - pot + u, y: it.on.y - v, vy: 14, spread: 6, count: 2, life: 0.5 })
    w.save()
    return 'operate'
  },
  paint(it, b, w) {
    if (it.away) return
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const busy = w.time - (it.land.state.stroke ?? -99) < 0.45
    bend(b.ctx, it.land, () => tin(b, x, y, busy), { left: x - 9, right: x + 9, art: null, y: y - 40 })
  },
}

function tin({ d, line }, x, y, busy) {
  if (!busy) {
    line(ink, x + 1, y - 9, x + 6, y - 25, 3)
    line('#d4a27c', x + 2, y - 9, x + 7, y - 24, 1)
    d(ink, x + 4, y - 31, 6, 7)
    d('#5a3158', x + 5, y - 30, 4, 5)
    d('#c57351', x + 5, y - 26, 4, 1)
  }
  d(ink, x - 7, y - 11, 14, 11)
  d('#8993ae', x - 6, y - 10, 12, 9)
  d('#4d5a86', x + 2, y - 10, 4, 9)
  d('#5a3158', x - 5, y - 10, 10, 2)
  d('#5a3158', x - 4, y - 8, 2, 5)
  d(cream, x - 6, y - 10, 1, 8)
}

export const wet = (land) => [
  strokes(land),
  at(308, 16, { id: 'brush', kind: brushpot, rides: 'halt-deck', along: pot, free: true, w: 16, h: 24 }),
]
