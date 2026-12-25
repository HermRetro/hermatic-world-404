import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/mines/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { been, from, nobody, openly, trapped } from '../helpers/mines-places.mjs'

const ways = {
  'the undercroft': [0, 36],
  'the mole hill': [5, 16],
  'the seam': [9, 74],
  'the shaft of the clockwork': [112, 16],
  // A ride or a fall leads to these.
  'the nook': openly['the nook'],
  'Three for People': openly['Three for People'],
  ...nobody,
}
// Its door stays open once it is.
const on = { 'the nook': ['tuesday'], 'the fifth cup': ['cup'] }

for (const [name, place] of Object.entries(ways))
  test(`From ${name} she comes to the first fire`, () => {
    const result = explore(def, from(place, { on: on[name] ?? [] }))
    assert.ok(been(result, openly['Shift Change']))
    assert.deepEqual(trapped(result), [])
  })
