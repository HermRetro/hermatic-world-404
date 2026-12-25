import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/waterworks/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { always, caught, from, guarded, low, missing, names, start } from '../helpers/waterworks.mjs'

// What lies on the low road, in the Tank, in the Listening Room, in a hole or behind a puzzle.
const far = ['call-74', 'caps', 'counter', 'counter-sign', 'crabs', 'deck-chair', 'eye-floor', 'fire-3', 'framed-pairs', 'half', 'hole-waterworks-2', 'hook', 'lake', 'mangle', 'newt', 'peg', 'plug', 'sock-line', 'tank-chain', 'tank-hatch', 'tank-lamp', 'tap', 'wardrobe', 'waterworks-2'] // prettier-ignore

// The cable fills the jar of the lift, and with the handheld she fits through the grating of the gallery.
const lists = [
  { gear: [], open: [], away: ['call-22', ...far, 'lift'] },
  { gear: ['handheld', 'cable'], open: ['the Half Floor', 'the niche of the gallery'], away: far },
]
for (const { gear, open, away } of lists)
  test(`With ${gear.join(' and ') || 'nothing'} she reaches what is open and can leave it again`, () => {
    const result = explore(def, { from: from(start), gear, seconds: 900 })
    assert.ok(!result.ranOut, 'the time ran out')
    assert.deepEqual(missing(result, always), [])
    const shut = Object.keys(guarded).filter((name) => !open.includes(name))
    assert.deepEqual(missing(result, guarded), shut)
    assert.deepEqual(missing(result, low), Object.keys(low))
    assert.deepEqual(caught(result), [])
    assert.deepEqual(names(result).sort(), [...away].sort())
  })
