import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../../src/lands/kit/place.js'
import { somersault } from '../../../src/lands/kit/parts/water/sides.js'
import { vessel } from '../../../src/lands/kit/parts/water/vessel.js'
import { open } from '../../helpers/land.mjs'
import { look } from '../../helpers/look.js'
import { explore } from '../../../tools/lands/explore.mjs'
import { blank } from '../../../tools/lands/read.mjs'
import { wrong } from '../../../tools/lands/roam.mjs'

// How the tools find their way where water, or anything else, turns her over.

// Two halls above each other with four rows of rock between them, and water in a hole through it.
function halls(...things) {
  const map = blank().map((_, r) => {
    const row = Array(40).fill(r > 1 && r < 7 ? '.' : r > 10 && r < 19 ? '.' : '#')
    if (r > 6 && r < 11) row.fill('.', 18, 24)
    row[0] = row[39] = '#'
    return row.join('')
  })
  // A step in the lower hall's ceiling, no higher than she jumps.
  map[11] = map[11].slice(0, 30) + '##' + map[11].slice(32)
  return {
    id: 'halls',
    at: [80000, 6404],
    look,
    rooms: [{ at: [0, 0], map: map.join('\n') }],
    things: [
      at(5, 6, { id: 'high', kind: sign, w: 20, h: 30 }),
      at(5, 18, { id: 'low', kind: sign, w: 20, h: 10 }),
      at(36, 11, { id: 'hung', kind: sign, w: 20, h: 16 }),
      ...things,
    ],
  }
}
const sign = { paint() {}, prompt: () => 'Read', use() {} }
const water = (two) => vessel({ id: 'water', two, parts: [[18, 7, 23, 10]] })
// What stands on the ceiling of the lower hall and turns over whoever goes through.
const veil = {
  overturns: true,
  paint() {},
  push(it, w, h) {
    const side = h.x < it.x
    if (it.side !== undefined && it.side !== side && Math.abs(h.x - it.x) < 12) somersault(w, h)
    it.side = side
  },
}
const from = [80000 + 10 * 16, 6404 + 7 * 16 - 2]
const missed = (def) =>
  explore(def, { from })
    .missed.map((it) => it.name)
    .sort()

test('Through water with two sides the explorer comes to the ceiling below, and not to its floor', () => {
  const def = halls(water(true))
  const result = explore(def, { from })
  assert.deepEqual(result.missed.map((it) => it.name).sort(), ['low'])
  // Every square twice, once for each way she can stand.
  assert.equal(result.goal.length, 2 * 800)
  assert.ok(result.nodes.some((node) => node.turned))
  assert.deepEqual(result.lost, [])
})

test('Whatever says that it turns her over is reckoned with as well', () => {
  const veiled = halls(water(true), at(28, 18, { id: 'veil', kind: veil, w: 32, h: 128, free: true }))
  assert.deepEqual(missed(veiled), [])
})

test('Where nothing turns her over every square counts once', () => {
  const result = explore(halls(), { from })
  assert.equal(result.goal.length, 800)
  assert.ok(result.nodes.every((node) => !node.turned))
})

test('Whoever hangs from a ceiling is not taken for being inside of the rock', () => {
  const [x, y] = [80000 + 12 * 16, 6404 + 11 * 16]
  const game = open(halls(), { x, y: y + 60 })
  Object.assign(game.h, { x, y, vy: 0, turned: true, ground: null })
  game.run('', 10)
  assert.ok(game.h.turned && game.h.ground)
  assert.equal(wrong(game), '')
  game.h.y -= 24
  assert.equal(wrong(game), 'rock')
})
