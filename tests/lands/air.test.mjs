// Moving air, as tools/lands/explore.mjs lets it carry her.
import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../src/lands/kit/place.js'
import { thermal } from '../../src/lands/kit/parts/currents/winds.js'
import { explore } from '../../tools/lands/explore.mjs'
import { land } from '../helpers/room.mjs'

// A shaft of two rooms with a ledge far up on the right and one half as high on the left. Its floor is row 35.
const rows = Array.from({ length: 40 }, (_, r) =>
  Array.from({ length: 40 }, (_, c) => {
    if (r < 2 || r > 34 || c < 10 || c > 29) return '#'
    if ((r === 12 && c > 23) || (r > 22 && r < 25 && c < 15)) return '#'
    return '.'
  }).join(''),
)
const shaft = (things) => land([{ at: [0, 0], map: rows.join('\n') }], { things })
const start = [80000 + 26 * 16, 6404 + 35 * 16 - 2]
const upon = (col, row, reached) => reached[row * 40 + col] === 1

test('Warm air carries an open umbrella, also onto a ledge beside its middle', () => {
  const been = (things, gear) => {
    const { reached } = explore(shaft(things), { from: start, gear })
    return [upon(27, 11, reached), upon(11, 22, reached)]
  }
  const warm = [at(20, 34, thermal({ h: 25 * 16 }))]
  assert.deepEqual(been(warm, []), [false, false])
  assert.deepEqual(been([], ['umbrella']), [false, false])
  assert.deepEqual(been(warm, ['umbrella']), [true, true])
})
