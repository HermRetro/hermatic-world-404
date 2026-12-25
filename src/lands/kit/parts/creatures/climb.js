import { mood, since, luck, beat } from './being.js'
import { bring, face, groundAt, heave, stride } from '../../steer.js'

// How a goat gets about on a way of its own: from one place to the next, by walking as far as the ground
// goes and then in one leap, always in sight.

// How much lower its back is when it lies.
export const low = 6

/** The places of its way, home first. Each is `[dx, dy]` or `{ at: [dx, dy] }` or `{ on: 'a thing' }`. */
export function placesOf(it, w) {
  return [[0, 0], ...(it.path ?? [])].map((one) => {
    const place = Array.isArray(one) ? { at: one } : one
    const { on, at } = place
    if (on) {
      const thing = it.land.things.find((other) => other.name === on)
      return {
        ...place,
        get x() {
          return thing.x
        },
        get y() {
          return topOf(w, thing)
        },
      }
    }
    const x = it.homeX + at[0]
    const y = it.homeY + at[1]
    return { ...place, x, y: groundAt(w, x, y) ?? y }
  })
}

// Things may move, so their backs are looked up whenever somebody wants to stand there.
const topOf = (w, thing) => w.boxes.find((box) => box.thing === thing)?.top ?? thing.y - thing.h

/** The place nearest to a point, by number. */
export const placeBy = (it, x, y) =>
  it.places.reduce((best, p, i) => {
    const far = (one) => Math.hypot(one.x - x, one.y - y)
    return far(p) < far(it.places[best]) ? i : best
  }, 0)

/** Sends it to a place, one after the other along its way. */
export function send(it, goal) {
  it.bound = goal
  it.leg = null
  if (it.spot !== goal || !there(it)) mood(it, 'climb')
}

const there = (it) => {
  const { x, y } = it.places[it.spot]
  return Math.abs(it.x - x) < 6 && Math.abs(it.y - y) < 10
}

/** It thinks about somewhere else to stand, when it has stood long enough and nobody is on its back. */
export function ponder(it, w) {
  if (it.places.length < 2 || !beat(it, w) || w.load(it) > 0) return
  if (!there(it)) {
    // Wherever it was pushed or lured to, it finds its way back.
    if (since(it) < 4) return
    it.spot = placeBy(it, it.x, it.y)
    return send(it, it.spot)
  }
  const place = it.places[it.spot]
  if (place.sleeps && !it.rested && since(it) > 2.5) return mood(it, 'nap')
  if (since(it) < it.stays * (0.7 + luck(it) * 0.6)) return
  const last = it.places.length - 1
  if (it.spot === last) it.up = false
  if (it.spot === 0) it.up = true
  send(it, it.spot + (it.up ? 1 : -1))
}

/** On its way to the next place. */
export function climb(it, w, dt) {
  if (w.load(it) > 0) return
  // Between two places of the same height it walks, and then it is at neither of them for a while.
  if (there(it) && it.spot !== it.bound) it.leg ??= it.spot + Math.sign(it.bound - it.spot)
  const next = it.leg ?? it.spot
  const { x, y } = it.places[next]
  if (Math.abs(it.x - x) < 6 && Math.abs(it.y - y) < 10) {
    it.spot = next
    it.leg = null
    if (next === it.bound) return arrive(it)
    return
  }
  face(it, x)
  // It walks while the ground is of any use, looks, and jumps.
  const level = Math.abs(it.y - y) < 30
  if (level && !it.halted) {
    it.pace = 62
    const stop = bring(w, it, () =>
      stride(w, it, Math.sign(x - it.x) * Math.min(Math.abs(x - it.x), 62 * dt), 4),
    )
    if (!stop) return
  }
  it.pace = 0
  it.halted ??= it.clock
  if (it.clock - it.halted < 0.5) return
  it.halted = it.leg = null
  it.spot = next
  const far = Math.hypot(x - it.x, y - it.y)
  it.jump = { x: it.x, y: it.y, X: x, Y: y, time: 0.4 + far / 420, over: 16 + far * 0.08 }
  it.under = null
  w.noise('hop', it.x, it.y, { size: 2 })
  mood(it, 'leap')
}

function arrive(it) {
  it.halted = null
  it.rested = false
  const { face: way } = it.places[it.spot]
  if (way) it.dir = way
  mood(it, 'stand')
}

/** In the air. It meets nobody there: what is in its way it jumps in front of. */
export function soar(it, w) {
  const { x, y, X, Y, time, over } = it.jump
  const u = Math.min(1, since(it) / time)
  it.x = x + (X - x) * u
  it.y = y + (Y - y) * u - 4 * (over + Math.max(0, y - Y) * 0.12) * u * (1 - u)
  if (u < 1) return
  it.jump = null
  it.solid = false
  it.vy = 0
  w.noise('hooves', it.x, it.y)
  w.puff({ x: it.x, y: it.y, count: 5, wide: 8 })
  mood(it, 'climb')
}

/** Lies down or gets up by a pixel, with whoever stands on it. */
export function fold(it, w, lies) {
  const way = Math.sign((lies ? low : 0) - it.sunk)
  if (way && w.ticks % 5 === 0 && heave(w, it, -way)) it.sunk += way
}
