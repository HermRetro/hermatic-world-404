import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { size } from '../../kit/tiles.js'
import { night } from '../waters.js'

// When the moon has been pulled up the night water keeps what it had of it. Whoever sits on the pier then sees it
// lie there, whole and round, until the moon comes back for it.
const R = Math.round
const tones = ['#fff3bb', '#ffcc87', '#f09a6c', '#a9545a']
const [half, deep] = [54, 40]

const kind = {
  layer: 5,
  always: true,
  start: (it) => void (it.shown = 0),
  step(it, w, dt) {
    const h = w.hero
    const up = (it.land.state.hoist ?? 0) > 0.95
    const sits = up && w.quiet >= 1 && Math.abs(h.x - it.from.x) < 60 && Math.abs(h.y - it.from.y) < 40
    const goal = sits ? 1 : up ? (w.kept(it) ? 0.75 : 0.3) : 0
    it.shown += Math.max(-dt * 0.5, Math.min(dt * 0.5, goal - it.shown))
    if (sits && it.shown > 0.95) done(w, it)
  },
  paint(it, b, w, t) {
    if (it.shown < 0.02) return
    const level = it.land.things.find((one) => one.name === 'night')?.level ?? it.y
    const [x, y] = [R(it.x), R(level) + 5]
    const count = R(deep * it.shown)
    for (let v = 0; v < count; v += 2) {
      // Rows of light, each of them a little beside the one before it.
      const wide = R(half * Math.sqrt(1 - ((v - deep / 2) / (deep / 2 + 1)) ** 2))
      const sway = w.reduced ? 0 : R(2.4 * Math.sin(t * 1.1 + v * 0.5))
      b.d(
        tones[Math.min(3, Math.floor((Math.abs(v - deep / 2) / deep) * 7))],
        x - wide + sway,
        y + v,
        2 * wide,
        1,
      )
    }
    emit(b.ctx, x, y + deep / 2, 90, 0xffb07a, 0.6 * it.shown)
  },
}

/** In the night water at column `col`; `from` is the square she sits on, its column and its floor. */
export const twoMoons = ({ land, col, from }) => ({
  id: 'two-moons',
  kind,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + night.top * size,
  from: { x: land.at[0] + (from[0] + 0.5) * size, y: land.at[1] + from[1] * size },
  w: 2 * half,
  h: deep,
})
