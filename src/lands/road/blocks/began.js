import { places, rides } from './places.js'

const began = 'road/began'

/** Everything open, for tests and tools that only want to get along the road. */
export const allOpen = [
  began,
  ...Object.keys(places).map((id) => 'road/' + id),
  ...Object.keys(rides).map((name) => 'on:road/' + name),
]

/**
 * A game from before the road was shut anywhere: whatever she had come past in it is open for her. `seen` are
 * the save keys of the places she has seen, `main:14`. A new game has seen nothing yet, and nothing opens.
 */
export function begin(found, seen) {
  if (found.has(began)) return
  found.add(began)
  const columns = seen.filter((key) => key.startsWith('main:')).map((key) => Number(key.slice(5)))
  const east = Math.max(0, ...columns)
  const west = Math.min(0, ...columns)
  const past = (far) => (far > 0 ? east >= far : west <= far)
  for (const [id, { far }] of Object.entries(places)) if (past(far)) found.add('road/' + id)
  for (const [name, far] of Object.entries(rides)) if (past(far)) found.add('on:road/' + name)
}
