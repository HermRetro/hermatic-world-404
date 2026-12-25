import { fits, heightOf, loosen } from '../body.js'
import { sense } from '../sense.js'

// So far aside she is moved for a little more room.
const nudges = [
  [0, 0],
  [0, 1],
  [0, -1],
  [0, 3],
  [0, -3],
  [2, 0],
  [-2, 0],
  [4, 0],
  [-4, 0],
]

/** Who falls which way. */
export function turning(w) {
  /**
   * Turns a body over, so that it falls the other way from now on: her, a load, an animal. Without `on` it
   * takes the other side, whichever that is. It takes up the same room as before; what she carries is turned
   * with her and so keeps its difference from her. False if it was like that already.
   *
   * She is freed from whatever is in her way then. With `room` she only turns where there is room for her, a
   * few pixels aside at most, and the answer is false where there is none. `y` puts her feet somewhere else.
   *
   * @param {any} it
   * @param {boolean} [on]
   * @param {{ room?: boolean, y?: number }} [options]
   */
  w.turn = (it, on = !it.turned, { room = false, y } = {}) => {
    if (!!it.turned === !!on) return false
    if (it === w.hero) return over(it, !!on, room, y)
    it.under = null
    it.leanA = it.leanB = 0
    it.turned = !!on
    return true
  }

  function over(h, on, room, y = h.y - sense(h) * heightOf(w, h)) {
    h.turned = on
    if (room) {
      const free = nudges.find(([dx, dy]) => fits(w, h, Math.round(h.x) + dx, Math.round(y) + dy))
      if (!free) {
        h.turned = !on
        return false
      }
      h.x += free[0]
      y += free[1]
    }
    h.y = h.lastFloor = y
    h.ground = h.hold = null
    if (w.carried) w.turn(w.carried, on)
    if (!room) loosen(w, h)
    return true
  }
}
