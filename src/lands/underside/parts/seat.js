import { sense } from '../../kit/sense.js'
import { standing, stood } from './trinket.js'

// Benches and chairs one can sit on, on either side of a room. Any key but E lets her get up again.
const kind = {
  layer: -2,
  reach: 10,
  start(it) {
    if (it.turned) it.y = it.homeY + it.h
  },
  both: true,
  first: () => -12,
  prompt: (it, w) => (w.meets(it) && !!w.hero.turned === !!it.turned ? 'Sit' : null),
  use(it, w, h) {
    const s = sense(h)
    const foot = it.turned ? it.y - it.h : it.y
    Object.assign(h, { x: Math.round(it.x), y: foot - s * it.high, vx: 0, vy: 0, sit: 0 })
    if (it.looks) h.dir = it.looks
    w.noise(it.creaks ?? 'cloth', it.x, foot)
    // The keys she came with do not count until she has let go of them, or has sat for a moment.
    const hold = { kind: 'seat', stance: 'sit', on: it, free: false, step }
    h.hold = hold
    it.sits?.(it, w)
    return 'use'

    function step(her, input, dt) {
      const keys = input.left || input.right || input.up || input.jump || input.drop
      if (!keys || her.sit > 0.4) hold.free = true
      if ((keys && hold.free) || !w.meets(it)) {
        her.hold = null
        her.sit = 0
        her.y = foot
        return
      }
      her.sit = (her.sit ?? 0) + dt
    }
  },
  paint: (it, b, w) => w.meets(it) && standing(it, b),
}

/**
 * `high` is how many pixels over the ground one sits; `looks` where one looks; `sits(it, w)` when somebody does.
 * @param {any} options
 */
export const seat = ({ wide = 20, tall = 16, high = 10, ...more }) =>
  stood({ kind, w: wide, h: tall, high, ...more })

/** Whether she sits on the one with this name. */
export const seated = (h, name) => h.hold?.kind === 'seat' && h.hold.on.name === name
