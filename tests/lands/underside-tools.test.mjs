import assert from 'node:assert/strict'
import test from 'node:test'
import underside from '../../src/lands/underside/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { x, y, unreached, lostIn, seconds } from '../helpers/underside-walk.mjs'

for (const gear of [['handheld'], ['cable'], ['umbrella'], ['handheld', 'cable', 'umbrella']])
  test('Whoever comes in through the well is caught nowhere with ' + gear.join(', '), () => {
    const result = explore(underside, { gear, from: [x(19), y(3)], seconds })
    assert.deepEqual(lostIn(result), [])
    assert.deepEqual(unreached(result).others, [])
  })
