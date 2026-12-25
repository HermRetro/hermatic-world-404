import { houseOf, running } from './house.js'

// The whole house answers when a mark moves: its lamps sink, its wheels turn a little, whatever hangs begins to
// swing. Everything that does so asks here how strongly the water runs, and how much of it has run by now.
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u))
// The new water after the great wheel has turned goes through every pipe at once.
const flood = 5

/** Since when water is on its way and for how long, or null while the house lies still. */
export function stream(land) {
  const { busy, last } = houseOf(land)
  const one = busy?.flows ? busy : last
  const { fresh } = land.state
  if (fresh && (!one || fresh > one.flows)) return { at: fresh, long: flood, great: true }
  return one ? { at: one.flows, long: one.late + running, great: false } : null
}

/** How strongly it runs, 0 to 1, for a place it reaches `after` so many seconds. */
export function pulse(land, w, after = 0) {
  const one = stream(land)
  if (!one) return 0
  const age = w.time - one.at - after
  return age < 0 ? 0 : Math.min(smooth(age / 0.9), 1 - smooth((age - one.long) / 1.6))
}

/** How far it has come, 0 before and 1 from then on. */
export function gone(land, w, after = 0) {
  const one = stream(land)
  return one ? smooth((w.time - one.at - after) / one.long) : 1
}

/** The seconds the great wheel strains, 0 to 1: everything in the house holds its breath. */
export const held = (rod) => {
  if (!rod || rod.since === null || rod.since === undefined) return 0
  const { age = 0 } = rod
  return Math.min(smooth((age - 9.8) / 0.8), 1 - smooth((age - 14.4) / 1.2))
}
