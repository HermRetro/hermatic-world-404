// What the tests of the lands lean on themselves.
import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../src/lands/kit/place.js'
import { hatch } from '../../src/lands/kit/parts/gates/hatch.js'
import { look } from '../helpers/look.js'
import { open } from '../helpers/land.mjs'
import { land, map } from '../helpers/room.mjs'

test('She is set down on a closed flap when its top is right there, and through it from further above', () => {
  const def = land([{ at: [0, 0], map: map([1, 12, '#'.repeat(18) + '..' + '#'.repeat(19)]) }], {
    look,
    things: [at(19, 12, hatch({ id: 'flap', when: 'never', wide: 2 }))],
  })
  const rest = (y) => {
    const { h, run } = open(def, { x: 80000 + 20 * 16, y })
    run('', 60)
    return h.y
  }
  const top = 6404 + 12 * 16
  assert.equal(rest(top), top)
  assert.equal(rest(top - 2), top)
  // As before: a place in the air means the ground of the map below it.
  assert.equal(rest(top - 60), 6404 + 18 * 16)
})
