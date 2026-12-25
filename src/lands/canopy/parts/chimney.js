import { ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

// A stovepipe in a meadow. It smokes, since somebody is cooking down there.
const [dark, iron, light] = ['#2a2036', '#5b4458', '#a45658']
const pipe = still(26, 40, (b, w, h) => {
  const x = w >> 1
  b.d(ink, x - 6, 9, 13, h - 9)
  b.d(iron, x - 5, 9, 11, h - 10)
  b.d(light, x - 4, 9, 2, h - 10)
  b.d(dark, x + 3, 9, 3, h - 10)
  b.d(ink, x - 8, 20, 17, 5)
  b.d(iron, x - 7, 21, 15, 3)
  b.d(light, x - 7, 21, 9, 1)
  for (let v = 0; v < 6; v++) {
    b.d(ink, x - 5 - v, v, 11 + v * 2)
    b.d(iron, x - 4 - v, v + 1, 9 + v * 2)
  }
  b.d(ink, x - 11, 6, 23, 2)
  b.d(peach, x - 9, 5, 8)
  for (const u of [-4, 4]) b.d(ink, x + u, 7, 1, 3)
})

const kind = {
  layer: -1,
  step(it, w) {
    if (w.ticks % (w.reduced ? 90 : 26) === 0)
      w.puff({ x: it.x, y: it.y - 34, vx: 9, vy: -20, spread: 5, count: 1, gravity: -9, life: 2.6, size: 3, colors: ['#8d7a86', '#a9929a', '#6f5f78'] }) // prettier-ignore
  },
  paint: (it, b) => pipe(b.ctx, it.x, it.y + 2),
}
export const chimney = (options) => ({ kind, w: 16, h: 38, ...options })
