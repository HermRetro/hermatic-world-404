import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/mines/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { from, guarded, nobody, notIn, openly, trapped } from '../helpers/mines-places.mjs'

// The long walks through the whole mine. They take minutes; what single things do is tested in mines.test.mjs, and
// where she comes to from its edges and its shut places in mines-ways-in and mines-ways-back.

const tools = ['umbrella', 'cable', 'handheld']

for (const gear of [[], ['umbrella'], ['cable'], ['handheld'], tools])
  test(`With ${gear.join(', ') || 'nothing'} she reaches what is open and is caught nowhere`, () => {
    const result = explore(def, from([8, 16], { gear }))
    assert.deepEqual(notIn(result, openly), [])
    const more = gear.includes('handheld') || gear.includes('umbrella') ? overTheGap : []
    const left = Object.keys(guarded).filter((one) => !more.includes(one))
    assert.deepEqual(notIn(result, guarded), left)
    assert.deepEqual(notIn(result, nobody), Object.keys(nobody))
    assert.deepEqual(trapped(result), [])
  })
// On the old page a bridge lies over the Gap and nothing has come loose. The umbrella carries her over the Gap,
// and the low stone behind the Lamp Room, struck once, brings down the slab and the rubble beside it.
const overTheGap = [
  'the Lamp Room',
  'the shaft, east',
  'the Points',
  'the east balcony',
  'the Drowned Level',
]
