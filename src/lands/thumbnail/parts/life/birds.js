import { cream, peach } from '../../../../art/brush.js'
import { wings } from '../../../kit/parts/creatures/wings.js'
import { corner } from '../../lattice.js'

// From afar a flock is six squares that open and close. It goes the long way round the hill, over the summit and
// through the great frame on the path, and wherever a lamp catches it, it is six birds for as long as that lasts.
const size = 16
const R = Math.round
const speed = 62
const point = ([col, row]) => [corner[0] + col * size, corner[1] + row * size]
const round = [
  [6, 9],
  [34, 15],
  [66, 9],
  [92, 13],
  [114, 17],
  [133, 23],
  [156, 15],
  [186, 10],
  [214, 7],
  [235, 13],
  [226, 24],
  [204, 26],
  [176, 20],
  [150, 19],
  [133, 25],
  [120, 15],
  [98, 9],
  [70, 20],
  [40, 32],
  [14, 36],
  [3, 22],
].map(point)
const legs = round.map(([x, y], n) => {
  const [X, Y] = round[(n + 1) % round.length]
  return { x, y, dx: X - x, dy: Y - y, long: Math.hypot(X - x, Y - y) }
})
const whole = legs.reduce((sum, one) => sum + one.long, 0)

function placeAt(s) {
  s = ((s % whole) + whole) % whole
  for (const leg of legs) {
    if (s <= leg.long) return [leg.x + (leg.dx * s) / leg.long, leg.y + (leg.dy * s) / leg.long, leg.dx]
    s -= leg.long
  }
  return [round[0][0], round[0][1], 1]
}

// Behind one another and a little to the side, never the same twice.
const place = (n) => [n * 19, (n % 2 ? 1 : -1) * (5 + n * 5)]
const calls = /^(tune:|bell|whistle|girl-bell)/

const kind = {
  always: true,
  layer: 3,
  start(it) {
    it.s = it.from * whole
    it.clock = 0
    it.wings = wings.finch
    it.hx = new Array(it.n)
    it.hy = new Array(it.n)
    it.ways = new Array(it.n).fill(1)
    it.near = 0
    for (let n = 0; n < it.n; n++) [it.hx[n], it.hy[n]] = placeAt(it.s - place(n)[0])
  },
  // Whoever rings or plays has them over for a while.
  hear(it, w, { name, x, y }) {
    if (!calls.test(name) || Math.hypot(x - it.x, y - it.y) > 900) return
    it.near = 9
    it.goal = [x, y - 90]
  },
  step(it, w, dt) {
    it.clock += dt
    it.near = Math.max(0, it.near - dt)
    if (!it.near) it.s += speed * dt
    const [x, y] = placeAt(it.s)
    it.x = x
    it.y = y
    for (let n = 0; n < it.n; n++) {
      const [back, aside] = place(n)
      let [gx, gy, way] = placeAt(it.s - back)
      gy += aside
      if (it.near) {
        const a = it.clock * 1.5 + (n * 2 * Math.PI) / it.n
        gx = it.goal[0] + Math.cos(a) * 74
        gy = it.goal[1] + Math.sin(a) * 24
        way = -Math.sin(a)
      }
      const [dx, dy] = [gx - it.hx[n], gy - it.hy[n]]
      const far = Math.hypot(dx, dy)
      const step = Math.min(far, (it.near || far > 60 ? 170 : speed + 20) * dt)
      if (far > 0.01) {
        it.hx[n] += (dx / far) * step
        it.hy[n] += (dy / far) * step
      }
      if (Math.abs(far > 8 ? dx : way) > 0.1) it.ways[n] = Math.sign(far > 8 ? dx : way)
    }
    if (w.ticks % 420 === 0 && Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 260)
      w.noise('bird', it.x, it.y, { quiet: true })
  },
  paint(it, b, w) {
    for (let n = 0; n < it.n; n++) {
      const [x, y] = [R(it.hx[n]), R(it.hy[n])]
      if (w.plane.pageAt(x, y) === 'now' && !w.inHandheld) {
        wings.finch.draw(it, b, w, n, x, y, it.ways[n], 'fly')
        continue
      }
      // A square and, every other beat, half a one above or below it.
      const u = R(x / 4) * 4
      const v = R(y / 4) * 4
      b.d(n % 3 ? '#e6d8b4' : cream, u - 4, v - 4, 8, 8)
      const up = w.reduced || (it.clock * 2.4 + n * 0.37) % 1 < 0.5
      b.d(peach, u - 4 - it.ways[n] * 4, up ? v - 8 : v + 4, 8, 4)
    }
  },
}
/** `n` of them, `from` 0 to 1 the part of the round they begin at. */
export const birds = (options) => ({ kind, n: 6, from: 0, w: 60, h: 40, free: true, ...options })
