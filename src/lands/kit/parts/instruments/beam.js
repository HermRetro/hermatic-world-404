import { trace, struck, holds, headingOf } from './ray.js'
import { drawBeam } from './shaft.js'

// A beam is a thing of its own: it reaches far beyond the ring it comes from and must be seen
// and felt there, also when the ring itself is long out of sight.
const every = 12
const pace = 1500

// Falls on whatever lies in it, once, and lets it know when it has gone on.
function wake(it, w) {
  const now = new Set(struck(w, it))
  for (const other of now)
    if (!it.touched.has(other))
      other.kind.hear(other, w, { name: 'beam', x: other.x, y: other.y, by: it.of })
  it.touched = now
}

// The place of a thing is what decides whether it is in the picture, so it covers all of the beam.
function span(it) {
  const { dx, dy } = it.heading
  const side = it.wide / 2
  const [fx, fy] = [it.from.x + dx * it.reach, it.from.y + dy * it.reach]
  it.x = (it.from.x + fx) / 2
  it.w = Math.abs(fx - it.from.x) + 2 * side
  it.y = Math.max(it.from.y, fy) + side
  it.h = Math.abs(fy - it.from.y) + 2 * side
}

const beams = {
  always: true,
  layer: 6,
  start(it) {
    it.touched = new Set()
    it.reach = it.run = it.level = 0
    it.end = null
    it.wait = 0
    it.on = false
  },
  step(it, w, dt) {
    if (it.of?.gone) return void w.remove(it)
    it.level += Math.max(-dt * 5, Math.min(dt * 5, (it.on ? 1 : 0) - it.level))
    if (!it.on) {
      if (!it.level) it.run = 0
      if (it.touched.size) it.touched.clear()
      return
    }
    const moved = it.moved
    if (moved || --it.wait <= 0) {
      it.moved = false
      it.wait = every
      Object.assign(it, trace(w, it))
      span(it)
    }
    it.run = Math.min(it.reach, w.reduced ? it.reach : it.run + pace * dt)
    // Sweeping past is not falling on: it wakes only where it comes to rest.
    if (it.sweeps) it.touched.clear()
    else if (it.wait === every || it.run < it.reach) wake(it, w)
  },
  // Round lights in a row, hardly wider than the beam, so that nothing beside it is lit.
  light(it) {
    if (!it.on || it.run < 8) return null
    const radius = Math.max(20, it.wide / 2)
    const lights = []
    for (let s = radius / 2; ; s += radius) {
      const along = Math.min(s, it.run - 4)
      const { x, y } = it.from
      lights.push({ x: x + it.heading.dx * along, y: y + it.heading.dy * along, radius, beam: it })
      if (along < s) return lights
    }
  },
  paint(it, b, w, t) {
    if (it.level > 0.02) drawBeam(b, it, w, t)
  },
}

/**
 * Sends a beam out of anything: a lens, a mirror, a lamp with a shade. Give it to `w.add` or put it
 * among a land's things.
 *
 * - `of` the thing it comes from, which it never falls on
 * - `aim` 'left', 'right', 'up', 'down', degrees (0 to the right, 90 down) or `[dx, dy]` in squares
 * - `wide` in pixels, `long` the farthest it reaches, in squares
 * - `stops` 'rock' lets it pass solid things that move; `rock(x, y, w)` answers for the ground instead of
 *   the plane
 * - `tone` 'lamp' or 'evening'
 *
 * `turnBeam` aims it anew, and it shines while `it.on` is true.
 */
export function beam({
  of = null,
  aim = 'right',
  wide = 24,
  long = 100,
  stops = 'all',
  rock = null,
  ...more
}) {
  const { x, y } = more
  return {
    kind: beams,
    of,
    wide,
    long,
    stops,
    rock,
    from: { x, y },
    heading: headingOf(aim),
    tone: 'lamp',
    ...more,
  }
}

/** Moves or turns a beam. While `sweeps` is true it wakes nothing on its way. */
export function turnBeam(it, x, y, degrees, sweeps = false) {
  if (it.from.x === x && it.from.y === y && it.heading.degrees === degrees && it.sweeps === sweeps)
    return
  it.from = { x, y }
  it.heading = headingOf(degrees)
  it.sweeps = sweeps
  it.moved = true
}

/** The beam that lies over a place in the world, if there is one. */
export const beamAt = (w, x, y) =>
  w.awake.find((it) => it.kind === beams && it.on && holds(it, x, y)) ?? null
