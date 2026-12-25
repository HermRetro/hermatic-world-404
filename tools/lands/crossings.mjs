// Every way out of one land into another, and where she stands on each side of it.
import { size } from '../../src/lands/kit/tiles.js'
import { passages, rides } from './agreed.mjs'

// A step or two inside of an opening. The land on the left of it, or above, is named first.
const inside = ({ x, floor, y, from, to }, n) =>
  x === undefined ? [(from + to) / 2, y + (n ? 2 * size : -size)] : [x + (n ? 1.5 : -1.5) * size, floor]

/**
 * `{ name, ends: [[land, x, y], [land, x, y]], needs, back }`: from the first end to the second once she has all it
 * needs, and the other way with all of `back`, if there is that.
 */
export const crossings = [
  ...rides,
  ...passages
    .filter(({ lands }) => lands.every(Boolean))
    .map((one) => ({ ends: one.lands.map((id, n) => [id, ...inside(one, n)]), back: [] })),
]

/** Every way into a land from another: `{ name, from, needs, x, y }`, those from the old road first. */
export function entrances(id, among = crossings) {
  const into = (name, from, [land, x, y], needs) =>
    needs && land === id ? [{ name: name ?? 'the way from ' + from[0], from, needs, x, y }] : []
  const list = among.flatMap(({ name, ends: [here, there], needs = [], back }) => [
    ...into(name, here, there, needs),
    ...into(name, there, here, back),
  ])
  const near = ({ from }) => (from[0] === 'road' ? 0 : 1)
  return list.sort((a, b) => near(a) - near(b))
}
