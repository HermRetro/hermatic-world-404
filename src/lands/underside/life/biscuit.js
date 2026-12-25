import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { brass, cream } from './tones.js'

// Ren dropped a biscuit, and it is still going: down through the trough and out below, up again, and through it
// the other way. As every fall it is a little less far on the other side; but somebody up there must be giving it
// a push. Whoever catches it may take a bite.
const R = Math.round
const heavy = 420
const high = 74
const bites = 4

/** Its height over or under the middle of the water at `t`, with 0 for the way through. */
function fall(it, t) {
  const flight = 2 * Math.sqrt((2 * high) / heavy)
  const sinks = 0.75
  const u = t % (2 * (flight + sinks))
  const way = u < flight + sinks ? 1 : -1
  const v = u % (flight + sinks)
  // In the water it goes from one skin to the other, above and below it flies.
  if (v > flight) return { y: way * (it.half - (2 * it.half * (v - flight)) / sinks), wet: true }
  return { y: way * (it.half + v * Math.sqrt(2 * high * heavy) - (heavy / 2) * v * v), wet: false }
}

const kind = {
  layer: 5,
  reach: 16,
  start: (it) => Object.assign(it, { clock: 0, held: -9, eaten: 0, wet: false }),
  prompt: (it, w) => (w.time - it.held > 1.2 && it.eaten < bites ? 'Bite' : null),
  use(it, w) {
    it.held = w.time
    it.eaten++
    w.noise('snap', it.x, it.y)
    w.puff({ x: it.x, y: it.y, count: 5, vy: 20, spread: 40, colors: [brass[3], brass[2]] })
    return 'use'
  },
  step(it, w, dt) {
    // Nobody can fall while she has it between her teeth.
    if (w.time - it.held < 0.7) return
    // By the next time she comes by it is whole again. There was more than one.
    if (it.eaten >= bites && Math.abs(w.hero.x - it.x) > 420) it.eaten = 0
    it.clock += dt
    const { y, wet } = fall(it, it.clock)
    if (wet !== it.wet && Math.abs(w.hero.x - it.x) < 300) {
      w.noise('plip', it.x, it.homeY - y, { volume: 0.4 })
      if (!w.reduced)
        w.puff({ x: it.x, y: it.homeY - y, vy: y > 0 ? -50 : 50, spread: 24, count: 4, life: 0.4 })
    }
    it.wet = wet
    it.y = it.homeY - y + 5
  },
  paint(it, b, w) {
    if (it.eaten >= bites) return
    const [x, y] = [R(it.x), R(it.y) - 5]
    const turn = w.reduced ? 0 : Math.floor(it.clock * 5) % 2
    b.disk(ink, x, y, 6)
    b.disk(brass[2], x, y, 5)
    b.disk(brass[3], x, y, 4)
    for (const [u, v] of [
      [-2, -2],
      [1, 0],
      [-2, 2],
      [2, -3],
    ])
      b.d(brass[1], x + (turn ? v : u), y + (turn ? -u : v))
    // What is gone is gone.
    for (let n = 0; n < it.eaten; n++) {
      const [u, v] = [
        [5, -4],
        [6, 2],
        [-5, 4],
      ][n]
      b.disk(it.wet ? '#c3695c' : '#24395a', x + u, y + v, 3)
    }
    b.d(cream, x - 2, y - 4, 3, 1)
  },
}

/** Through the water between two rows, for good. */
export const biscuit = ({ land, col, rows }) => ({
  id: 'biscuit',
  kind,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + ((rows[0] + rows[1]) / 2) * size,
  half: ((rows[1] - rows[0]) / 2) * size,
  w: 12,
  h: 11,
})
