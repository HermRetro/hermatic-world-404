import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/waterworks/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { always, caught, from, guarded, low, missing, names, start } from '../helpers/waterworks.mjs'

for (const gear of [[], ['handheld', 'umbrella', 'cable']])
  test(`With ${gear.join(', ') || 'nothing'} she reaches what is open and can leave it again`, () => {
    const result = explore(def, { from: from(start), gear })
    assert.deepEqual(missing(result, always), [])
    // Her way under the platform with the umbrella is too narrow for the explorer.
    const shut = Object.keys(guarded).filter((name) => !gear.length || !name.startsWith('the niche'))
    assert.deepEqual(missing(result, guarded), shut)
    assert.deepEqual(missing(result, low), Object.keys(low))
    assert.deepEqual(caught(result), [])
    // The Half Room wants one mark in the pool, the rest lies on the low road.
    assert.deepEqual(names(result).sort(), ['fire-3', 'half', 'peg', 'plug', 'tank-chain', 'tank-hatch'])
  })
