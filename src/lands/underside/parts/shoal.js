import { cream, ink } from '../../../art/brush.js'
import { seen } from '../../kit/paint/flood.js'

// A shoal lives in the air under the great lake. Every half minute it goes up into the water overhead, all of it,
// turns over there and has a look at the lost things from close by, and comes down again. It makes room for her.
const R = Math.round
const S = Math.sin
const C = Math.cos
const [round, late] = [34, 0.16]
const tones = [
  ['#7a3357', '#e0706a', '#ffb29a'],
  ['#5c344a', '#ed965b', '#ffcc87'],
]

/** Where the first of them is, from the middle of the lake's lower skin, at a time of the round. */
function track(u) {
  const x = 104 * S(u * 2 * Math.PI) + 26 * S(u * 6 * Math.PI)
  const below = 62 + 30 * C(u * 4 * Math.PI)
  // Up through the skin and down again, once in a round.
  const rise = Math.max(0, 1 - Math.abs(u - 0.62) / 0.13)
  const smooth = rise * rise * (3 - 2 * rise)
  return [x, below * (1 - smooth) - 22 * smooth]
}
const offset = (n) => [15 * S(n * 2.4), 11 * C(n * 1.7) + 3 * S(n)]

const kind = {
  always: true,
  layer: 5.5,
  start(it) {
    it.dodge = Array.from({ length: it.many }, () => [0, 0])
    it.inside = false
  },
  step(it, w, dt) {
    const h = w.hero
    if (Math.abs(h.x - it.x) > 520 || Math.abs(h.y - it.y) > 420) return
    for (const [n, away] of it.dodge.entries()) {
      const [x, y] = placeOf(it, n, w.time)
      const [dx, dy] = [x + away[0] - h.x, y + away[1] - h.y]
      const far = Math.hypot(dx, dy) || 1
      const push = Math.max(0, 1 - far / 62) * 420 * dt
      away[0] += (dx / far) * push - away[0] * dt * 1.6
      away[1] += (dy / far) * push - away[1] * dt * 1.6
    }
    const inside = placeOf(it, 0, w.time)[1] < it.y
    if (inside !== it.inside && !w.reduced) w.noise('plip', it.x, it.y, { volume: 0.6 })
    it.inside = inside
  },
  paint(it, b, w) {
    const view = seen(b)
    if (it.x < view.left - 200 || it.x > view.right + 200) return
    if (it.y < view.top - 140 || it.y > view.bottom + 60) return
    // Who wants everything still sees them hang in a wide bow.
    const time = w.reduced ? round * 0.2 : w.time
    for (const [n, away] of it.dodge.entries()) {
      const [x, y] = placeOf(it, n, time)
      const [px] = placeOf(it, n, time - 0.1)
      const over = y < it.y
      swims(
        b,
        x + away[0],
        y + away[1],
        x - px < 0 ? -1 : 1,
        over,
        n,
        w.reduced ? 0 : R(S(w.time * 11 + n)),
      )
    }
  },
}

function placeOf(it, n, time) {
  const [x, y] = track(((((time - n * late) / round) % 1) + 1) % 1)
  const [dx, dy] = offset(n)
  return [it.x + x + dx, it.y + y + dy * Math.min(1, Math.abs(y) / 30)]
}

function swims(b, x, y, s, over, n, wag) {
  const [dark, body, belly] = tones[n % 4 === 3 ? 1 : 0]
  const [u, v] = [R(x), R(y)]
  const long = 5 + (n % 3)
  // `a` counts from the tail to the mouth, whichever way it swims.
  const p = (tone, a, y0, wide, tall) => b.d(tone, s > 0 ? u + a : u - a - wide + 1, v + y0, wide, tall)
  const low = over ? -1 : 1
  p(ink, -long, -3, 2 * long - 2, 7)
  p(ink, -long - 1, -2, 2 * long + 1, 5)
  p(ink, -long - 5, -4 + wag, 4, 9)
  p(ink, long, -1, 1, 3)
  p(body, -long + 1, -2, 2 * long - 4, 5)
  p(body, -long, -1, 2 * long, 3)
  // Its belly is on the side it would fall to.
  p(belly, -long + 1, low * 2, 2 * long - 5, 1)
  p(belly, -long, low, 2 * long - 1, 1)
  p(dark, -long + 2, -low * 2, 2 * long - 7, 1)
  p(dark, -long - 2, -1, 2, 3)
  p(body, -long - 3, -2 + wag, 1, 5)
  p(body, -long - 4, -3 + wag, 1, 2)
  p(body, -long - 4, 2 + wag, 1, 2)
  p(dark, 0, 0, 1, 2)
  p(cream, long - 3, -low, 1, 1)
}

/** `col` is the middle of its water, `row` the first row under it. */
export const shoal = ({ land, col, row, many = 13 }) => ({
  id: 'shoal',
  kind,
  many,
  x: land.at[0] + col * 16,
  y: land.at[1] + row * 16,
  w: 1,
  h: 1,
})
