import { crouch, loosen, sense, stature } from '../body.js'

/** Who falls which way. */
export function turning(w) {
  /**
   * Turns a body over, so that it falls the other way from now on: her, a load, an animal. Without `on` it
   * takes the other side, whichever that is. It stays in the same place; what she carries is turned with
   * her and so keeps its difference from her. False if it was like that already.
   */
  w.turn = (it, on = !it.turned) => {
    if (!!it.turned === !!on) return false
    if (it === w.hero) {
      it.y -= sense(it) * (it.low ? crouch : stature)
      it.lastFloor = it.y
      it.ground = it.hold = null
      if (w.carried) w.turn(w.carried)
    } else settle(it)
    it.turned = !!on
    if (it === w.hero) loosen(w, it)
    return true
  }

  // What is heavy sinks to where two skins of water meet, is turned over there, sinks back and is turned
  // again. The second time it has found its place.
  function settle(it) {
    it.midway = !!it.wet && !it.kind.floats && w.time - (it.turnedAt ?? -9) < 0.3
    it.turnedAt = w.time
    it.under = null
    it.leanA = it.leanB = 0
  }
}
