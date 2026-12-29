import { integrate } from '@hermretro/hermatic-engine/physics/collision'
import { ascents } from './routes.js'

// The coordinates of a climb belong to the lower road, even for someone
// coming down from the sky. Keep saved feet on the actual landings.
export function foothold(site, save, x) {
  const route = ascents.find((r) => r.bottom.site === site && r.name === save.trail)
  if (!route || !Number.isFinite(x)) return
  if (save.foot === 'lookout' && x >= route.lookout.left && x <= route.lookout.right)
    return route.lookout
  if (save.foot === 'perch' && Number.isInteger(save.rest) && Math.abs(x - route.bottom.x) <= 140) {
    // Moved branches can leave the old x in thin air. The walker clamps
    // the boots onto this shelf. Retired upper steps use the last rest.
    return route.perches[save.rest] ?? (save.rest >= route.ledges.length ? route.ledges.at(-1) : null)
  }
  // The old lines used absolute heights. Both mouths moved with the
  // terrain, by up to one step. Allow that at either end of the old line.
  if (
    save.foot === 'grip' &&
    Number.isFinite(save.y) &&
    Math.abs(x - route.bottom.x) <= 26 &&
    save.y >= route.cap.top - 50 &&
    save.y <= route.bottom.y + 50
  )
    return (
      route.ledges.findLast((l) => l.top >= save.y && x >= l.left && x <= l.right) ?? route.ledges[0]
    )
}

export function atOpening(stop, x) {
  const r = stop.climb
  if (stop === r.top) return Math.abs(x - stop.x) <= stop.opening
  const first = r.ledges[0]
  return x >= first.left + 7 && x <= first.right - 7
}

// Put the feet just below this one-way surface. Gravity and steering
// still apply, and the next surface always catches a held Down key.
export function drop(h) {
  h.ground = null
  h.buffer = h.coyote = h.landing = 0
  h.y++
}

export function descend(g, route) {
  const h = g.hero
  g.checkpoint = { ground: h.ground, x: h.x }
  g.climb = route
  g.site = route.bottom.site
  g.trail = route.name
  h.x -= route.dx
  h.y = h.lastFloor = route.cap.top
  drop(h)
}

export function climb(g, input, dt, movement) {
  const { hero: h, climb: r } = g
  const { bottom, top, lookout } = r
  const previous = h.ground
  if (input.drop && !input.jump && previous?.id === 'perch') drop(h)
  const x = h.x
  // Wide shelves overhang the climb by a few pixels. A boot on that
  // rim is still inside the shaft. Only the open arch and jumps over
  // the lookout itself have room to travel farther sideways.
  const edge = lookout.resting.top
  const inArch = h.y <= edge && h.y > edge - 94
  const onWalk = previous === lookout || (!previous && x >= lookout.left && x <= lookout.right)
  // Take the current only on an intentional jump, including a press
  // buffered just before landing. A released key cannot cut the impulse
  // short, but both directions stay steerable throughout the flight.
  if (h.ground?.lift && (input.jump || h.buffer > dt)) {
    h.lifting = true
    movement = { ...movement, jumpSpeed: Math.sqrt(2 * movement.gravity * (h.ground.lift + 18)) }
  }
  if (h.lifting) input = { ...input, held: true }
  integrate(h, input, dt, r.geometry, inArch || onWalk ? r.reach : r, null, movement)
  if (h.vy >= 0) h.lifting = false
  g.stride += Math.abs(h.x - x)
  if (h.ground === bottom.ground) return bottom
  if (h.ground === r.cap) return top
  if (previous && !h.ground && h.vy < 0) return 'jump'
  if (h.ground && previous !== h.ground) return 'land'
}
