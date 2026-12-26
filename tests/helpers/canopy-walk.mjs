import assert from 'node:assert/strict'
import canopy from '../../src/lands/canopy/index.js'
import { explore } from '../../tools/lands/explore.mjs'

export const x = (col) => canopy.at[0] + 16 * col + 8
export const y = (floor) => canopy.at[1] + 16 * floor

// Every place that wants something first, as the squares she would stand in: left, top, right, bottom. How the
// curtain is raised stands in canopy-puzzles-2.test.mjs.
export const shut = {
  'the room behind the Wind Door': [4, 25, 15, 28],
  'the top of Old Hollow, which is for the wind': [43, 1, 59, 6],
  'the ground the Hill lies on': [62, 11, 80, 13],
  'the hollow under her wing': [80, 12, 90, 15],
  // With the string beside it, whose middle is as high as she can tug it.
  'the highest nest, by the Great Bough or the wind': [126, 4, 147, 12],
  'the balcony and Dawn Perch, by the bench': [159, 7, 187, 24],
  "the finches' cellar": [94, 39, 103, 42],
}
// Squares that could hold her and lie where nobody is meant to come: outside the leaves
// and in a crack of the bark. Where the goat stands she stands on its back.
const nobodys = [
  [184, 0, 199, 6],
  [186, 21, 186, 21],
  [111, 11, 111, 11],
]
const within = ([l, t, r, b], c, line) => c >= l && c <= r && line >= t && line <= b
/** Which of the shut places nobody got to, and what else was not reached. */
export function unreached({ goal, reached, brushed }) {
  const names = new Set()
  const others = []
  for (let i = 0; i < goal.length; i++) {
    if (!goal[i] || reached[i] || brushed[i]) continue
    const [c, r] = [i % 200, Math.floor(i / 200)]
    if (nobodys.some((one) => within(one, c, r))) continue
    const name = Object.keys(shut).find((one) => within(shut[one], c, r))
    if (name) names.add(name)
    else others.push(c + ',' + r)
  }
  return { names: [...names].sort(), others }
}
// Patient enough for a busy computer. What the search had no time for would look shut.
export function search(options) {
  const result = explore(canopy, { ...options, seconds: 500 })
  assert.ok(!result.ranOut)
  return result
}
export const from = (c, floor) => [x(c), y(floor)]
export const places = (lost) =>
  lost.map((one) => [Math.floor((one.x - canopy.at[0]) / 16), (one.y - canopy.at[1]) / 16])

export const hoist = from(172, 55)

// At noon there was a meadow and no Hill on it. She walks through there, and back again; only the corner of the
// hollow where the steps up to the meadow were stays shut, until the wing comes down.
export function withTools(gear, flown = []) {
  const open = ['the ground the Hill lies on', ...flown]
  const names = Object.keys(shut).filter((name) => !open.includes(name))
  const result = search({ from: hoist, gear })
  assert.deepEqual(unreached(result), { names: names.sort(), others: [] }, gear.join())
  assert.deepEqual(places(result.lost), [], gear.join())
}
