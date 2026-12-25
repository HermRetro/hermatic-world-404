import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/seam/index.js'
import { explore } from '../../tools/lands/explore.mjs'

// Where she gets with nothing in her hands and the line left where it stands, from both ends of the land.
// What moves the line brings her everywhere else: see seam.test.mjs, where she does it by hand.
function ways(line, col, row) {
  const from = [def.at[0] + 16 * col + 8, def.at[1] + 16 * row]
  const { lost, missed, signals } = explore({ ...def, fresh: { ...def.fresh, at: line } }, { from })
  const names = missed.map((it) => it.name.split('/').pop())
  return { lost, signals, missed: names.filter((name) => !name.includes(',')) }
}

// Things of the puzzles, and what can only be opened from its other side.
const later = [
  ...['ash-flap', 'fire-door', 'grate', 'niche', 'glass-door', 'case', 'castle-roof', 'castle-water'],
  ...['big', 'gravel'],
]

test('From the lift she has the hall, the Hem and two pins, and comes back from everywhere', () => {
  const { lost, missed, signals } = ways(64, 24, 18)
  assert.equal(lost.length, 0)
  // The cellar needs the card, the east a way past the river; there the third pin is. The pull follows her along
  // the line and is never where it was put down.
  const east = ['fire-3', 'spool-4', 'pin-pin3', 'cage-door', 'shell']
  assert.deepEqual(
    new Set(missed.filter((name) => !later.includes(name))),
    new Set([...east, 'spool-2', 'pull']),
  )
  assert.deepEqual([...signals].sort(), ['pin1', 'pin2'])
})

test('From the bucket she has the Rim, the Lamp and a crank, and comes back from everywhere', () => {
  const { lost, missed } = ways(146, 190, 4)
  assert.equal(lost.length, 0)
  assert.ok(!missed.includes('spool-4') && !missed.includes('fire-3'), missed.join(' '))
})
