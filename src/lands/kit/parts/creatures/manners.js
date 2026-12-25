import { being, beat, startling, pleases, blinks as blinking } from './being.js'
import { stand, bring, walkTo, face } from '../../steer.js'

// What every animal does besides its own business. It looks up once when something was done, falls silent
// before something large, sleeps at its hours, and comes a little nearer to whoever sits still.
//
// Every one of them takes these options as well:
//   naps    the hours it sleeps, `[22, 6]`. Noise, a bell or its tune wakes it for a while
//   minds   false for one that has a part to play and must not be held up by any of this

// How long it looks up, and how much of that is the little hop at the start.
const looks = 1.5
const hops = 0.26
// How long it stays awake once something has woken it.
const wakeful = 20

const between = (hour, [from, to]) => (from < to ? hour >= from && hour < to : hour >= from || hour < to)

// Whoever has no clock never sleeps.
function tired(it, w) {
  const naps = it.naps ?? it.kind.naps
  if (!naps || it.woken > 0 || it.fear > 0.1) return false
  const hour = w.hour?.()
  return hour !== undefined && between(hour, naps)
}

function heed(it, { name, x, seconds = 6 }) {
  if (name === 'done') {
    if (it.awe > 0) return
    it.awe = looks
  } else it.hushed = Math.max(it.hushed, seconds)
  if (it.under) face(it, x)
}

// It stays where it is, on whatever carries it.
function pause(it, w, dt) {
  it.pace = 0
  if (it.under && !it.afloat) bring(w, it, () => stand(w, it, dt))
}

/**
 * An animal's kind: a `being` with manners. Beside the hooks of a being it takes `naps`, hours to sleep,
 * `dozes(it, w, dt)`, what it does then if it is more than standing still, and `holds(it)`, whether it can
 * stop right now; by itself that is whenever something carries it.
 */
export function animal(name, hooks) {
  const { start, step, hear, paint, hum, dozes = pause, holds = (it) => !!it.under, ...rest } = hooks
  const kind = being(name, {
    ...rest,
    animal: true,
    start(it, w) {
      it.awe = it.hushed = it.woken = 0
      it.dreams = false
      start?.(it, w)
    },
    hear(it, w, call) {
      if (call.name === 'done' || call.name === 'hush') {
        if (it.minds !== false) heed(it, call)
        return
      }
      if (it.dreams) {
        if (!startling.has(call.name) && call.name !== 'bell' && !pleases(it, call.name)) return
        it.woken = wakeful
        it.dreams = false
      }
      hear?.(it, w, call)
    },
    step(it, w, dt) {
      it.awe = Math.max(0, it.awe - dt)
      it.hushed = Math.max(0, it.hushed - dt)
      it.woken = Math.max(0, it.woken - dt)
      if (it.fear > 0.6) it.woken = wakeful
      if (beat(it, w)) it.dreams = tired(it, w)
      if (!holds(it)) step(it, w, dt)
      else if (it.awe > 0 || it.hushed > 0) pause(it, w, dt)
      else if (it.dreams) dozes(it, w, dt)
      else step(it, w, dt)
    },
    ...(hum && { hum: (it, w) => (it.hushed > 0 || it.dreams ? null : hum(it, w)) }),
    paint(it, b, w, t) {
      const u = (looks - it.awe) / hops
      const hop = it.awe > 0 && u < 1 && !w.reduced && holds(it) && w.hero.ground !== it
      if (!hop) return paint(it, b, w, t)
      const { y } = it
      it.y -= Math.round(4 * Math.sin(u * Math.PI))
      paint(it, b, w, t)
      it.y = y
    },
  })
  // Something was finished beside it, at `x`.
  kind.regard = (it, w, x) => !it.away && it.minds !== false && heed(it, { name: 'done', x })
  return kind
}

/** Whether the eyes are shut: for a moment, or for the night. One eye opens for whatever was done. */
export const blinks = (it, t, every) => it.awe <= 0 && (it.dreams || blinking(it, t, every))

/**
 * Lets every animal within `range` of a place fall silent and look there for some seconds: call it just
 * before something very large passes behind the picture. It is for ears only
 * and makes no sound of its own.
 */
export function hush(w, { x, y, range = 900, seconds = 6 }) {
  for (const it of w.awake)
    if (it.kind.animal && Math.hypot(it.x - x, it.y - y) < range)
      it.kind.hear(it, w, { name: 'hush', x, y, seconds })
}

const guests = new WeakMap()

/**
 * Walks an animal to whoever sits still, to 40 px and no nearer, one after the other and each to a place of
 * its own. True while it is a guest.
 */
export function visit(it, w, dt, speed = 24) {
  if (!guests.has(w)) guests.set(w, new Set())
  const list = guests.get(w)
  if (w.quiet < 1) list.clear()
  const h = w.hero
  if (w.quiet < 1 || Math.abs(h.y - it.y) > 40) return false
  if (!list.has(it)) {
    if (it.gap > 210 || [...list].some((one) => !one.seated)) return false
    it.seated = false
    it.side = it.x < h.x ? -1 : 1
    list.add(it)
  }
  const place = [...list].filter((one) => one.side === it.side).indexOf(it)
  const goal = h.x + it.side * (40 + place * 20)
  // Whoever lives nearer than that stays where it is.
  const close = Math.abs(it.x - h.x) <= Math.abs(goal - h.x)
  it.pace = speed
  if (!close && !walkTo(w, it, goal, speed, dt, 2, 18) && !it.stopped) return true
  it.pace = 0
  it.seated = true
  face(it, h.x)
  return true
}
