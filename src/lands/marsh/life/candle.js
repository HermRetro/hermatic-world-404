import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { edgeOf, middleOf } from '../parts/spot.js'

// Every evening at eight a boat one candle wide goes out from the slip, down the lake past the pier. It sinks when
// it is finished. Next morning wreck and candle lie side by side somewhere on the shore, never twice in a row in
// the same place.
const R = Math.round
const [goes, sinks] = [20, 23]
/** Where it lies in the morning: a column of a floor, and the row she stands on there. */
const shores = [
  [240, 27],
  [233, 28],
  [209, 28],
  [190, 28],
]
const way = { from: 235, to: 207 }

const boat = still(26, 9, (b, w) => {
  const x = w / 2
  for (let v = 0; v < 5; v++) {
    const half = 12 - v * 1.6
    b.d(ink, x - half - 1, 2 + v, 2 * half + 2, 2)
    b.d(v ? '#8b9a74' : '#e2d79a', x - half, 2 + v, 2 * half, 1)
  }
  for (const u of [-6, 0, 6]) b.d('#9f514b', x + u, 2, 1, 4)
})
const wreck = still(40, 12, (b, w, h) => {
  // It has come undone, and somebody has laid the reeds side by side.
  for (const [n, long] of [18, 15, 17].entries()) {
    b.d(ink, 3 + n, h - 3 - n * 2, long + 2, 3)
    b.d(['#6f8a5e', '#a9b27a', '#e2d79a'][n], 4 + n, h - 2 - n * 2, long, 1)
  }
  candle(b, w - 9, h, 6)
})
function candle(b, x, y, tall) {
  b.d(ink, x - 2, y - tall - 1, 5, tall + 1)
  b.d('#fff9e0', x - 1, y - tall, 3, tall)
  b.d('#c9b48c', x + 1, y - tall + 1, 1, tall - 1)
  b.d(ink, x, y - tall - 2, 1, 2)
}

function sailing(it, w) {
  const hour = w.hour()
  if (hour < goes || hour >= sinks) return null
  const u = (hour - goes) / (sinks - goes)
  const x = middleOf(it.land, way.from + (way.to - way.from) * u)
  const level = w.levelAt(x, edgeOf(it.land, 30) + 4)
  // At the very end it goes down with its light on.
  return level === null ? null : { x, y: level + 2 + Math.max(0, u - 0.97) * 600, u }
}

const kind = {
  always: true,
  layer: 2,
  step(it, w) {
    const at = sailing(it, w)
    it.at = at
    const hour = w.hour()
    it.lies = hour >= 5 && hour < 13
    const [col, row] = shores[Math.abs(Math.floor(w.sky.day())) % shores.length]
    ;[it.x, it.y] = at ? [at.x, at.y] : [middleOf(it.land, col), edgeOf(it.land, row)]
  },
  light: (it) => (it.at && it.at.u < 0.97 ? { x: it.at.x, y: it.at.y - 14, radius: 42 } : null),
  paint(it, b, w, t) {
    if (it.at) {
      const x = R(it.at.x)
      const y = R(it.at.y + (w.reduced ? 0 : Math.sin(t * 1.4)))
      boat(b.ctx, x, y + 2)
      candle(b, x, y - 3, 7 - R(it.at.u * 3))
      if (it.at.u > 0.97) return
      const top = y - 13 + R(it.at.u * 3)
      b.d('#ffcc87', x - 1, top - 2, 3, 3)
      b.d('#fff9e0', x, top - 3, 1, 4)
      emit(b.ctx, x, top, 42, '#ffcc87', 1)
    } else if (it.lies) wreck(b.ctx, R(it.x), R(it.y) + 1)
  },
}

export const candleBoat = { id: 'candle-boat', kind, free: true, x: 0, y: 0, w: 26, h: 14 }
