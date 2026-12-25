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
/** What she has fetched from somewhere, on her head at once. */
function take({ w, h }, load) {
  Object.assign(load, { asleep: 0, x: h.x, y: h.y })
  if (load.title) Object.assign(load, { side: 'now', fish: false })
  w.gear.tools.carry.lift(load)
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
  take(world, thing('whales'))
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
  take(world, thing('whales'))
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
  take(world, thing('pebble-2'))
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

/** Puts volumes into the gaps, one after the other, as if she had just come with each. */
function shelve(world, order) {
  const { w, run, go, use, thing } = world
  for (const [n, volume] of order.entries()) {
    if (!volume) continue
    const one = thing('volume-' + volume)
    take(world, one)
    go(141.5 + n)
    assert.ok(use('gap-' + (n + 1)), 'gap ' + (n + 1) + ' does not take volume ' + volume)
    run('', 5)
    assert.ok(thing('gap-' + (n + 1)).has === one)
  }
}

test('Puzzle 9: only one order of the five volumes makes one thread of it, and it can be tried for ever', () => {
  const world = seam(142, 52, { line: 153, on: ['pin1', 'pin2'] })
  const { w, h, thing, run, on, go, use, wait, where } = world
  run('', 10)
  // By height alone this fits as well.
  shelve(world, [3, 2, 5, 1, 4])
  run('', 600)
  assert.ok(!on('between'))
  go(149, { most: 20 })
  assert.ok(h.x < at(146, 0).x, 'she is at ' + where())
  // She takes the one she faces.
  go(141.5)
  run('', 60)
  go(142.4)
  run('', 30)
  assert.ok(use('volume-2'), 'she is at ' + where() + ' and E means ' + w.target(h)?.it.name)
  run('', 5)
  assert.equal(w.carried?.volume, 2)
  w.gear.tools.carry.lay(h)
  go(144.4)
  assert.ok(use('volume-1'))
  run('', 5)
  go(142.6)
  assert.ok(use('gap-2'))
  shelve(world, [0, 0, 0, 2, 0])
  assert.ok(
    wait(() => on('between'), 5),
    'the thread is whole and nothing happens',
  )
  run('', 200)
  // Behind it: a chair, two windows, a ticket.
  go(151.2)
  assert.ok(use('sewing'), 'E means ' + w.target(h)?.it.name + ' at ' + where())
  assert.ok(on('ticket'))
  go(149.8)
  run('down', 300)
  assert.equal(thing('room-between').dim, 1)
  run('', 200)
  assert.equal(thing('room-between').dim, 0)
  const back = world.again(148, 52)
  back.run('', 30)
  assert.ok(back.go(142), 'she cannot come out again')
})

test('Puzzle 9: what stands in the gaps stands there again when the game goes on', () => {
  const world = seam(142, 52, { line: 153, on: ['pin1', 'pin2'] })
  shelve(world, [3, 2, 0, 0, 0])
  const later = world.again()
  later.run('', 20)
  assert.equal(later.thing('gap-2').has?.volume, 2)
  assert.equal(later.thing('gap-1').has?.volume, 3)
  assert.equal(later.thing('gap-3').has, null)
  later.go(142.5)
  assert.ok(later.use('volume-2'))
  later.run('', 5)
  assert.equal(later.w.carried?.volume, 2)
})

test('Puzzle 9: the volumes are the same in the water, and one waits on a shelf that is only there sometimes', () => {
  const world = swimmer(112, 14, { line: 100, on: ['pin1', 'pin2', 'pin3'] })
  const { w, h, thing, land, run, put, wait } = world
  assert.ok(wait(() => w.target(h)?.it.name === 'volume-1' || h.y > at(0, 18).y - 2, 5, 'down'))
  run('', 3)
  run('use', 2)
  assert.equal(w.carried?.volume, 1)
  run('left', 300)
  assert.equal(w.carried?.volume, 1)
  w.gear.tools.carry.lay(h)
  const four = thing('volume-4')
  assert.ok(!w.here(four))
  put(193, 4)
  run('', 5)
  assert.ok(leadTo(w, land, at(195, 0).x - 8))
  assert.ok(w.here(four))
  put(193, 30)
  run('', 10)
  run('use', 2)
  assert.ok(w.carried === four && four.page === undefined)
})

test('Puzzle 9: with the ticket a book stays a book, and the owl of the sea gives away what it kept', () => {
  const world = swimmer(116, 24, { line: 112, on: ['pin1', 'whale'], kept: { swept: true } })
  const { w, h, thing, land, run, on, use, wait, go, put, where } = world
  const potatoes = thing('potatoes')
  take(world, potatoes)
  run('', 10)
  assert.equal(w.carried, null, 'without a ticket it swims off')
  w.set(land, 'ticket', true, true)
  w.begin(potatoes)
  take(world, potatoes)
  run('up+right', 100, () => h.x > at(117, 0).x)
  assert.ok(w.carried === potatoes && !potatoes.fish)
  run('down', 500, () => h.y > at(0, 27).y)
  assert.ok(use('wet-owl'), 'she is at ' + where() + ' and E means ' + w.target(h)?.it.name)
  const two = thing('sequel')
  assert.equal(w.carried, null)
  assert.ok(wait(() => !two.shut, 4))
  assert.ok(!potatoes.gone)
  run('down', 500, () => h.y > at(0, 28).y)
  assert.ok(use('sequel'), 'she is at ' + where() + ' and E means ' + w.target(h)?.it.name)
  run('', 5)
  assert.ok(w.carried === two)
  // Home with it, and to the cat.
  put(56, 35)
  run('', 10)
  w.gear.tools.carry.lay(h)
  go(50.4)
  assert.ok(use('paperweight'))
  run('', 10)
  go(54.5)
  w.gear.tools.carry.lay(h)
  take(world, two)
  go(52)
  feed(world, 'sequel')
  assert.ok(on('whale-two'))
  assert.ok(wait(() => land.state.whales[1].wetted, 10))
})

test('Puzzle 10: a fish that sleeps where the showcase will be is a book in the showcase', () => {
  const world = seam(57, 35, { line: 106, on: ['pin1'] })
  const { w, h, thing, land, run, on, use, go, put, where, press } = world
  const moths = thing('moths')
  run('', 10)
  assert.ok(use('cord'), 'E means ' + w.target(h)?.it.name)
  assert.ok(on('night'))
  put(104, 32)
  take(world, moths)
  run('right', 60, () => !w.carried)
  assert.equal(w.carried, null, 'it is still on her head at ' + where())
  run('left', 20)
  const { x, y } = moths
  run('', 400)
  assert.ok(moths.fish && Math.hypot(moths.x - x, moths.y - y) < 2, 'it swims at night')
  assert.ok(leadTo(w, land, at(113, 0).x - 8))
  run('', 60)
  const box = thing('showcase')
  assert.ok(box.has === moths && box.lit === 1, 'it is at ' + where(moths))
  // It is still there in a game that goes on from here, and E gives it back.
  const later = world.again(107, 32, { line: 113 })
  later.run('', 20)
  assert.equal(later.thing('showcase').has?.title, 'moths')
  put(107, 32)
  press('use')
  assert.ok(w.carried === moths && !box.has)
})

test('Puzzle 10: by day no fish waits for that, and it is day again whenever she comes back', () => {
  const world = seam(57, 35, { line: 106, on: ['pin1'] })
  const { w, h, thing, land, run, on, use, put } = world
  const balloons = thing('balloons')
  put(104, 32)
  take(world, balloons)
  run('right', 60, () => !w.carried)
  run('left', 20)
  run('', 300)
  leadTo(w, land, at(113, 0).x - 8)
  run('', 200)
  assert.ok(!thing('showcase').has && !balloons.fish)
  put(57, 35)
  run('', 10)
  assert.ok(use('cord') && on('night'))
  h.x = land.left - 500
  run('', 10)
  assert.ok(!on('night'))
})

test('Puzzle 11: the shell opens to the amethyst, and the pane shows the order of the five', () => {
  const world = seam(163, 5, { line: 146, on: ['pin1', 'pin2'] })
  const { w, h, thing, run, on, go, use, where } = world
  run('', 5)
  go(158, { most: 30 })
  assert.ok(h.x > at(161, 0).x, 'the shell lets her pass')
  assert.ok(use('shell'))
  run('', 60)
  w.call('tune:tide', h.x, h.y - 20)
  run('', 400)
  assert.ok(!on('rim'))
  w.call('tune:amethyst', h.x, h.y - 20)
  assert.ok(run('', 1600, () => on('rim')))
  run('', 60)
  assert.ok(go(151), 'she is at ' + where())
  run('', 60)
  assert.equal(w.target(h).label, 'Tap')
  assert.ok(!thing('pane').open)
  const later = seam(151, 5, { line: 146, on: ['pin1', 'pin2', 'rim'], found: ['item:fork'] })
  assert.ok(later.use('pane'))
  assert.ok(later.run('', 600, () => later.thing('pane').open))
  // Heard from afar it is clear already, and she comes back out in any case.
  const third = seam(151, 5, { line: 146, on: ['pin1', 'pin2', 'rim'], found: ['on:mines/heart'] })
  third.run('', 10)
  assert.ok(third.thing('pane').open)
  assert.ok(third.go(163))
})

test('Puzzle 7: any other book is a giant fish for a while, and she gets it back', () => {
  const world = seam(56, 35, {})
  const { w, h, thing, land, run, wait, use, go } = world
  run('', 10)
  go(50.4)
  assert.ok(use('paperweight'))
  run('', 10)
  go(56)
  w.gear.tools.carry.lay(h)
  const balloons = thing('balloons')
  take(world, balloons)
  go(52)
  feed(world, 'balloons')
  const { giant } = land.state
  assert.ok(wait(() => giant.wetted) && giant.title === 'balloons')
  assert.ok(
    wait(() => !balloons.gone && !giant.title, 40),
    'the cat keeps it',
  )
  assert.ok(!balloons.fish && !land.state.sunk)
})
