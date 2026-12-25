import { ramp } from '@hermretro/hermatic-engine/core/geometry'

// What the air hides and what it makes up. In fog there are boards, steps and lights that are not there, and
// some that are there cannot be seen. Only the water shows what is true.

/** How long the ring of the bell keeps a place clear, and how fast it goes out from it. */
const clear = { lasts: 20, speed: 300 }

/** How thick the fog lies over the land, 0 to 1. Rain is grey as well, but it washes everything clean. */
export const fogOver = (land) => land.state.fog ?? 0

/** Whether there is fog enough for things that are not there. */
export const foggy = (land) => fogOver(land) > 0.55

/** The bell has rung at `x`: a hole opens in the fog and grows, and nothing false stands in it. */
export function clearAway(land, w, x) {
  land.state.cleared = { x, at: w.time }
}

/** How far the hole reaches that the bell has made, in pixels to each side, and where; or null. */
export function clearing(land, w) {
  const { cleared } = land.state
  if (!cleared || w.time - cleared.at > clear.lasts) return null
  return { x: cleared.x, reach: (w.time - cleared.at) * clear.speed }
}

/** Whether what is false can be there now, at this place. */
export function lies(land, w, x) {
  if (!foggy(land)) return false
  const hole = clearing(land, w)
  return !hole || Math.abs(x - hole.x) > hole.reach
}

/** While her reflection hangs on a hook in the cloakroom, what is not there bears her. */
export const unmirrored = (land) => !!land.state.unmirrored

/** From dusk to dawn the small lights are out, and in fog at any hour. */
export const dusky = (land, w) => w.hour() >= 17.2 || w.hour() < 6 || foggy(land)

// It looks at the sky once for everybody.
const kind = {
  always: true,
  start: (it, w) => look(it, w),
  step: look,
}
function look({ land }, w) {
  land.state.fog = ramp(w.sky.at(w.hero?.x ?? 0).fog, 0.4, 0.85)
}
export const weatherEye = { kind, id: 'weather-eye', x: -5600, y: 132 }
