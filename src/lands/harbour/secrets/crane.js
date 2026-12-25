import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'

// Secret 2. The engine of the crane has lost the one square that joined its wheel to its drum. What lies up on Lamp
// Rock instead shows a noon that is over long ago, and the crane goes just as well with that.
const casing = still(34, 56, (b, w, h) => {
  b.d(ink, 2, 4, 30, h - 4)
  b.d('#2f7f97', 3, 5, 28, h - 8)
  b.d('#1c5a72', 24, 5, 7, h - 8)
  b.d('#6fa9bd', 3, 5, 28, 1)
  b.d('#6fa9bd', 3, 5, 1, h - 8)
  b.d(ink, 0, h - 6, w, 6)
  b.d('#39405f', 1, h - 5, w - 2, 5)
  b.d('#8794b8', 1, h - 5, w - 2, 1)
  // The frame round the missing piece.
  b.d(ink, 7, 6, 20, 20)
  b.d('#c57351', 7, 6, 20, 1)
  for (const [u, v] of [
    [5, 7],
    [28, 7],
    [5, 27],
    [28, 27],
  ])
    b.d('#dfe3da', u, v, 1, 1)
})
const teeth = 10
function wheel(b, x, y, r, turn) {
  b.disk(ink, x, y, r + 1)
  b.disk('#8a4a3c', x, y, r)
  b.disk('#c57351', x - 1, y - 1, r - 2)
  b.disk(ink, x, y, r - 5)
  for (let n = 0; n < teeth; n++) {
    const a = turn + (n * 2 * Math.PI) / teeth
    b.d('#ffcc87', x + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, 3, 3)
    if (n % 5 === 0) b.line('#c57351', x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 2)
  }
  b.d('#ffcc87', x - 1, y - 1, 3, 3)
}
const engine = {
  layer: -5,
  start(it) {
    it.turn = 0
    it.last = null
  },
  step(it, w, dt) {
    it.crane ??= it.land.things.find((one) => one.name === 'crane')
    const y = it.crane?.y ?? 0
    // It turns as far as the rope runs.
    if (it.last !== null) it.turn += (y - it.last) / 9
    it.last = y
  },
  paint(it, b, w) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    casing(b.ctx, x, y)
    wheel(b, x - 2, y - 15, 9, w.reduced ? 0 : it.turn)
    // The rope runs over a pulley and up into the shaft.
    b.line(ink, x + 14, y - 46, x + 40, y - 68, 3)
    b.line('#d48a59', x + 14, y - 46, x + 40, y - 68, 1)
  },
}

export const crane = [
  at(266, 21, square({ art: 'harbour-2', roam: 24 })),
  at(214, 51, { kind: engine, w: 34, h: 56, free: true, id: 'engine' }),
  at(214, 49, hole({ art: 'harbour-2', view: 'dusk' })),
]
