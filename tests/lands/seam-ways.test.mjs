import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/seam/index.js'
import { finds } from '../../src/lands/seam/finds.js'
import { life } from '../../src/lands/seam/life.js'
import { first } from '../../src/lands/seam/puzzles/first.js'
import { second } from '../../src/lands/seam/puzzles/second.js'
import { secrets } from '../../src/lands/seam/secrets.js'
import { explore } from '../../tools/lands/explore.mjs'

// Where she gets with nothing in her hands and the line left where it stands, from both ends of the land.
// What moves the line brings her everywhere else: see seam.test.mjs, where she does it by hand.
function ways(line, col, row) {
  const from = [def.at[0] + 16 * col + 8, def.at[1] + 16 * row]
  const land = { ...def, fresh: { ...def.fresh, at: line } }
  // Two sides that move take the explorer two minutes. If it had to stop early, what it says means nothing.
  const { lost, missed, signals, ranOut } = explore(land, { from, seconds: 500 })
  assert.ok(!ranOut)
  const names = missed.map((it) => it.name.split('/').pop())
  // Without a name of its own a thing is called after its place and its number there.
  const named = names.filter((name) => !name.includes(',') && Number.isNaN(Number(name)))
  return { lost, signals, missed: named.filter((name) => !puzzles.has(name)) }
}

// Their own tests tell how one comes to the things of the puzzles, to what there is to find and to who lives here.
const puzzles = new Set(
  [first, second, finds, secrets, life].flat(Infinity).map(({ id }) => String(id).split('/').pop()),
)

// What can only be opened from its other side.
const later = [
  ...['ash-flap', 'fire-door', 'grate', 'niche', 'glass-door', 'case', 'castle-roof', 'castle-water'],
  ...['big', 'gravel'],
]

test('From the lift she has the hall, the Hem and two pins, and comes back from everywhere', () => {
  const { lost, missed, signals } = ways(64, 24, 18)
  assert.equal(lost.length, 0)
  // The cellar needs the card, the east a way past the river; there the third pin is.
  const east = ['fire-3', 'spool-4', 'pin-pin3', 'cage-door']
  assert.deepEqual(
    new Set(missed.filter((name) => !later.includes(name))),
    new Set([...east, 'spool-2']),
  )
  // The cord of the lamp beside the tank makes it night.
  assert.deepEqual([...signals].sort(), ['night', 'pin1', 'pin2'])
})

test('From the bucket she has the Lamp and a crank, and comes back from everywhere', () => {
  const { lost, missed } = ways(146, 190, 4)
  assert.equal(lost.length, 0)
  assert.ok(!missed.includes('spool-4') && !missed.includes('fire-3'), missed.join(' '))
})
