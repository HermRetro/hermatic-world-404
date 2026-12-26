import assert from 'node:assert/strict'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'

export const sleeper = await load('sleeper')
export const [left, top] = sleeper.def.at
export const cols = 400
export const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
export const squareOf = ({ x, y }) => [Math.floor((x - left) / 16), Math.floor((y - top - 1) / 16)]

/** Ground nobody reaches without what is built later: first and last column, row above it, and why. */
const later = {
  'the high shelf of the Cold Van: ice': [106, 115, 25],
  'compartment 4: its door stays shut': [265, 269, 27],
}
/**
 * What is real of the country. The walker sees it only where it hangs at the start, and by the time anybody
 * comes there it has left; the tests of the round below climb about on it with real keys.
 */
/** What lies on the high shelf. */
const inIce = ['ice-block', 'sleeper-2']
const country = [
  'gap-deck',
  'gap-chair',
  'brush',
  'halt-deck',
  'limb',
  'crown',
  'nest',
  'rope-0',
  'rope-1',
  'hill',
  'spout',
]
// The walker counts the square before a shut door as a trap. With real keys she walks away, see sleeper.test.mjs.
const sills = ['80,33', '120,33', '280,33']

// What is real of the country hangs higher than every roof. It goes on past the train while the walker stands on
// it, and all it knows is the place where it was. With real keys she gets off it on to the roofs, see sleeper.test.mjs.
export const lowestLand = 11
const onTrain = (it) => squareOf(it)[1] > lowestLand

/** Stretches of three squares and more of `row` she never came to. */
function unreached({ goal, reached }) {
  const list = []
  for (let i = 1; i < goal.length - 1; i++)
    if ([i - 1, i, i + 1].every((n) => goal[n] === 1 && !reached[n]))
      list.push([i % cols, Math.floor(i / cols)])
  return list
}
const reasonOf = ([col, row]) =>
  Object.keys(later).find((why) => {
    const [from, to, floor] = later[why]
    return col >= from && col <= to && row === floor
  })

export function carriages(gear) {
  const result = explore(sleeper.def, { from: Object.values(place(4, 34)).join(), gear, seconds: 600 })
  const never = result.rooms.filter(({ all, been }) => all && !been).map(({ room }) => String(room.at))
  assert.deepEqual(never, [])
  const things = result.missed.map((it) => it.name).filter((name) => !name.startsWith('at/'))
  assert.deepEqual(
    things.filter((name) => !country.includes(name) && !inIce.includes(name)),
    [],
  )
  const ground = unreached(result)
  assert.deepEqual(
    ground.filter((square) => !reasonOf(square)),
    [],
  )
  const why = new Set(ground.map(reasonOf))
  assert.deepEqual([...why].sort(), Object.keys(later).sort())
  const lost = result.lost.filter(onTrain).map((it) => String(squareOf(it)))
  assert.deepEqual(
    lost.filter((square) => !sills.includes(square)),
    [],
  )
}
