import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/mines/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { been, from, openly, trapped } from './mines-places.mjs'

// Its door stays open once it is.
const on = {
  'the Canon': ['canon'],
  'the bell rope': ['ledger'],
  'the nook': ['tuesday'],
  'the fifth cup': ['cup'],
}

export function firstFire(places) {
  for (const [name, place] of Object.entries(places))
    test(`From ${name} she comes to the first fire`, () => {
      const result = explore(def, from(place, { on: on[name] ?? [] }))
      assert.ok(been(result, openly['Shift Change']))
      assert.deepEqual(trapped(result), [])
    })
}
