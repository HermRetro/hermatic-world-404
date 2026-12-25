import { prompts } from '../../../words.js'
import { follow } from '../instruments/hand.js'

const R = Math.round
// The E that sat her down is still pressed in the first steps.
const settles = 0.1

const wants = (input) =>
  input.left || input.right || input.jump || input.upTap || input.drop || input.use

function sitting(it, w, h, input, dt) {
  follow(it, w)
  h.hold.age += dt
  h.x = R(it.x)
  h.y = h.lastFloor = R(it.y) - it.high
  h.vx = h.vy = 0
  h.sit = (h.sit ?? 0) + dt
  it.during?.(it, w, h.sit, dt)
  if (!it.gone && w.here(it) && !(h.hold.age > settles && wants(input))) return
  h.hold = null
  h.sit = 0
  h.y = R(it.y)
  if (input.jump) h.buffer = settles
}

const kind = {
  both: true,
  stands: true,
  layer: -2,
  reach: 10,
  start: (it) => (it.host = null),
  step: (it, w) => follow(it, w),
  prompt: (it, w) => (w.meets(it) && !w.hero.swimming ? prompts.sitOn : null),
  use(it, w, h) {
    Object.assign(h, { vx: 0, vy: 0, low: false, ground: null, sit: 0 })
    if (it.face) h.dir = it.face
    h.hold = {
      kind: 'seat',
      stance: 'sit',
      thing: it,
      age: 0,
      step: (her, input, dt) => sitting(it, w, her, input, dt),
    }
    h.x = R(it.x)
    h.y = R(it.y) - it.high
    w.noise(it.creaks, it.x, it.y - it.high, { soft: true })
    return 'operate'
  },
  paint: (it, b, w, t) => it.draw?.(b, R(it.x), R(it.y), w, t),
}

/**
 * Somewhere to sit down. With E she sits on it and stays, wherever it goes, and the world grows quiet round her as
 * when she sits on the ground. Any key gets her up.
 *
 *     at(20, 15, seat({ high: 11, face: -1 }))
 *
 * - `high` pixels from the ground to the seat
 * - `face` -1 or 1: the way she looks from there; by itself the way she came
 * - `on`, `at` belongs to another thing of the land and goes where that goes, see `follow`
 * - `draw(b, x, y, w, t)` paints it, (x, y) being the ground under its middle. Without it, it lies over a bench or
 *   a wall that the land has painted
 * - `creaks` the sound of sitting down
 * - `during(it, w, seconds, dt)` in every step she sits there
 * - `when` she can sit there only while this holds
 * @param {Record<string, any>} [options]
 */
export const seat = ({ high = 10, face = 0, creaks = 'creak', ...more } = {}) => ({
  kind,
  high,
  face,
  creaks,
  w: 28,
  h: 24,
  ...more,
})
