import { size } from '../../kit/tiles.js'
import { swing } from '../../kit/parts/movers/swing.js'

// A chain with a knot, rolled up under the roof. When its signal comes it runs down, and then it swings.
const [rolled, runs] = [size, 90]
const { kind: hangs, ...hung } = swing({ style: 'iron' })

const kind = {
  ...hangs,
  start(it, w) {
    it.long = w.meets(it) ? it.full : rolled
    hangs.start(it, w)
  },
  step(it, w, dt) {
    if (w.meets(it) && it.long < it.full) {
      const link = Math.floor(it.long / 16)
      it.long = Math.min(it.full, it.long + runs * dt)
      if (Math.floor(it.long / 16) !== link) w.noise('chain', it.x, it.y, { volume: 0.55 })
    }
    hangs.step(it, w, dt)
  },
}

/** `long` squares it hangs down once `when` holds. */
export const lowered = ({ long, ...options }) => ({ ...hung, kind, full: long * size, ...options })
