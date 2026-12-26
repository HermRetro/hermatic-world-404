import assert from 'node:assert/strict'
import test from 'node:test'
import { explore } from '../../tools/lands/explore.mjs'
import { been, caught, from, left, low, start } from '../helpers/waterworks.mjs'

// The house is large. On a slow day the usual time is over before every way back has been found.
const seconds = 900

test('The Tank opens through the Throat at two marks each, and from below when it is dry', () => {
  const swum = explore(left(0, 2, 2, 2), { from: from(start), seconds })
  assert.ok(been(swum, [30, 46]))
  assert.deepEqual(caught(swum), [])
  const dry = explore(left(1, 3, 2, 0, 'n'), { from: from(low['the Tap']), seconds })
  assert.ok(been(dry, [30, 60]) && been(dry, [16, 56]))
  assert.deepEqual(caught(dry), [])
})
