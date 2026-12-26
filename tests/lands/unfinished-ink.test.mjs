import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/unfinished/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { at2, where, patience } from '../helpers/unfinished-walk.mjs'

// What is real, and from where she goes on her way home to the roller.
const states = [
  ['a tower and the zip', ['tower-a<tower-a'], [105, 18]],
  ['the other tower', ['tower-b<tower-b'], [116, 13]],
  ['both towers and the loft', ['tower-a<tower-a', 'tower-b<tower-a'], [111, 17]],
  ['the bookcase', ['bookcase<bookcase'], [110, 46]],
  ['the cellar', ['manhole<manhole'], [168, 48]],
  ['the nest', ['cupboard<cupboard', 'hatch<cupboard'], [130, 57]],
  ['the house', ['house<house'], [194, 24]],
  ['cliff and tree', ['stair<stair', 'tree<tree'], [50, 26]],
  ['the ruler', ['tower-b<tower-b', 'kitchen-steps<kitchen-steps'], [126, 8]],
]
test('Whatever has ink, she comes back to the roller from wherever that led her', () => {
  for (const [name, fills, [col, row]] of states) {
    const { lost, reached } = explore(
      { ...def, fresh: { ...def.fresh, fills } },
      { from: at2(col, row), seconds: patience },
    )
    assert.deepEqual(
      lost.map((one) => where(one)),
      [],
      name,
    )
    assert.ok(reached[53 * 240 + 43], name + ': the roller')
  }
})
