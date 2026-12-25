import { ink, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { along } from '../../kit/parts/rides/rails.js'
import { ride } from '../../kit/parts/rides/ride.js'

const R = Math.round
const [face, light, rim, mortar] = ['#4a4368', '#675d85', '#a9a0bd', '#2a2544']
const soot = ['#2a2544', '#13112a', '#5d5680']

function bricks(b, x, y, w, h) {
  b.d(ink, x - 1, y, w + 2, h)
  b.d(face, x, y, w, h)
  for (let v = 0; v < h; v += 8) {
    b.d(mortar, x, y + v + 7, w, 1)
    for (let u = (v / 8) % 2 ? 3 : 11; u < w; u += 16) {
      b.d(mortar, x + u, y + v, 1, 7)
      if ((u + v * 3) % 5 < 2) b.d(light, x + u + 1, y + v, Math.min(12, w - u - 1), 1)
    }
  }
  b.d(light, x, y, 2, h)
}

// The chimney as it stands in the room: wide at the hearth, narrow above, through two storeys.
const [wide, tall] = [64, 180]
const breast = still(wide + 8, tall, (b) => {
  const x = 4
  bricks(b, x + 10, 0, 44, 98)
  for (let n = 0; n < 5; n++) bricks(b, x + 8 - n * 2, 98 + n * 4, 48 + n * 4, 4)
  bricks(b, x, 118, wide, tall - 118)
  b.d(ink, x - 4, 114, wide + 8, 7)
  b.d(rim, x - 3, 115, wide + 6, 4)
  b.d(cream, x - 3, 115, wide + 6, 1)
  // The hearth, black at the back.
  b.d(ink, x + 11, 132, 42, 48)
  b.d('#1a1732', x + 13, 134, 38, 46)
  b.d(rim, x + 9, 130, 46, 2)
  for (let u = 0; u < 5; u++) b.d('#241f3e', x + 16 + u * 7, 138 + (u % 2) * 5, 3, 34)
})

const hearth = {
  layer: -5,
  paint: (it, b) => breast(b.ctx, it.x, it.y),
  // She is behind the bricks while she is in it.
  near(it, b, w) {
    const { ride, x, y } = w.hero
    if (ride && Math.abs(x - it.x) < 30 && y > it.y - tall - 20 && y < it.y - 6)
      breast(b.ctx, it.x, it.y)
  },
}

const slide = ride({
  w: 18,
  h: 30,
  rooted: true,
  oneway: true,
  word: 'Slide',
  up: 'Climb',
  stance: 'sit',
  seat: { y: 1 },
  pull: 1.1,
  layer: -4,
  bore: { w: 40, h: 48 },
  run: 'scrape',
  stride: 60,
  pace: (it) => (it.way > 0 ? 1.1 : Math.min(1.6, 300 / it.fast)),
  aboard(it, w, h) {
    it.trip.stance = it.way > 0 ? 'sit' : 'climb'
    if (it.way > 0 && w.ticks % 9 === 0)
      w.puff({ x: h.x, y: h.y - 20, count: 1, vy: -20, life: 0.6, colors: soot })
  },
  arrive(it, w) {
    w.puff({ x: it.x, y: it.y - 4, count: 26, wide: 20, vy: -50, spread: 70, life: 0.9, colors: soot })
  },
  track(b, it, from, to) {
    along(it.line, from, to, ({ x, y }) => b.d('#6f6680', x, R(y) - 5, 2, 3), 2)
  },
  live(it, b) {
    along(it.line, 20, it.line.length, ({ x, y }) => b.d('#cfc5d2', x - 1, R(y) - 6, 3, 2), 34)
  },
  // In the cave above only its pot looks out of the ground, with the shutter leaning on it.
  post(b, end) {
    if (end.which) return
    const { x, y } = end
    b.d(ink, x - 13, y - 17, 26, 18)
    b.d('#8a5262', x - 12, y - 16, 24, 17)
    b.d('#c57351', x - 12, y - 16, 5, 17)
    b.d(ink, x - 15, y - 21, 30, 6)
    b.d('#9f514b', x - 14, y - 20, 28, 4)
    b.d(peach, x - 14, y - 20, 28, 1)
    b.line(ink, x + 16, y + 1, x + 24, y - 24, 5)
    b.line('#6d3945', x + 16, y, x + 24, y - 23, 3)
  },
})

/**
 * The chimney of Number 3: down it one slides in a cloud of soot, and up again on the sweep's rope. Its square
 * is the hearth at its lower end; `from` and `to` as for every ride.
 */
export const flue = (options) => [slide(options), { kind: hearth, w: wide, h: tall }]
