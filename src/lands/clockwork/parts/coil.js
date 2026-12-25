import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { along } from '../../kit/parts/rides/rails.js'

// A mainspring that has come loose and lies in three turns between two rooms. One slides down in it.
const R = Math.round
const steel = { deep: '#2b3352', dark: '#4a5a80', face: '#7088a6', light: '#b4d0d8', rim: '#f1fbf4' }

// Both edges of the ribbon, seen a little from the side, so the turns can be told apart where they cross.
const band = (b, it, from, to, off, tones) => {
  const stroke = (dot) =>
    along(it.line, from, to, ({ x, y, tx, ty }, s) => dot(R(x - ty * off), R(y + tx * off), s), 1)
  stroke((u, v) => b.d(ink, u - 1, v - 4, 5, 10))
  stroke((u, v, s) => {
    b.d(tones[0], u, v - 3, 3, 8)
    b.d(tones[1], u, v - 3, 3, 4)
    b.d(s % 36 < 1.2 ? ink : tones[2], u, v - 3, 2, 1)
  })
}

const loops = (n) => {
  // From the hole in the floor to the left through the rock, then round and round.
  const points = [[0, 4, 1], [-4, 5, 2], [-17, 4.5, 2]]
  const steps = 16
  for (let k = 0; k <= n * steps; k++) {
    const a = -Math.PI / 2 - (k / steps) * 2 * Math.PI
    const part = k / (n * steps)
    points.push([-21 - 11.5 * part + 3.4 * Math.cos(a), 8.4 + 6 * part + 3.4 * Math.sin(a), 0.2])
  }
  points.push([-33, 18])
  return points
} // prettier-ignore

/** Its line, in squares from its mouth. */
export const threeTurns = loops(3)

export const coil = ride({
  w: 18,
  h: 30,
  rooted: true,
  oneway: true,
  word: 'Slide',
  stance: 'sit',
  seat: { y: 1 },
  pull: 0.4,
  brisk: 1.2,
  bore: { w: 46, h: 48 },
  run: 'scrape',
  stride: 60,
  arrive(it, w) {
    w.puff({
      x: it.x,
      y: it.y,
      count: 14,
      wide: 20,
      vy: -60,
      spread: 60,
      colors: ['#a99a9f', '#d9cfc6'],
    })
  },
  track(b, it, from, to) {
    band(b, it, from, to, -5, [steel.deep, steel.dark, steel.face])
  },
  front(b, it, from, to) {
    band(b, it, from, to, 3, [steel.dark, steel.face, steel.rim])
  },
  post(b, end) {
    const { x, y } = end
    if (end.which) {
      // A heap of felt.
      for (const [u, v, w, h, tone] of /** @type {[number, number, number, number, string][]} */ ([
        [-30, -9, 60, 9, '#54303d'],
        [-24, -15, 44, 8, '#6d3945'],
        [-12, -19, 26, 6, '#8a4a43'],
      ])) {
        b.d(ink, x + u - 1, y + v - 1, w + 2, h + 2)
        b.d(tone, x + u, y + v, w, h)
        b.d('#b0684c', x + u, y + v, w - 6, 1)
      }
      return
    }
    // A rail to sit down by, worn bright.
    for (const u of [-22, 20]) {
      b.d(ink, x + u - 1, y - 34, 5, 35)
      b.d(steel.face, x + u, y - 33, 3, 34)
    }
    b.d(ink, x - 24, y - 37, 50, 5)
    b.d(steel.face, x - 23, y - 36, 48, 3)
    b.d(steel.rim, x - 12, y - 36, 24, 1)
  },
})
