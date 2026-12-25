import { size } from '../tiles.js'
import { fits, footingAt } from '../body.js'

// Two places that look alike can lie behind one another. Where she crosses from one to the other she
// is moved, and everything that belongs to her moves in the same step, so that nobody can see it.

// What she may hold on to on the way: ropes are the same over there, the boat and the cable are her own.
const loose = new Set(['rope', 'boat', 'cable'])

/** Moves the `x` of everything given once, also where two lists hold the same thing. */
function move(dx, ...lists) {
  for (const one of new Set(lists.flat())) if (one) one.x += dx
}

export function shifting(w) {
  // How far she has been moved in this game, for whatever goes on without a break: sky, dust, mist.
  w.shifted = 0

  // What is hers, or rests on something that is.
  function comers(also) {
    const came = new Set(also)
    for (const it of w.awake)
      if (it === w.carried || (!it.gone && w.here(it) && it.kind.follows?.(it, w))) came.add(it)
    for (const it of w.awake)
      for (let at = it.under; at; at = at.under)
        if (came.has(at)) {
          came.add(it)
          break
        }
    return came
  }

  function all(h, dx, came) {
    move(dx, [h, h.firm, h.ladderStart, h.hold?.kind === 'rope' && h.hold], h.trail ?? [])
    move(dx, [...came])
    move(dx, w.rings, w.notes, w.noises, w.bits.list, [w.gaze])
  }

  function around(h) {
    w.waken(h)
    w.gather()
    w.kindle()
  }

  /**
   * Moves her and everything that is hers by `dx`, a multiple of 16 px: the camera with whatever way it
   * still has to go, her trail, the load, followers, bits, and what can be heard. Things named in `also`
   * come too: those of the land that lie loose about her, or the one she stands on. Call it from the
   * `step` of the land, never from that of a thing.
   *
   * It does not happen, and the answer is false, while a ride has her, while she hangs from something that
   * stays or is being wound back, and when the other place has no room or no ground for her.
   */
  w.shift = (dx, { also = [] } = {}) => {
    const h = w.hero
    if (dx % size) throw Error('A shift goes by whole squares, not by ' + dx + ' pixels')
    if (!dx || !h || h.ride || w.rewinding || (h.hold && !loose.has(h.hold.kind))) return false
    const came = comers(also)
    if (h.hold?.thing && !came.has(h.hold.thing)) return false
    const stood = !!h.ground
    all(h, dx, came)
    around(h)
    const [x, y] = [Math.round(h.x), Math.round(h.y)]
    const ground = stood ? footingAt(w, h, x, y) : null
    if (!fits(w, h, x, y) || (stood && !ground)) {
      all(h, -dx, came)
      around(h)
      return false
    }
    h.ground = ground
    w.gear.shift(dx, came)
    for (const it of came) it.kind.shifted?.(it, w, dx)
    w.shifted += dx
    const land = w.landOf(h.x, h.y - 8)
    if (land) land.shifted = (land.shifted ?? 0) + dx
    return true
  }
}
