import assert from 'node:assert/strict'
import test from 'node:test'
import burrows from '../../src/lands/burrows/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { unreached, fallen, seconds } from '../helpers/burrows-walk.mjs'

test('No tool gets her past anything that is shut, or into a trap', () => {
  for (const gear of [['umbrella'], ['cable']]) {
    const result = explore(burrows, { gear, seconds })
    assert.deepEqual(unreached(result).others, [])
    assert.deepEqual(fallen(result.lost), [])
    const { names } = unreached(result)
    assert.ok(names.includes('the museum, behind the bar'))
    assert.ok(names.includes('the deep store, behind the drawers'))
  }
})
