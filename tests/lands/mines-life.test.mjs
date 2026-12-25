import assert from 'node:assert/strict'
import test from 'node:test'
import { at, begin, colOf, ticks } from '../helpers/mines.mjs'
import { square } from '../../src/lands/kit/parts/squares/square.js'

// Who lives in the Echo Mines and what there is to find, played with keys.
const has = ({ w }, name) => w.found.has(name)
const rowOf = (y) => Math.round((y - at(0, 0).y) / 16)
/** Goes on until something holds, a minute at most. */
const until = (game, holds, seconds = 30, keys = '') => game.run(keys, ticks(seconds), holds)

test('The square under the needles comes to whoever sits, and rolls into its place in the row', () => {
  const game = begin(23, 14)
  until(game, () => has(game, 'home:mines-1'), 12, 'down')
  assert.ok(has(game, 'square:mines-1'))
  assert.ok(has(game, 'home:mines-1'))
  assert.equal(game.thing('hole:mines-1')?.filled ?? 'mines-1', 'mines-1')
})

test('The square of the Deaf Room wants a longer rest than others and lights the lamp over the hall', () => {
  const game = begin(28, 66)
  game.run('down', ticks(2))
  assert.ok(!has(game, 'square:mines-2'), 'not yet')
  until(game, () => has(game, 'square:mines-2'), 14, 'down')
  assert.ok(has(game, 'square:mines-2'))
})

test('While the lamp burns a ladder throws its shadow, and it bears her up to the shelf', () => {
  const dark = begin(55, 40)
  dark.run('up', ticks(1))
  assert.ok(!dark.h.hold, 'nothing there in the dark')
  const game = begin(55, 40, { found: ['square:mines-2', 'home:mines-2'] })
  const { h, run } = game
  run('up', ticks(6), () => h.y < at(0, 28).y + 2)
  run('left+jump', 30)
  run('left', 60)
  assert.equal(rowOf(h.y), 28)
  run('left', 200, () => has(game, 'page:nell-10'))
  run('use', 2)
  game.wait(1)
  assert.ok(has(game, 'page:nell-10'))
})

test('What is said on the shelf under the lamp comes back from the heart as a chord', () => {
  const { w, run, wait } = begin(53, 28)
  const heard = []
  const { call } = w
  w.call = (name, ...more) => {
    if (name === 'echo') heard.push(more[4].voice)
    return call(name, ...more)
  }
  run('use', 1)
  wait(2)
  assert.deepEqual(heard, [])
  wait(1.5)
  assert.deepEqual(heard, ['low', 'middle', 'high'])
})

test('The square on the cabin wall comes down to a back, not to a face', () => {
  for (const [col, way, comes] of [
    [150, 'right', true],
    [150, 'left', false],
  ]) {
    const game = begin(col, 14)
    game.run(way, 3)
    until(game, () => has(game, 'square:mines-3'), 12, 'down')
    assert.equal(has(game, 'square:mines-3'), comes, way)
  }
})

test('With the piece of pipe the stove burns, and she can rest at it', () => {
  const game = begin(154, 14)
  assert.ok(!has(game, 'fire:mines-4'))
  const { w, land, h } = game
  // One that has followed her here from the Overflow.
  w.add(land, { ...square({ art: 'overflow-4' }), stands: true, x: h.x - 20, y: h.y })
  game.go(152)
  until(game, () => has(game, 'fire:mines-4'), 6)
  assert.ok(has(game, 'home:overflow-4'))
  assert.ok(has(game, 'fire:mines-4'))
  assert.equal(w.rest.land, 'mines')
  assert.ok(Math.abs(colOf(w.rest.x) - 151.5) < 0.1)
})

test('The ear trumpet lies under somebody, and through the handheld nobody lies there', () => {
  const plain = begin(8, 74)
  plain.go(4.6)
  assert.ok(!has(plain, 'odd:mines'))
  const game = begin(3.5, 74, { gear: ['handheld'] })
  game.run('use', 40)
  game.run('use+right', ticks(4), () => has(game, 'odd:mines'))
  assert.ok(has(game, 'odd:mines'))
})
