import { ink } from '../furniture/piece.js'
import { size } from '../../kit/tiles.js'

const R = Math.round
const S = Math.sin

/** Colours of soap, each with its light side. */
export const soaps = [
  ['#e8a9a0', '#ffd9cf'],
  ['#9fc7b4', '#dcf3e4'],
  ['#e0c07c', '#fff0c4'],
  ['#a99bd0', '#dcd4f2'],
]
const bubbles = ['#dcecff', '#a9c6e8', '#ffffff']

/** A piece worn hollow by one hand: `n` chooses the colour and which side it is worn on. */
export function soapAt({ d }, x, y, n) {
  const [body, light] = soaps[n % soaps.length]
  d(ink, x - 1, y - 6, 11, 7)
  d(body, x, y - 5, 9, 5)
  d(light, x + (n % 2 ? 0 : 5), y - 5, 4, 1)
  d(light, x, y - 4, 1, 2)
  // The hollow where the thumb was.
  d(ink, x + (n % 2 ? 5 : 1), y - 6, 3, 1)
  d(body, x + (n % 2 ? 5 : 1), y - 5, 3, 1)
}

// Nobody ever holds one. It is out of her hand before she has closed it, off the wall and across the floor, and
// goes on whenever a foot comes near. Later it lies on its shelf again.
const slippery = {
  touchedBy:{bobbin:true},
  returns: true,
  layer: 1,
  reach: 4,
  start(it) {
    it.vx = it.vy = 0
    it.loose = false
    it.spun = 0
  },
  // On the floor it is only for feet: her hands need E for the small screen, the one way out of here.
  prompt: (it) => (it.loose ? null : 'Take'),
  use(it, w, h) {
    it.loose = true
    it.vx = h.dir * -95 - h.dir * 25 * S(it.homeX)
    it.vy = -120
    w.noise('rope', it.x, it.y)
    foam(it, w, 7)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.loose) return
    const h = w.hero
    const floor = it.homeY + it.up
    it.vy += 620 * dt
    it.y += it.vy * dt
    if (it.y >= floor) {
      if (it.vy > 60) w.noise('tap', it.x, it.y)
      it.y = floor
      it.vy = it.vy > 90 ? -it.vy * 0.35 : 0
      // On wet tiles it hardly slows down.
      it.vx *= 1 - Math.min(1, 0.9 * dt)
      if (Math.abs(it.vx) < 6) it.vx = 0
      const close = Math.abs(it.x - h.x) < 12 && Math.abs(it.y - h.y) < 10
      if (close && Math.abs(h.vx) > 20 && it.vx * h.vx <= 0) {
        it.vx = h.vx * 1.15
        w.noise('rope', it.x, it.y, { soft: true })
        foam(it, w, 4)
      }
    }
    it.x += it.vx * dt
    it.spun += it.vx * dt
    const [left, right] = [it.land.left + it.from * size + 6, it.land.left + (it.to + 1) * size - 6]
    if (it.x < left || it.x > right) {
      it.x = Math.max(left, Math.min(right, it.x))
      it.vx *= -0.8
      w.noise('tap', it.x, it.y)
      foam(it, w, 3)
    }
  },
  paint(it, b) {
    soapAt(b, R(it.x) - 4, R(it.y) + (it.loose && it.vy ? 0 : -1), it.n)
  },
}
function foam(it, w, count) {
  w.puff({ x: it.x, y: it.y - 5, count, spread: 26, wide: 8, vy: -22, gravity: -14, drag: 1.2, life: 1.4, size: 2, colors: bubbles }) // prettier-ignore
}

/** One soap in its place on a shelf, `up` pixels over the floor. It stays between two columns. */
export const slipperySoap = (options) => ({
  kind: slippery,
  w: 10,
  h: 6,
  free: true,
  n: 0,
  ...options,
  dy: -(options.up ?? 0),
})

/** Two shelves of them, a lamp that was left on, and pegs with a brush and a sponge. */
export function soapShelves(b, w, h) {
  const { d, line } = b
  for (const [row, y] of [h - 28, h - 12].entries()) {
    for (let n = 0; n < 7; n++) {
      // Gaps where one was taken, and where the loose ones lie.
      if ((n + row * 2) % 5 === 3) continue
      soapAt(b, 6 + n * 13 - row * 2, y - 1 - ((n * 7 + row) % 3 ? 0 : 6), n + row * 3)
      if (!((n * 7 + row) % 3)) soapAt(b, 7 + n * 13 - row * 2, y - 1, n + row + 1)
    }
    d(ink, 2, y - 1, w - 4, 5)
    d('#6d3945', 3, y, w - 6, 3)
    d('#c57351', 3, y, w - 6, 1)
    for (const u of [10, w - 14]) {
      d(ink, u, y + 3, 4, 7)
      d('#5d5680', u + 1, y + 3, 2, 5)
    }
  }
  line(ink, w - 10, 0, w - 10, 9, 1)
  d(ink, w - 14, 8, 9, 7)
  d('#ffe29c', w - 13, 9, 7, 5)
}

/** Two iron flaps in the floor of the pool, over the old way down. They were welded shut before the water came. */
export function sealedHatch({ d }, w, h) {
  d(ink, 0, 0, w, h)
  for (const side of [0, 1]) {
    const x = 1 + side * (w >> 1)
    d('#3f3a5e', x, 1, (w >> 1) - 2, h - 2)
    d('#857a9f', x, 1, (w >> 1) - 2)
    for (let u = 4; u < (w >> 1) - 4; u += 5) d('#8fb4dc', x + u, 4, 2, h - 8)
    d('#cfc5d2', x + (side ? 2 : (w >> 1) - 6), 2, 2, 2)
  }
  d('#a45658', (w >> 1) - 1, 1, 2, h - 2)
  d('#ed965b', (w >> 1) - 1, 1, 2, 2)
}
