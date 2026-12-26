import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import {
  from,
  names,
  comes,
  arrivals,
  west,
  harbour,
  keel,
  guarded,
  shutIn,
  openTo,
  all,
  called,
} from '../helpers/harbour-places.mjs'

const gears = [[], ['umbrella'], ['cable'], ['handheld'], all]

for (const gear of gears)
  test(`With ${called(gear)} she stays at the Arrivals until she has flown the first string`, () => {
    const result = explore(def, { from: from(...arrivals['the first fire']), gear })
    assert.deepEqual(comes(result, arrivals), names(arrivals))
    for (const places of [west, harbour, keel]) assert.deepEqual(comes(result, places), [])
    assert.deepEqual(comes(result, guarded), openTo(gear))
    assert.equal(result.lost.length, 0)
  })

test('From the end of the planks to Blank she comes over West End down to the Arrivals', () => {
  const result = explore(def, { from: from(...west['the fence']), shut: true })
  assert.deepEqual(comes(result, { ...west, ...arrivals }), names({ ...west, ...arrivals }))
  // Back up from the shore it takes the great rope, which harbour-puzzles-1.test.mjs stretches with keys. So
  // nothing leads back from there by feet alone, and there is a way back from everywhere above it.
  const rows = result.lost.map((one) => Math.floor((one.y - 1 - def.at[1]) / 16))
  assert.ok(Math.min(...rows) > 42, `nothing leads back from row ${Math.min(...rows)}`)
})

test('Once the ship has risen the room under her keel is open, and nobody is shut in there', () => {
  const result = explore(def, {
    from: from(...harbour['the Quay']),
    on: ['untied', 'ship'],
    seconds: 400,
  })
  assert.deepEqual(comes(result, keel), names(keel))
  assert.deepEqual(shutIn(result), [])
})
