import assert from 'node:assert/strict'
import test from 'node:test'
import underside from '../../src/lands/underside/index.js'
import { grown, leaves } from '../../src/lands/underside/look/goldfish.js'
import { music } from '../../src/lands/underside/sound.js'
import { open } from '../helpers/land.mjs'

const [left, top] = underside.at
const x = (col) => left + 16 * col + 8
const y = (row) => top + 16 * row

/** Her in the middle of a column with her feet at the upper edge of a row; `turned` she hangs from there. */
function at(c, r, { turned = false, ...more } = {}) {
  const game = open('underside', { x: x(c), y: y(r), ...more })
  Object.assign(game.h, { x: x(c), y: y(r), vx: 0, vy: 0, ground: null, turned, lastFloor: y(r) })
  game.run('', 24)
  game.land = game.w.lands.get('underside')
  return game
}
const thing = (game, id) => game.land.things.find((one) => one.name === id)
const actor = (game, name) =>
  game.land.state.behind.far.find((one) => one.act.name === name && one.shown > 0)

test('Before she is turned over the line gives way under her, and the band holds its breath with her', () => {
  const game = at(101, 23)
  const over = thing(game, 'over')
  assert.equal(over.push, 0)
  assert.ok(game.run('down', 400, () => over.breath))
  assert.ok(!game.h.turned)
  // It bends to where she is going.
  assert.ok(over.line.gap < 0 && over.push > 0.3)
  assert.ok(game.run('down', 400, () => game.h.turned))
  game.run('', 2)
  assert.ok(game.w.time - over.since < 0.2)
  game.run('', 260)
  assert.ok(!game.land.state.breath)
})

test('Turned over, the bass has the tune', () => {
  const { w, h, land } = at(101, 23)
  assert.equal(music(w, land).swap, 0)
  h.turned = true
  assert.equal(music(w, land).swap, 1)
})

test('Whoever falls far hears nothing but the wind', () => {
  const game = at(46, 12)
  assert.ok(game.run('', 400, () => game.land.state.falling))
  assert.equal(music(game.w, game.land).mix, 0)
})

test('In the room with the two chairs there is one glass, behind the wall', () => {
  const { w, land } = at(67, 5)
  assert.deepEqual(music(w, land).room, 'wall')
  assert.equal(music(w, land).mix.floor, 0)
})

test('Something long comes under the stars for a whistle', () => {
  const game = at(57, 52)
  game.run('', 240)
  game.w.call('whistle', game.h.x, game.h.y - 14, game.h, 400)
  assert.ok(game.run('', 240, () => actor(game, 'swimmer')))
})

test('The windows of the far town go dark one after another while a stick burns, and all come back', () => {
  const game = at(12, 14)
  const town = game.land.state.behind.far.find((one) => one.act.name === 'town')
  const stick = { lit: false }
  Object.defineProperty(game.w.gear.tools, 'stick', { value: stick })
  const lit = () => town.lit.filter(Boolean).length
  const all = lit()
  stick.lit = true
  for (let n = 0; n < 500; n++)
    town.act.step(town, Object.assign(game.w, { time: game.w.time + 0.02 }), 0.02)
  assert.equal(lit(), 0)
  stick.lit = false
  for (let n = 0; n < 100; n++)
    town.act.step(town, Object.assign(game.w, { time: game.w.time + 0.02 }), 0.02)
  assert.equal(lit(), all)
})

test('The belly stops at the window of the garden for whoever sits, and a hand is laid on the glass', () => {
  const game = at(112, 1, { turned: true })
  const window = thing(game, 'garden-window')
  assert.ok(game.run('down', 2400, () => window.hand === 1))
  const { belly } = window
  game.run('down', 120)
  assert.equal(window.belly, belly)
  game.run('left', 200)
  assert.equal(window.hand, 0)
})

test('The shoal goes up into the lake and comes down again, and makes room for her', () => {
  const game = at(104, 23)
  const shoal = thing(game, 'shoal')
  const sides = new Set()
  for (let n = 0; n < 36 * 120; n += 60) {
    game.run('', 60)
    sides.add(shoal.inside)
  }
  assert.equal(sides.size, 2)
})

test('It rains on both sides of the lake, and stops', () => {
  const game = at(91, 23)
  const rains = thing(game, 'rains')
  assert.equal(rains.falls, 0)
  game.w.time = 160
  game.run('', 1200)
  assert.ok(rains.falls > 0.9)
  game.w.time = 210
  game.run('', 1200)
  assert.equal(rains.falls, 0)
})

test('After a long fall somebody far away dives as well, and the jury has its cards up in the end', () => {
  const game = at(57, 52)
  const diver = () => actor(game, 'diver')
  game.run('', 400)
  assert.ok(!diver())
  game.land.state.fell = game.w.time
  assert.ok(game.run('', 600, diver))
  assert.ok(game.run('', 2400, () => !diver()))
})

test('The goldfish grows from visit to visit until the moon is too small for it', () => {
  const sizes = [1, 2, 3, 4, 5, 6].map(grown)
  assert.deepEqual(
    sizes,
    [...sizes].sort((a, b) => a - b),
  )
  assert.ok(sizes[5] > 176)
  assert.equal(grown(7), 0)
  assert.ok(leaves > 7)
})
