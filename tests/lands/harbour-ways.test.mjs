import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import {
  from,
  been,
  names,
  comes,
  missed,
  arrivals,
  west,
  harbour,
  keel,
  guarded,
  out,
  leaves,
  shutIn,
  openTo,
  all,
  called,
} from '../helpers/harbour-places.mjs'

// These walks go through the whole harbour and take minutes, so only with nothing and with everything.
for (const gear of [[], all])
  test(`With ${called(gear)} she comes from the Quay to everything that no puzzle keeps, and back`, () => {
    const result = explore(def, { from: from(...harbour['the Quay']), gear, seconds: 400 })
    assert.deepEqual(comes(result, { ...arrivals, ...harbour }), names({ ...arrivals, ...harbour }))
    // With the umbrella she glides from the roof of the gallery to its far end, which the search does not always try.
    // And if it takes the hole in Marmalade's side for filled, the airship lifts her onto Lamp Rock.
    const perhaps = [
      ...(gear.includes('umbrella') ? ['the landing of the tin'] : []),
      ...(result.granted.has('home:undercroft-3') ? ['the Lamp Rock'] : []),
    ]
    assert.deepEqual(
      comes(result, guarded).filter((name) => !perhaps.includes(name)),
      openTo(gear),
    )
    // Whoever has the old page may look the ship free.
    if (!gear.includes('handheld')) assert.deepEqual(comes(result, keel), [])
    // The umbrella carries her over the arch, which harbour.test.mjs flies with keys. The search tries it last
    // and only sometimes comes upon so long a flight, so it is asked only about those who have none.
    if (!gear.includes('umbrella')) assert.deepEqual(comes(result, west), [])
    assert.deepEqual(missed(result), [])
    assert.deepEqual(shutIn(result), [])
    // Whoever a puzzle has let up there comes down into this round again.
    for (const name of names(out)) assert.ok(been(result, leaves(name)), `${name}: ${leaves(name)}`)
  })
