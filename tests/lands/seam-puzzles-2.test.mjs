import assert from 'node:assert/strict'
import test from 'node:test'
import { leadTo } from '../../src/lands/seam/parts/line.js'
import { afloat, at, colOf as colAt, rowOf as rowAt, seam as begin } from '../helpers/seam.mjs'

// Puzzles 7 to 11, played with keys.
const colOf = (x) => Math.floor(colAt(x))
const rowOf = (y) => Math.round(rowAt(y))

/** The land as somebody finds it who has been here, and a few more things to do in it. */
function seam(col, row, options, open = begin) {
  const world = open(col, row, options)
  const { w, h, land, run } = world
  return {
    ...world,
    /** Until something is so, or she has waited too long. */
    wait: (enough, seconds = 20, keys = '') => run(keys, seconds * 120, enough),
    /** Presses a key once and lets go. */
    press: (keys, rest = 30) => (run(keys, 2), run('', rest)),
    on: (name) => !!w.on(land, name),
    /** Puts her somewhere at once, for the walks other tests have shown. */
    put: (c, r) => Object.assign(h, at(c, r), { vx: 0, vy: 0, ground: null }),
  }
}
const swimmer = (col, row, options) => seam(col, row, options, afloat)

test('Puzzle 7: she lifts the paperweight, puts it back, and the cat pushes it into the tank', () => {
  const { run, thing, land, w, press, wait } = seam(50, 35)
  run('', 60)
  const weight = thing('paperweight')
  const cat = thing('desk-cat')
  assert.ok(land.state.forms.has === weight)
  assert.equal(w.target(w.hero).it.name, 'paperweight')
  press('use')
  assert.ok(w.carried === weight)
  assert.ok(
    wait(() => cat.mood === 'doze'),
    'the cat does not lie down on the papers',
  )
  assert.equal(w.target(w.hero).it.name, 'forms')
  press('use')
  assert.ok(land.state.gift === weight)
  const ball = thing('ball')
  assert.ok(
    wait(() => ball.act === 'falls'),
    'nothing falls',
  )
  assert.ok(ball.y < at(0, 6).y)
  assert.ok(weight.gone && colOf(ball.x) === 107)
  assert.ok(wait(() => ball.act === 'rests'))
  assert.equal(rowOf(ball.y), 36)
  assert.ok(!land.kept.swept && !w.on(land, 'castle'))
  // The cat has it out again, and everything is as before.
  assert.ok(
    wait(() => land.state.forms.has === weight, 30),
    'she never gets it back',
  )
  assert.ok(wait(() => !ball.act))
})

/** From the forms into the tank: whatever she has on her head, she stands on the desk. */
function feed(world, name) {
  const { w, thing, land, press, wait } = world
  const load = thing(name)
  assert.ok(w.carried === load, name + ' is not on her head')
  assert.equal(w.target(w.hero)?.it.name, 'forms')
  press('use')
  assert.ok(land.state.gift === load)
  assert.ok(
    wait(() => load.gone),
    'the cat does not push ' + name,
  )
}

test('Puzzle 7: at the third notch the ball breaks the castle, and WHALES goes up to the surface', () => {
  const world = seam(53, 35, { on: ['pin1', 'pin2', 'pin3'] })
  const { thing, land, w, wait, on, put, go, use, where } = world
  world.run('', 30)
  assert.ok(use('tank'))
  world.run('', 200)
  assert.equal(land.kept.notch, 2)
  const whales = thing('whales')
  assert.ok(!w.levelAt(at(184, 0).x, at(0, 36).y))
  go(50.4)
  assert.ok(use('paperweight'))
  world.run('', 20)
  go(52)
  feed(world, 'paperweight')
  assert.ok(
    wait(() => on('castle')),
    'the roof holds',
  )
  assert.ok(thing('castle-roof').broken)
  assert.ok(wait(() => whales.fish))
  const ball = thing('ball')
  assert.ok(wait(() => ball.act === 'rests'))
  assert.equal(rowOf(ball.y), 38)
  // Nobody has to be there for it, but she would like to see it.
  put(170, 5)
  assert.ok(
    wait(() => whales.y < at(0, 10).y, 40),
    'it is at ' + where(whales),
  )
  assert.ok(!on('whale'))
  // With the line on the far side of it the book falls into the attic.
  put(193, 4)
  world.run('', 20)
  assert.ok(leadTo(w, land, at(188, 0).x - 8))
  assert.ok(wait(() => !whales.fish && whales.under !== null))
  world.run('', 200)
  assert.equal(rowOf(whales.y), 18)
})

test('Puzzle 7: WHALES given to the cat is a whale next door, and the great square lies bare', () => {
  const world = seam(50, 35, { on: ['castle'] })
  const { thing, land, w, wait, on, use, go } = world
  world.run('', 20)
  // The paperweight lies where she wants to put it. She has to take that away first.
  w.gear.tools.carry.lift(thing('whales'))
  world.run('', 10)
  assert.notEqual(w.target(w.hero)?.it.name, 'forms')
  w.gear.tools.carry.lay(w.hero)
  w.begin(thing('whales'))
  assert.ok(use('paperweight'))
  world.run('', 20)
  go(56.5)
  world.run('down+use', 2)
  world.run('', 40)
  assert.equal(w.carried, null)
  w.gear.tools.carry.lift(thing('whales'))
  go(52)
  feed(world, 'whales')
  assert.ok(on('whale'))
  assert.ok(
    wait(() => land.kept.swept, 30),
    'nothing sweeps',
  )
  const later = world.again()
  later.run('', 10)
  assert.ok(later.w.on(later.land, 'whale'))
  assert.ok(later.land.kept.swept && !later.thing('whales'))
})

test('Puzzle 8: a pebble dropped into the chimney of the small library breaks the slab of the large one', () => {
  const world = swimmer(57, 30, { line: 47, on: ['pin1'] })
  const { thing, w, h, land, run, wait, on, use, go, where, put } = world
  run('', 5)
  go(59.6, { keys: 'down' })
  run('down', 200)
  assert.ok(use('pebble-1'), 'she is at ' + where() + ' and E means ' + w.target(h)?.it.name)
  const pebble = thing('pebble-1')
  assert.ok(w.carried === pebble)
  // Up over the roof of the small library, and down to its chimney.
  run('up+jump', 200, () => h.y < at(0, 32).y)
  go(50.5, { keys: 'up' })
  run('down', 900, () => h.y > at(0, 33).y - 2)
  assert.ok(
    use('chimney'),
    'she is at ' + world.where() + ' and E means ' + w.target(h)?.it.name + !!w.carried,
  )
  assert.equal(w.carried, null)
  assert.ok(
    wait(() => on('hearth'), 8),
    'the slab holds',
  )
  // The stone lies where stones lie, and the way down is open, also in a game that goes on from here.
  run('', 60)
  assert.ok(Math.abs(pebble.x - pebble.homeX) < 2 && !pebble.gone)
  const later = world.again(44, 38, { line: 60 })
  assert.ok(
    later.run('', 400, () => later.h.y > at(0, 48).y),
    'she stands at ' + later.where(),
  )
  assert.ok(later.w.found.has('seam/stitching') === false)
  put(60, 37)
  assert.ok(land)
})

test('Puzzle 8: a chimney whose hearth is under water gives the pebble back', () => {
  const world = swimmer(50, 31, { line: 44, on: ['pin1'] })
  const { thing, w, h, run, wait, on, use } = world
  w.gear.tools.carry.lift(thing('pebble-2'))
  run('down', 900, () => h.y > at(0, 33).y - 2)
  assert.ok(
    use('chimney'),
    'she is at ' + world.where() + ' and E means ' + w.target(h)?.it.name + !!w.carried,
  )
  run('', 10)
  assert.ok(thing('pebble-2')?.gone ?? true)
  assert.ok(wait(() => thing('pebble-2') && !thing('pebble-2').gone, 3))
  run('', 1200)
  assert.ok(!on('hearth') && !actOf(world))
})
const actOf = ({ land }) => land.state.hearth.act
