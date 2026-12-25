import { floorAt } from '../../../trails/atlas.js'
import { done } from '../../kit/parts/finds/done.js'
import { places } from './places.js'

// What all eight have in common: something fills the road from a gap at its foot, through which only a loose
// square slips, up to a height she cannot reach. From the far side she can open it, once and for good.
const step = 4
/** What a loose square needs. She needs 20 even on her knees. */
export const gap = 16
const R = Math.round

/** The ground of the road there, as her feet find it. */
export const ground = (x) => R(floorAt(x))

// The solid part, a strip for every few pixels, because the road under it goes up and down. A square lies on
// the highest ground beneath it, so that is what its gap is counted from.
function strips({ left, right }, tall) {
  const list = []
  for (let x = left; x < right; x += step) {
    const to = Math.min(x + step, right)
    let highest = Infinity
    for (let u = x - gap; u <= to + gap; u++) highest = Math.min(highest, ground(u))
    list.push({ left: x, right: to, top: Math.min(ground(x), ground(to)) - tall, bottom: highest - gap })
  }
  return list
}

// On a steep piece of road there is more room under it, but she never crawls into something that is shut.
function stop(it, h) {
  const half = it.w / 2 + 6
  const off = h.x - it.x
  if (it.since !== null || h.ride || Math.abs(off) >= half || Math.abs(h.y - ground(h.x)) > gap) return
  h.x = it.x + (Math.sign(off) || 1) * half
  h.vx = 0
}

const opening = (it) => it.since !== null && it.since < it.lasts

/**
 * How far it is open, 0 to 1. With reduced motion it does not run, it stands still in three places on the way.
 */
export function pose(it, w) {
  if (it.since === null) return 0
  const u = Math.min(1, it.since / it.lasts)
  return w.reduced ? Math.floor(u * 4) / 4 : u
}

/**
 * One of the eight, by its name in `places`.
 *
 * - `tall` how high it is solid
 * - `lasts` seconds from her act until the way is free
 * - `start`, `step`, `push`, `hear`, `light` as for any thing
 * - `opens(it, w)` every step while it gives way, `freed(it, w)` once, when the way is free
 * - `paint(it, b, w, t, u)`, `near` with `u` how far it is open
 * - `after(it, shut)` boxes that are there once it is open; `shut` are those that were there before
 *
 * @param {Record<string, any>} options
 */
export function block({ id, tall, lasts, layer = -1, ...own }) {
  const { left, right } = places[id]
  const x = (left + right) / 2
  const shut = strips(places[id], tall)
  const kind = {
    ...own,
    layer,
    name: 'block',
    mark: (it) => (it.since === null ? 'bar' : null),
    start(it, w) {
      it.since = w.kept(it) ? Infinity : null
      own.start?.(it, w)
    },
    box: (it) => (it.since === null || opening(it) ? shut : (own.after?.(it, shut) ?? null)),
    step(it, w, dt) {
      if (opening(it)) {
        it.since += dt
        own.opens?.(it, w)
        if (it.since >= lasts) {
          it.since = Infinity
          done(w, it)
          own.freed?.(it, w)
        }
      }
      own.step?.(it, w, dt)
    },
    push(it, w, h, input, dt) {
      stop(it, h)
      own.push?.(it, w, h, input, dt)
    },
    // Over the old cliffs and arches: whatever fell on the road lies before them.
    paint: undefined,
    atop: (it, b, w, t) => own.paint(it, b, w, t, pose(it, w)),
    near: own.near && ((it, b, w, t) => own.near(it, b, w, t, pose(it, w))),
  }
  return { kind, id, x, y: ground(x), w: right - left, h: tall, lasts }
}

/** One of the eight as it stands on the road. */
export const blockOf = (w, id) => w.lands.get('road').things.find((it) => it.name === id)

/** She has done what opens it. False if that had been done before. */
export function open(w, id) {
  const it = blockOf(w, id)
  if (it.since !== null) return false
  it.since = 0
  return true
}

/** Whether nobody has begun to open it. */
export const isShut = (w, id) => blockOf(w, id).since === null
