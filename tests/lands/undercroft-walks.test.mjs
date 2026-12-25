// The whole of the Undercroft on foot, once with nothing and once with everything. Each takes minutes.
import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/undercroft/index.js'
import { explore } from '../../tools/lands/explore.mjs'

const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)

// Squares above their floor. What is shut in is open with the screen or once something is solved.
const openly = {
  'Number 3': [100, 15],
  'the gap by 4': [114, 9],
  'the Round Room': [58, 15],
  'the valley of Number 11': [20, 17],
  'the school': [140, 16],
  'the West Gate': [14, 35],
  'the post office': [96, 35],
  'the stage': [145, 32],
  'the left shore of the bath': [5, 46],
  'the hall': [68, 55],
  'the lane': [100, 55],
  'the lamp shop': [130, 55],
  'the tower': [28, 72],
  'the pocket behind the cupboard': [94, 65],
  'the long table': [130, 73],
  'the small room': [18, 93],
  'under the disc of the head': [61, 88],
  'the last shelf': [100, 95],
  'the store of doors': [140, 95],
  // Shut to all but those who know the round. The explorer takes it that somebody does.
  'Number 4': [116, 18],
}
const screened = {
  'the soap cellar': [24, 62],
  'the attic': [106, 21],
  'the kitchen of Number 9': [112, 49],
}
const solved = {
  'the room under the stage': [148, 36],
  'behind the lower eye': [55, 94],
  'the corner behind the shelf': [115, 90],
}
const island = [57, 35]
const apart = ['chimney', 'soap-', 'dial', 'stall', 'odd:undercroft', 'island-coil', 'lantern-mouth', 'dead-lantern', 'page:crayon-3'] // prettier-ignore
// Soap cellar, attic, the loft over the stage and the room under it.
const kept = ['page:nell-3', 'page:cal-6', 'horse', 'undercroft-3', 'orchestrion-key']
// What has no name of its own is called after its place.
const nameless = /^(at\/|\d)/
const between = ([col, row]) => col === 88 && row >= 21 && row <= 25
const been = ({ land, reached }, [col, row]) => reached[row * land.sheet.cols + col] === 1
const from = (col, row) => [at(col, row).x, at(col, row).y - 2]

test('With nothing she reaches every room that is not shut in, and is caught in none', () => {
  const result = explore(def, { from: from(2, 36), seconds: 700 })
  for (const [name, square] of Object.entries(openly)) assert.ok(been(result, square), name)
  for (const [name, square] of Object.entries({ ...screened, ...solved, island }))
    assert.ok(!been(result, square), name)
  // What lies in a shut place, or waits for somebody who has solved something. The chimney may also wait at its
  // other end, in the grotto, where the explorer does not look.
  assert.deepEqual(
    result.missed
      .map((it) => it.name)
      .filter(
        (name) => !nameless.test(name) && ![...apart, ...kept].some((one) => name.startsWith(one)),
      ),
    [],
  )
  assert.deepEqual(
    result.lost.map((node) => [colOf(node.x), rowOf(node.y)]).filter((square) => !between(square)),
    [],
  )
})

// The explorer takes the old page only for ground to walk on. The ways back out of these two it does not
// find, undercroft.test.mjs does: the floor of the bath with the shaft in it, the attic.
const doubted = ([col, row]) =>
  (row >= 56 && col >= 18 && col <= 30) || (row === 21 && col >= 104) || between([col, row])

test('With everything she comes into the shut houses too, but not into what has to be solved', () => {
  const result = explore(def, {
    from: from(92, 56),
    gear: ['handheld', 'cable', 'umbrella'],
    seconds: 1200,
  })
  // The leap off the old ladder into the attic the explorer does not find, undercroft.test.mjs does.
  for (const [name, square] of Object.entries({ ...openly, ...screened }))
    assert.ok(been(result, square) || name === 'the attic', name)
  for (const [name, square] of Object.entries(solved)) assert.ok(!been(result, square), name)
  const lost = result.lost.map((node) => [colOf(node.x), rowOf(node.y - 9)])
  assert.deepEqual(
    lost.filter((square) => !doubted(square)),
    [],
  )
})
