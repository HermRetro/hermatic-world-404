import assert from 'node:assert/strict'
import test from 'node:test'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'
import ways from './ways/marsh.js'

// Whole walks through the marsh, from both ends. They take minutes: once at the end of a piece of work.
const marsh = await load('marsh')
const [left, top] = marsh.def.at
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const squareOf = ({ x, y }) => [Math.floor((x - left) / 16), Math.floor((y - top - 1) / 16)]

/** Rooms the walk does not find into, and the tests that go there with keys. What is in them counts with them. */
const later = {
  '1,0': 'the roof of the carousel: over the reed heads, puzzle 14 in marsh-puzzles-2.test.mjs',
  '2,0': 'the attic: on the page `house`, up from the hall in marsh.test.mjs',
}
/** Things and ground out of reach, by the square they were found in. */
const beyond = [
  [[93, 40], 'a bulb under the ceiling of the cloakroom'],
  [[299, 41], 'a bulb under the ceiling of the rain cellar'],
  [[296, 41], 'the bats beside it'],
  // A stair of fog bears only somebody without a reflection: marsh-puzzles-1.test.mjs climbs it.
  [[183, 19], 'the third tread of the false stair'],
  [[186, 16], 'the fourth'],
  [[189, 13], 'the fifth'],
  [[191, 10], 'the top of the fog'],
  [[80, 18], 'the highest reed head opens only while bees are about'],
  [[66, 33], 'the shadow of a horse in the peat'],
  [[525, 19], 'the horse that walks: it is nowhere until the third time round'],
]
/** Ways in that take a thought, such as the beak of the heron. */
const carried = ways
  .filter(({ enters }) => enters)
  .map(({ at: [col, row] }) => Object.values(place(col, row + 1)))
const strange = (result) =>
  result.missed
    .map((it) => [it.name, squareOf(it)])
    .filter(([, [col, row]]) => !later[[Math.floor(col / 40), Math.floor(row / 20)]])
    .filter(([, square]) => !beyond.some(([known]) => String(known) === String(square)))

for (const [from, gear] of [
  ['left', []],
  ['right', ['handheld', 'cable', 'umbrella']],
])
  test(`From the ${from} with ${gear.length ? 'every' : 'no'} tool she gets everywhere, and out again`, () => {
    // Other work on the computer must not cut the walk short: places not tried yet would count as traps.
    const result = explore(marsh.def, {
      from,
      also: carried,
      gear,
      deeds: ways.filter(({ does }) => does),
      seconds: 1500,
    })
    assert.equal(result.ranOut, false)
    assert.deepEqual(result.lost.map(squareOf), [], 'places she cannot leave')
    assert.deepEqual(strange(result), [])
    const never = result.rooms.filter(({ all, been }) => all && !been).map(({ room }) => String(room.at))
    assert.deepEqual(never.sort(), Object.keys(later))
    for (const signal of ['drain', 'lid', 'hoist']) assert.ok(result.signals.includes(signal), signal)
  })
