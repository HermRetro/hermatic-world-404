import { floorAt } from '../../../trails/atlas.js'

// What several secrets of the road ask about her and the hour.

/** The floor of the road there, or of another trail. */
export const at = (x, trail) => Math.round(floorAt(x, trail))

/** On her feet and quite still. */
export const stands = (h) => !!h.ground && !h.vx && !h.vy && !h.ride && !h.hold

/** She has been sitting for a moment. */
export const sits = (h) => h.sit > 0.4

/** Within so many pixels to the sides and up or down of a place. */
export const near = (h, x, y, wide, high = 40) => Math.abs(h.x - x) < wide && Math.abs(h.y - y) < high

/** Whether the hour lies between two, also over midnight. */
export const between = (w, from, to) => {
  const hour = w.hour()
  return from < to ? hour >= from && hour < to : hour >= from || hour < to
}

/** From dusk to dawn. */
export const night = (w) => between(w, 20, 5.5)
export const clear = (w) => ['clear', 'stars', 'wind'].includes(w.weather())
export const foggy = (w) => w.weather() === 'fog'

/** A value from 0 to 1 that goes up while something holds and down when it does not. */
export const eased = (value, on, dt, seconds = 1) =>
  Math.max(0, Math.min(1, value + ((on ? 1 : -1) * dt) / seconds))
