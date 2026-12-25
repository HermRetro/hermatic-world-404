import { touched } from '../puzzles/answer.js'

const R = Math.round

/**
 * She sits on something that is not the bench of the hill: a chair, a lookout, a stool. Any key gets her up.
 * `at(it)` says where the seat is, `step(it, w, dt)` may do something meanwhile, `up` when she has got up.
 *
 * @param {any} it @param {any} w @param {any} h @param {any} how
 */
export function sitDown(it, w, h, { at, face = 0, step, up }) {
  let pressed = true
  const seat = () => at(it)
  Object.assign(h, { vx: 0, vy: 0, low: false, ground: null })
  if (face) h.dir = face
  h.ride = {
    land: it.land.id,
    stance: 'sit',
    on: it,
    safe: false,
    step(_, input, dt) {
      const [x, y] = seat()
      h.x = R(x)
      h.y = h.lastFloor = R(y)
      h.vx = h.vy = 0
      h.sit = (h.sit ?? 0) + dt
      const down = input.down && !pressed
      pressed = input.down
      step?.(it, w, dt)
      if (!input.left && !input.right && !down && !input.jump) return
      h.ride = null
      h.sit = 0
      h.vy = input.jump ? -150 : 0
      if (!input.jump) h.dropping = 0.12
      up?.(it, w)
    },
  }
}

export const sitsOn = (it, w) => w.hero.ride?.on === it

/**
 * Something with a seat, otherwise painted by whoever has it.
 * @param {any} own
 */
export const seat = ({ creaks = 'wood', at, face, during, up, ...more }) => ({
  reach: 8,
  ...more,
  prompt: (it, w) => (w.hero.ride || w.carried || !w.meets(it) ? null : 'Sit'),
  use(it, w, h) {
    sitDown(it, w, h, { at, face, step: during, up })
    w.noise(creaks, it.x, it.y - 12)
    touched(it.land, w, it)
    return 'operate'
  },
})
