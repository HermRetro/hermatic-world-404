import assert from 'node:assert/strict'
import test from 'node:test'
import { field } from '../helpers/field.mjs'
import def from '../../src/lands/overflow/index.js'
import { whereIs } from '../../src/lands/overflow/parts/cabinet.js'
import { places } from '../../src/lands/overflow/parts/arrow.js'

function cabinet(options) {
  const game = field(def, 24, 36, options)
  const { walk, to, land, w } = game
  walk('jump:30 :50 use :24')
  assert.equal(w.carried?.what, 'sock')
  to(19)
  walk('left+jump:24 left:11 :64')
  assert.equal(whereIs(land, 'sock'), null)
  return game
}

function cliff(game) {
  game.walk('left:14 :20')
  assert.ok(game.cast().hit)
  game.run('', 40)
  assert.equal(whereIs(game.land, 'sock'), 3)
}

function crumb({ to, walk, w }) {
  to(21)
  walk('use :30')
  assert.equal(w.carried?.what, 'crumb')
}

test('The lake · sketch the new turn, call the mouse, watch the journey end on the cliff', () => {
  const game = cabinet({ found: ['item:flag', 'item:lens'] })
  const { run, thing, cast, to, has, land, w } = game
  cliff(game)
  to(27.6)
  game.use('pencil')
  assert.ok(w.time - land.state.rubbing < 0.1)
  run('', 180)
  assert.ok(thing('mouse').ducks)
  to(20)
  assert.ok(cast('lens').hit)
  assert.equal(land.state.rubbing, w.time)
  run('', 42)
  run('right', 3)
  assert.ok(cast('flag').hit)
  run('', 180)
  assert.equal(thing('mouse').ducks, false)
  const arrow = thing('arrow')
  assert.equal(arrow.held?.name, 'big')
  run('', 620)
  assert.ok(thing('mouse').ducks)
  assert.equal(has('free'), false)
  to(42)
  assert.ok(run('', 2200, () => has('free')))
  assert.equal(arrow.x, places[3].x)
  assert.equal(arrow.y, places[3].y)
  assert.ok(!arrow.held)
})

test('There is no room for the lake on a step. Both bring the load back and try again', () => {
  const { land, run, thing, has } = field(def, 26, 36, { kept: { sock: 4 } })
  const mouse = thing('mouse')
  assert.ok(run('down', 3000, () => mouse.mood === 'no'))
  assert.equal(land.state.refused.n, 4)
  assert.equal(thing('arrow').held?.name, 'big')
  assert.ok(run('down', 3500, () => mouse.mood === 'pause'))
  assert.equal(whereIs(land, 'crumb'), 1)
  assert.equal(has('free'), false)
  assert.ok(!thing('arrow').held)
})

test('After the lake goes home, the same shelf fits an entire house', () => {
  const game = cabinet({ found: ['on:overflow/free','on:road/home-overflow','overflow/big'] })
  const { h, w, run, to, cast, walk, land, thing } = game
  cliff(game)
  crumb(game)
  to(25.8)
  walk('jump:30 :50')
  assert.ok(cast('bobbin', 'up').hit)
  run('', 48)
  assert.equal(whereIs(land, 'crumb'), 6)
  to(41)
  assert.ok(run('', 3000, () => thing('arrow').held?.name === 'window'))
  assert.ok(run('', 3000, () => land.kept.window === 3))
  run('right', 120)
  assert.equal(w.target(h)?.it.name, 'window-pane')
  assert.equal(w.target(h)?.label, 'Knock')
  to(35)
  assert.equal(w.target(h)?.it.name, 'hatch')
})

test('Set both shelves, walk from Margin across the Hundred, sit, ride and drop the rope', () => {
  const game = cabinet()
  const { h, w, to, cast, run, walk, thing, land } = game
  walk('use :24')
  assert.equal(whereIs(land, 'sock'), 4)
  crumb(game)
  to(19)
  run('left', 2)
  assert.ok(cast().hit)
  run('', 32)
  assert.equal(whereIs(land, 'crumb'), 5)
  to(49)
  walk('right:222 right+jump:46 right:66 :95')
  const square = thing('overflow-1')
  assert.ok(run('down', 1300, () => square.mode === 'follow'))
  assert.ok(run('down', 1200, () => thing('arrow').held === h))
  assert.ok(run('down', 900, () => h.ground && h.y === def.at[1] + 26 * 16))
  assert.equal(square.mode, 'follow')
  run('', 48)
  to(80.7)
  assert.ok(cast().hit)
  run('', 120)
  assert.ok(w.kept(thing('step-cord')))
})
