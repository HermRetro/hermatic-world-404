import { size } from '../../kit/tiles.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { upended } from '../../kit/parts/loads/side.js'

// Fish swim in the air of this land as in water, half of them the one way up and half the other. They have a place
// where they go round, part for whoever falls through them, go along with her for a while, and circle whoever sits.
const R = Math.round
const rows = ['..KKKKK..', 'KKabbbbK.', 'KaKaabbeK', 'KKcccccK.', '..KKKKK..']
const flick = ['..KKKKK..', '.KabbbbK.', 'KKKaabbeK', '.KcccccK.', '..KKKKK..']
const coats = [
  { a: '#dd8160', b: '#ffcc87', c: '#a9545a', e: '#fff3bb' },
  { a: '#4a9392', b: '#a0e3c8', c: '#24506a', e: '#fff3bb' },
  { a: '#b34a5f', b: '#ffb29a', c: '#7a3357', e: '#fff3bb' },
]
const drawn = coats.map((colors) => [rows, flick].map((one) => pose(one, { foot: 4, colors })))
const golden = 2.4
const keen = 210

const clamp = (v, low, high) => Math.max(low, Math.min(high, v))

const kind = {
  layer: 6,
  start(it) {
    it.clock = 0
    it.cx = it.homeX
    it.cy = it.homeY
    it.fish = Array.from({ length: it.many }, (_, n) => ({
      x: it.homeX + 20 * Math.cos(n * golden),
      y: it.homeY,
      dir: 1,
    }))
  },
  step(it, w, dt) {
    const h = w.hero
    it.clock += dt
    const gap = Math.hypot(h.x - it.cx, h.y - it.cy)
    const near = gap < keen && !h.ride
    // With the tide they go down towards the water, or up to it, depending on whom one asks.
    const tide = w.on(it.land, 'tide') ? 40 : 0
    const falls = near && !h.ground && Math.abs(h.vy) > 60
    const sits = near && w.quiet >= 1
    const goal =
      falls || sits
        ? [h.x + h.vx * 0.15, h.y + h.vy * 0.12 - (h.turned ? -17 : 17)]
        : [
            it.homeX + it.wide * 0.4 * Math.sin(it.clock * 0.16),
            it.homeY + tide + it.tall * 0.3 * Math.sin(it.clock * 0.23),
          ]
    const pace = falls ? 5 : 0.8
    it.cx = clamp(
      it.cx + (goal[0] - it.cx) * Math.min(1, pace * dt),
      it.homeX - it.wide / 2,
      it.homeX + it.wide / 2,
    )
    it.cy = clamp(
      it.cy + (goal[1] - it.cy) * Math.min(1, pace * dt),
      it.homeY - it.tall / 2,
      it.homeY + it.tall / 2,
    )
    const round = sits ? 0.9 : 0.45
    for (const [n, one] of it.fish.entries()) {
      const a = n * golden + it.clock * round
      const far = sits ? 40 + (n % 3) * 7 : 16 + (n % 4) * 11
      let x = it.cx + Math.cos(a) * far * 1.4
      let y = it.cy + Math.sin(a) * far * 0.7
      // Nobody touches her.
      const [dx, dy] = [x - h.x, y - (h.y + (h.turned ? 17 : -17))]
      const off = Math.hypot(dx, dy) || 1
      if (off < 30) {
        x += (dx / off) * (30 - off)
        y += (dy / off) * (30 - off)
      }
      const before = one.x
      one.x += (x - one.x) * Math.min(1, dt * 2.4)
      one.y += (y - one.y) * Math.min(1, dt * 2.4)
      if (Math.abs(one.x - before) > 0.1) one.dir = one.x < before ? -1 : 1
    }
  },
  paint(it, b, w, t) {
    for (const [n, one] of it.fish.entries()) {
      const beat = w.reduced ? 0 : Math.floor(t * 5 + n * 0.7) % 2
      const draw = () => drawn[(n * 2) % 3][beat](b, one.x, R(one.y) + 2, one.dir)
      if (n % 2) upended({ y: R(one.y) + 2, h: 5 }, b, draw)
      else draw()
    }
  },
}

/** A shoal about the square `col`, `row`, that strays over `wide` and `tall` squares. */
export const skyfish = ({ land, col, row, wide = 10, tall = 8, many = 9, ...more }) => ({
  id: 'skyfish-' + col,
  kind,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + row * size,
  wide: wide * size,
  tall: tall * size,
  w: 60,
  h: 40,
  many,
  ...more,
})
