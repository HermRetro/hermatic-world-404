import { floorsAt } from '../../floors.js'
import { groundAt, sees } from '../../steer.js'

// Where a flock wants to be. A place is `{ x, y, on, it }`: the middle of where they sit, what carries them
// there, and the thing they stay with when it moves. `her` marks a place beside herself.

const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

/** The light of a thing, if it is one that moths may sit on. Nobody sits on a flame. */
function shineOf(it, w) {
  if (it.gone || it.netted || it.kind.animal || !it.kind.light || !w.here(it)) return null
  const light = [it.kind.light(it, w)].flat()[0]
  return light && !light.hot ? light : null
}
const onLamp = (it, light) => ({ x: light.x, y: light.y, on: null, it })

// They leave a lamp for a lantern that is carried past, and stay with that one wherever it goes. When their
// light goes out they look for the nearest, and after a bell for the one nearest to home.
function lampFor(it, w) {
  const from = it.bell > 0 ? { x: it.homeX, y: it.homeY } : it
  const held = w.carried && shineOf(w.carried, w)
  const now = it.place?.it
  const stays = now && shineOf(now, w)
  if (held && now !== w.carried && !(stays && now.what) && apart(held, it) < it.lure)
    return onLamp(w.carried, held)
  if (stays && !(it.bell > 0)) return onLamp(now, stays)
  let best = null
  for (const other of w.awake) {
    const light = other !== w.carried && shineOf(other, w)
    if (!light || apart(light, from) > it.near) continue
    if (!best || apart(light, from) < apart(best, from)) best = onLamp(other, light)
  }
  return best
}

function herself(it, w) {
  const h = w.hero
  if (h.ride || h.swimming || Math.hypot(h.x - it.homeX, h.y - it.homeY) > it.near) return null
  return { x: h.x, y: h.y, on: h.ground?.land ? h.ground : null, it: h, her: true }
}

function thing(it, w) {
  const name = it.goal
  const found = w.awake.find((one) => one.land === it.land && !one.gone && one.name === name)
  if (!found || !w.meets(found) || apart(found, it) > it.near) return null
  return { x: found.x, y: found.y, on: found.under?.land ? found.under : null, it: found }
}

/** @param {any} it @param {any} place */
const at = (it, [dx, dy]) => ({ x: it.homeX + dx, y: it.homeY + dy, on: null, it: null })

/** Where they live between times, or null if that is somewhere out of sight. */
export const homeOf = (it) => it.home && at(it, it.home === true ? [0, 0] : it.home)

/** What draws them right now: a place, or null when there is none. */
export function goalOf(it, w) {
  const { goal } = it
  if (!goal) return null
  if (goal === 'her') return herself(it, w)
  if (goal === 'lamp') return lampFor(it, w)
  if (typeof goal === 'function') return goal(it, w) ?? null
  return Array.isArray(goal) ? at(it, goal) : thing(it, w)
}

/** Lets a place move along with what it belongs to. False once that is gone. */
export function follow(it, w) {
  const { place } = it
  if (!place.it) return true
  if (it.goal === 'lamp') {
    const light = shineOf(place.it, w)
    if (!light) return false
    place.x = light.x
    place.y = light.y
    return true
  }
  if (place.it.gone) return false
  place.x = place.it.x + (place.dx ?? 0)
  place.y = place.it.y + (place.dy ?? 0)
  return true
}

/** How high a small foot sits at `x`, on whatever is there, or null. */
export function perchAt(w, x, y, on) {
  if (on?.kind.floor) return on.kind.floor(on, x, w)
  for (const b of w.boxes)
    if (b.thing === on && x > b.left + 2 && x < b.right - 2 && Math.abs(b.top - y) < 20) return b.top
  if (on) return null
  for (const floor of floorsAt(w, x)) if (Math.abs(floor.y - y) < 20) return floor.y
  return groundAt(w, x, y, 20)
}

/**
 * The way to a place round the corners in `it.ways`, each of them a point `[dx, dy]` from home where the
 * flock may turn. Without them they fly straight there, behind the scenery if need be.
 */
export function wayTo(it, w, place) {
  if (!it.ways || sees(w, it.x, it.y, place.x, place.y)) return []
  const corners = it.ways.map(([dx, dy]) => ({
    x: it.homeX + dx,
    y: it.homeY + dy,
    far: Infinity,
    next: null,
  }))
  const open = []
  for (const one of corners)
    if (sees(w, one.x, one.y, place.x, place.y)) {
      one.far = apart(one, place)
      open.push(one)
    }
  while (open.length) {
    const one = open.splice(
      open.reduce((least, c, i) => (c.far < open[least].far ? i : least), 0),
      1,
    )[0]
    for (const other of corners) {
      const far = one.far + apart(one, other)
      if (far >= other.far || !sees(w, one.x, one.y, other.x, other.y)) continue
      other.far = far
      other.next = one
      open.push(other)
    }
  }
  let first = null
  for (const one of corners) {
    if (one.far === Infinity || !sees(w, it.x, it.y, one.x, one.y)) continue
    if (!first || one.far + apart(one, it) < first.far + apart(first, it)) first = one
  }
  const way = []
  for (let one = first; one; one = one.next) way.push(one)
  return way
}
