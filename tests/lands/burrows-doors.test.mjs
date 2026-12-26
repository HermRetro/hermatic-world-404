import assert from 'node:assert/strict'
import test from 'node:test'
import burrows from '../../src/lands/burrows/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { x, y } from '../helpers/burrows.mjs'
import { fallen, seconds } from '../helpers/burrows-walk.mjs'

test('Whichever way she comes in, she is never caught', () => {
  // The other doors lie on her ways from the fire: the walk in burrows.test.mjs began or passed there.
  const doors = { crack: [158, 92], hare: [16, 14] }
  for (const [name, [c, floor]] of Object.entries(doors)) {
    const { lost } = explore(burrows, { from: [x(c), y(floor) - 8], seconds })
    assert.deepEqual(fallen(lost), [], name)
  }
})
