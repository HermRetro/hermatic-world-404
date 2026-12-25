// How long she has touched nothing at all. Much on this sheet only happens then: nobody says so, but whoever
// puts the keys away for a while sees that something goes on without her.
import { corner } from '../../look/places.js'

const kind = {
  always: true,
  start(it) {
    it.at = null
    it.land.state.idle = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const { state } = it.land
    const same = h && it.at?.x === h.x && it.at.y === h.y
    state.idle = same && h.ground && !h.ride && !h.old ? state.idle + dt : 0
    if (h) it.at = { x: h.x, y: h.y }
  },
}

/** `land.state.idle` in seconds. Stands before everybody who asks for it. */
export const stillness = { kind, id: 'stillness', free: true, x: corner[0], y: corner[1] }
