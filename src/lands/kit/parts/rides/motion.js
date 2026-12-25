import { fits, footingAt, stature } from '../../body.js'
import { footAt } from './path.js'

// How a ride moves along its line, and how she gets into it.
export const hop = 0.3

/** Long rides grow fast: a short one takes about two seconds, two thousand pixels about five. */
export const topSpeed = (length) => Math.max(120, Math.min(620, (1.22 * length) / (1.3 + length / 520)))

// Puts the vehicle where the line says. Its load comes along.
export function settle(it, w) {
  const at = it.line.at(it.s)
  it.tx = at.tx
  it.ty = at.ty
  const x = at.x + it.dx
  const y = at.y + it.dy
  if (w) return w.glide(it, x, y)
  it.x = x
  it.y = y
}

export const farEnd = (it) => (it.s > it.line.length / 2 ? 1 : 0)

// Empty, it runs to a place on its line by itself.
export function send(it, s) {
  if (it.trip || it.art.rooted) return
  it.bound = s
  it.leaving = true
}

/** Sends an empty ride to one of its ends, 0 or 1. It comes in under two seconds. */
export const summon = (it, which) => send(it, which * it.line.length)

// One step along the line: gather speed, and slow into the stop. True once it is there.
export function advance(it, dt, top, push, goal = it.way > 0 ? it.line.length : 0) {
  const left = Math.abs(goal - it.s)
  const brake = Math.max(300, top * 2.6)
  const limit = Math.min(top, Math.sqrt(2 * brake * left) + 14)
  it.v = it.v < limit ? Math.min(limit, it.v + push * dt) : Math.max(limit, it.v - brake * 1.3 * dt)
  const gone = Math.min(left, it.v * dt)
  it.s += it.way * gone
  it.travel += it.way * gone
  return left - gone < 0.4
}

/**
 * What a ride calls out, for everything that listens: when it leaves, when it stops and, with
 * `every`, each time it has gone so many pixels more. `calls: 'bell'` or `{ name, every, range }`.
 */
export function callOut(it, w) {
  const calls = it.calls ?? it.art.calls
  if (!calls) return
  const { name, range } = typeof calls === 'string' ? { name: calls } : calls
  it.called = Math.abs(it.travel)
  w.call(name, it.x, it.y - it.h / 2, it, range)
}

export function clatter(art, it, w) {
  const { every } = it.calls ?? art.calls ?? {}
  if (every && Math.abs(Math.abs(it.travel) - it.called) >= every) callOut(it, w)
  if (!art.run) return
  const beat = Math.floor(it.travel / (art.stride ?? 40))
  if (beat === it.beat) return
  it.beat = beat
  const sound = typeof art.run === 'function' ? art.run(it) : art.run
  w.noise(sound, it.x, it.y, { speed: Math.min(1, it.v / it.fast) })
}

export const loadOf = (it, w) =>
  it.straps?.[0]?.has ?? (it.art.deck && w.awake.find((one) => one.under === it))
export const stopsOf = (it) => [...it.ends, ...it.halts]

// From one footing to the next in a small arc.
export function leap(h, trip, x, y) {
  const u = Math.min(1, trip.spent / hop)
  const rise = Math.max(8, Math.min(30, 10 + (trip.y - y) * 0.2))
  h.x = trip.x + (x - trip.x) * u
  h.y = trip.y + (y - trip.y) * u - rise * 4 * u * (1 - u)
  if (Math.abs(x - trip.x) > 4) h.dir = Math.sign(x - trip.x)
  h.vx = h.vy = 0
  return u === 1
}

/** Gives her into the hands of whatever carries her. `trip.step(h, input, dt)` has her from now on. */
export function mount(h, trip) {
  Object.assign(h, { ride: trip, ground: null, hold: null, low: false, swimming: false })
  h.vx = h.vy = h.buffer = h.sit = h.coyote = 0
  // Being wound back leads here and no farther.
  h.trail = [{ x: h.x, y: h.y, dir: h.dir, steady: true, turned: h.turned }]
}

/** The first place so many pixels beside `x, y` where she can stand upright, or null. */
export function standBy(w, h, x, y, sides) {
  for (const dx of sides) {
    const u = Math.round(x + dx)
    const v = footAt(w, u, y, 24)
    if (v !== null && fits(w, h, u, v, stature)) return { x: u, y: v }
  }
  return null
}

/** Puts her on her own feet again. */
export function stand(w, h, { x, y }) {
  h.ride = null
  h.x = x
  h.y = h.lastFloor = y
  h.vx = h.vy = 0
  h.low = false
  h.landing = 0.08
  h.trail = []
  h.ground = footingAt(w, h, x, y)
}
