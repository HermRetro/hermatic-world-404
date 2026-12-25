import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/overflow/index.js'
import { explore } from '../../tools/lands/explore.mjs'

// Where she gets to, found out by explore.mjs. Every search takes a quarter of a minute or more, so there are
// few of them. Squares are above their floor.
const guarded = {
  'the First Six': [130, 13, 'the Arrow asleep, or the umbrella from shelf b'],
  'the hanging step': [78, 25, 'the Arrow, or the address'],
  'the Site Map': [30, 25, 'the address'],
  // The house takes up the whole of it, so this is its roof.
  'the shelf of the Window': [155, 23, 'the Arrow, or the umbrella'],
  'the ledge of the second field': [196, 30, 'a word'],
  'the Reading Room': [203, 40, 'the hillside'],
  "Nobody's Room": [33, 75, 'the counter at nought'],
}
const openly = {
  'the Heap': [98, 53],
  'shelf a': [85, 16],
  'shelf b': [115, 12],
  'the dip': [120, 57],
  'the pocket under the hundred': [77, 56],
  'the cliff top': [45, 35],
  'the Margin': [20, 35],
  'the counter': [75, 66],
  'the cellar': [55, 75],
  'the ledge beside the sea': [106, 61],
  'the sea': [98, 70],
  'the high ledge': [155, 35],
  'the hall of the boxes': [165, 55],
  'the second fire': [197, 55],
  'the foot of the hillside': [220, 55],
}
const from = ([col, row]) => [def.at[0] + 16 * col + 8, def.at[1] + 16 * (row + 1) - 2]
const where = ({ x, y }) => (x - def.at[0]) / 16 + ',' + (y - def.at[1]) / 16
const been = ({ land, reached }, [col, row]) => reached[row * land.sheet.cols + col] === 1

// The round window is only to look at: it hangs higher than a hand reaches. The fall takes nobody up, and the
// blue door waits for its sentence.
const missed = ['fall', 'map-door', 'round-window']

// From the button and the shelves in the shaft the umbrella carries her that far.
const flown = ['the First Six', 'the hanging step', 'the shelf of the Window']

for (const gear of [[], ['cable', 'handheld'], ['umbrella', 'cable', 'handheld']])
  test(`With ${gear.join(', ') || 'nothing'} she reaches what is open and can leave it again`, () => {
    const result = explore(def, { from: from(openly['the Heap']), gear })
    assert.ok(!result.ranOut)
    for (const [name, square] of Object.entries(openly)) assert.ok(been(result, square), name)
    for (const [name, square] of Object.entries(guarded))
      assert.equal(been(result, square), gear.includes('umbrella') && flown.includes(name), name)
    const names = new Set([...result.missed.map((it) => it.name), 'round-window'])
    assert.deepEqual([...names].sort(), missed)
    assert.deepEqual(result.lost.map(where), [])
  })

/** Every place that ways already found lead to from one square. */
function onward({ nodes, links, land }, [col, row]) {
  const i = row * land.sheet.cols + col
  const list = nodes.filter((node) => node.i === i).map((node) => node.n)
  const seen = new Set(list)
  for (const n of list)
    for (const next of links[n])
      if (!seen.has(next)) {
        seen.add(next)
        list.push(next)
      }
  return new Set(list.map((n) => nodes[n].i))
}

const button = [104, 54]
const nobody = "Nobody's Room"

test('From every place that a puzzle or a ride leads to there is a way down to the button', () => {
  const others = Object.entries(guarded).filter(([name]) => name !== nobody)
  const also = others.map(([, square]) => from(square))
  // The door of the Site Map stays open once it is.
  const result = explore(def, { from: from(button), also, on: ['map'] })
  assert.ok(!result.ranOut)
  assert.equal(result.blocked.length, 0)
  for (const [name, square] of others) {
    const ways = onward(result, square)
    for (const goal of [button, openly['the counter']])
      assert.ok(ways.has(goal[1] * result.land.sheet.cols + goal[0]), name)
  }
})

test("Out of Nobody's Room she gets to the button and to the counter", () => {
  const result = explore(def, { from: from(guarded[nobody]), on: ['nobody'] })
  assert.ok(been(result, button) && been(result, openly['the counter']))
})
