import { test } from 'node:test'
import assert from 'node:assert/strict'
import { open } from '../helpers/land.mjs'

// What stands about in the rooms of the harbour: only what answers is tried here.
const x = (col) => 1840 + 16 * col + 8
const y = (row) => -1916 + 16 * row

const press = (game, key) => {
  game.run(key, 1)
  game.run('', 12)
}

test('A small kite follows her over the meadow and goes home when she lets go', () => {
  const game = open('harbour', { x: x(220), y: y(35) })
  const { h, run, land } = game
  run('', 30)
  const kite = land.things.find((it) => it.led !== undefined && Math.abs(it.homeX - h.x) < 12)
  const rest = kite.v
  press(game, 'use')
  assert.ok(kite.led)
  run('right', 90)
  assert.ok(Math.abs(kite.x - h.x) < 2, 'its string is in her hand')
  assert.ok(kite.u < h.x, 'it flies behind her')
  assert.ok(kite.up > 0.8, 'it climbs while she runs')
  assert.equal(land.things.filter((it) => it.led).length, 1)
  run('', 40)
  press(game, 'use')
  run('', 200)
  assert.equal(kite.led, false)
  assert.ok(
    Math.abs(kite.u - kite.homeX) < 20 && Math.abs(kite.v - rest) < 12,
    'it is back over its peg',
  )
})

test('Whoever leaves the meadow with a kite leaves the kite there', () => {
  const game = open('harbour', { x: x(220), y: y(35) })
  game.run('', 30)
  press(game, 'use')
  const kite = game.land.things.find((it) => it.led)
  assert.ok(kite)
  game.h.x = x(196)
  game.h.y = y(40)
  game.run('', 5)
  assert.equal(kite.led, false)
})

test('Both trunks in the waiting room knock back once', () => {
  for (const [id, col] of [
    ['trunk-1', 48],
    ['trunk-2', 50],
  ]) {
    const game = open('harbour', { x: x(Number(col)), y: y(56) })
    const trunk = game.thing(id)
    game.run('', 10)
    // Other things may stand in the way here, so the trunk itself is asked.
    let heard = 0
    const { noise } = game.w
    game.w.noise = (name, ...rest) => {
      if (name === 'knock') heard++
      return noise(name, ...rest)
    }
    trunk.kind.use(trunk, game.w, game.h)
    game.run('', 100)
    assert.equal(heard, 2)
  }
})
