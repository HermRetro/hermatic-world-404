import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { lane } from '../../helpers/lane.mjs'
import { at as square } from '../../../src/lands/kit/place.js'
import { campfire } from '../../../src/lands/kit/parts/fire/campfire.js'
import { person } from '../../../src/lands/kit/parts/folk/person.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { fits } from '../../../src/lands/kit/body.js'
import { prompt } from '../../../src/lands/index.js'
import { lift } from '../../../src/lands/kit/parts/movers/lift.js'
import { plate } from '../../../src/lands/kit/parts/switches/plate.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import hands from '../benches/hands.js'

const [left, top] = hands.at
const at = (col, row = 15) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const floor = top + 256
const cave = `
########################################
########################################
########################################
########################################
########################################
########################################
########################################
########################################
#..................#####################
#..................#####################
#..................#####################
#..................#####################
#..................#####################
#..........................#############
#......c...................#############
########################################
########################################
########################################
########################################
########################################
`
const works = `
########################################
########################################
########################################
########################################
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#..c....s...p...............n..........#
###################.A.##################
########################################
########################################
########################################
`
const clear = (w, it) => {
  for (let x = it.x - it.w / 2; x < it.x + it.w / 2; x++)
    if (w.plane.filled(x, it.y - it.h, it.y)) return false
  return true
}

test('E lifts a crate onto her head and sets it down before her', () => {
  const { w, h, run, thing, events } = open(hands, at(4))
  const crate = thing('crate')
  run('', 5)
  run('use')
  assert.ok(w.carried === crate)
  assert.ok(crate.y <= h.y - 32 && crate.y >= h.y - 36)
  run('', 20)
  run('use')
  run('', 60)
  assert.ok(w.carried === null)
  assert.equal(crate.y, floor)
  assert.ok(crate.x > h.x + 15)
  assert.deepEqual(events, ['lift', 'drop'])
})

test('Running with it, E throws it far ahead and it ends on the ground', () => {
  const { w, h, run, thing, events } = open(hands, at(4))
  const crate = thing('crate')
  run('use')
  h.x = at(48).x
  h.y = at(48, 8).y
  run('right', 30)
  const x = h.x
  run('right+use')
  assert.ok(events.includes('throw'))
  run('', 150)
  assert.ok(crate.x > x + 90, String(crate.x - x))
  assert.ok(clear(w, crate))
})

test('Weight takes from her jump', () => {
  const rise = (id, col) => {
    const { w, h, run } = open(hands, at(col))
    if (id) run('use')
    assert.equal(w.carried?.name ?? null, id)
    run('', 10)
    const from = h.y
    let best = from
    run('jump', 80, () => ((best = Math.min(best, h.y)), false))
    return from - best
  }
  const free = rise(null, 2)
  const box = rise('crate', 4)
  const heavy = rise('stone', 10)
  assert.ok(Math.abs(free - box) < 1)
  assert.ok(heavy < free - 8 && heavy > 48, String(heavy))
})

test('Set down against a wall or on a slope, it never ends up inside anything', () => {
  for (const [col, keys] of [
    [2, 'left'],
    [31, 'right'],
    [34, 'right'],
    [39, 'left'],
    [44, 'right'],
  ]) {
    const { g, w, h, run, thing } = open(hands, at(4))
    run('use')
    const crate = thing('crate')
    assert.ok(w.carried === crate)
    h.x = at(col).x
    h.y = at(col, 13).y
    run('', 60)
    run(keys, 25)
    run('', 60)
    run('use')
    run('', 120)
    assert.ok(clear(w, crate), 'at ' + col)
    assert.ok(crate.under, 'at ' + col)
    const x = h.x
    run('left+jump', 60)
    const moved = Math.abs(h.x - x)
    run('right+jump', 90)
    assert.ok(Math.max(moved, Math.abs(h.x - x)) > 20, 'she can still move at ' + col)
    assert.ok(g.land)
  }
})

test('Laid at her feet it lets her out, and then carries her', () => {
  const { w, h, run, thing } = open(hands, at(4))
  const crate = thing('crate')
  run('use')
  run('', 10)
  run('down+use', 30)
  assert.ok(w.carried === null)
  assert.equal(crate.y, floor)
  assert.ok(Math.abs(crate.x - h.x) < 2)
  run('left', 20)
  run('right+jump', 20)
  run('', 80)
  assert.ok(h.ground === crate)
  assert.equal(h.y, floor - 16)
})

test('Thrown straight up it comes down on her head again', () => {
  const { w, run, thing, events } = open(hands, at(4))
  run('use')
  run('', 10)
  run('up+use')
  assert.ok(w.carried === null)
  run('', 200, () => w.carried)
  assert.ok(w.carried === thing('crate'))
  assert.deepEqual(events, ['lift', 'throw', 'lift'])
})

test('Loads pile up, and the pile rides along when the lowest is moved', () => {
  const { w, run, thing } = open(hands, at(4))
  const [crate, second] = [thing('crate'), thing('second')]
  run('', 5)
  second.x = crate.x
  second.y = crate.y - 60
  run('', 90)
  assert.ok(second.under === crate)
  assert.equal(w.load(crate), 1)
  w.glide(crate, crate.x + 9, crate.y)
  run('', 5)
  assert.equal(second.x, crate.x)
  assert.equal(second.y, crate.y - 16)
})

test('A barrel floats with her on it, a stone sinks and takes her down', () => {
  const { h, run, thing } = open(hands, at(46))
  const barrel = thing('barrel')
  barrel.x = at(53).x
  barrel.y = at(53, 15).y
  h.x = barrel.x
  h.y = barrel.y - 40
  run('', 240)
  assert.ok(h.ground === barrel)
  assert.ok(barrel.y > floor + 6 && barrel.y < floor + 20, String(barrel.y - floor))

  const other = open(hands, at(44))
  other.run('use')
  assert.equal(other.w.carried?.name, 'sinker')
  other.run('right', 90)
  other.run('', 120)
  assert.ok(other.h.y > floor + 44, String(other.h.y - floor))
  other.run('use')
  other.run('', 160)
  assert.ok(other.h.y < floor + 30)
})

test('A jar breaks where it hits and spills what was in it', () => {
  const { land, run, thing } = open(hands, at(13))
  const jar = thing('jar')
  run('use')
  run('', 10)
  run('up+use')
  run('left', 200)
  assert.ok(jar.broken)
  assert.ok(land.things.some((it) => it.what === 'loaf' && it.fresh && !it.gone))
})

test('What hits the ground calls out how hard', () => {
  const { w, run, thing } = open(hands, at(10))
  const heard = []
  const ear = { x: at(14).x, y: floor }
  w.add(thing('stone').land, { ...ear, kind: { hear: (it, _, call) => heard.push(call) } })
  run('use')
  assert.equal(w.carried?.name, 'stone')
  run('up+use')
  run('left', 160)
  const thud = heard.find((one) => one.name === 'thud')
  assert.ok(thud)
  assert.equal(thud.by.name, 'stone')
  assert.ok(thud.by.speed > 200)
})

test('A place that waits for a load takes it, and gives it back', () => {
  const { w, run, thing, land } = open(hands, at(42))
  run('use')
  const lantern = thing('lantern')
  assert.ok(w.carried === lantern)
  const hook = thing('hook')
  w.hero.x = hook.x
  w.hero.y = floor
  run('', 5)
  assert.equal(w.target(w.hero)?.label, 'Hang')
  run('use')
  run('', 30)
  assert.ok(w.carried === null)
  assert.ok(w.on(land, 'hook'))
  assert.ok(hook.has === lantern)
  run('use')
  assert.ok(w.carried === lantern)
  assert.ok(!w.on(land, 'hook'))
})

test('What is kept is still there when the game is loaded', () => {
  const first = open(hands, at(21))
  first.run('use')
  const niche = first.thing('niche')
  first.w.hero.x = niche.x
  first.run('', 5)
  assert.equal(first.w.carried?.name, 'loaf')
  first.run('use')
  assert.ok(first.w.on(first.land, 'niche'))
  const { w, land, run, thing } = open(hands, { ...at(70), found: [...first.w.found] })
  run('', 5)
  assert.ok(w.on(land, 'niche'))
  assert.ok(thing('niche').has === thing('loaf'))
  w.restore([])
  run('', 5)
  assert.ok(!thing('niche').has)
  assert.equal(thing('loaf').x, thing('loaf').homeX)
})

test('Wound back, she finds it where she lifted it', () => {
  const { w, h, run, thing } = open(hands, at(4))
  const crate = thing('crate')
  run('use')
  run('right', 60)
  w.hurt(h)
  run('', 160)
  assert.ok(w.carried === null)
  assert.equal(crate.x, crate.homeX)
  assert.equal(crate.y, floor)
})

test('Left behind out of sight it goes home', () => {
  const { h, run, thing } = open(hands, at(4))
  const crate = thing('crate')
  run('use')
  h.x = at(12.5).x
  run('', 5)
  run('use')
  assert.notEqual(crate.x, crate.homeX)
  h.x = at(100).x
  run('', 300)
  h.x = at(20).x
  run('', 5)
  assert.equal(crate.x, crate.homeX)
})

test('She rests at a fire and takes a burning stick from it', () => {
  const { w, run, events, thing, land } = open(hands, at(81))
  run('right', 30)
  run('', 10)
  assert.ok(events.includes('camp'))
  assert.deepEqual(w.rest, { land: 'hands', x: thing('fire').x, y: thing('fire').y })
  const { stick } = w.gear.tools
  run('use')
  assert.ok(stick.lit)
  // Whatever she runs past catches, and the lamp that waited for it comes on.
  run('right', 45)
  assert.ok(w.on(land, 'basket'))
  assert.ok(w.lit(thing('basket').x, thing('basket').y - 30, true) > 0.7)
  run('', 120 * 12)
  assert.ok(!stick.lit)
})

test('Fire runs through the web, up the wick and into the torch', () => {
  const { w, h, run, land, thing } = open(hands, at(89))
  const web = thing('web')
  const { stick } = w.gear.tools
  run('right', 60)
  assert.ok(h.x < web.x, 'the web stops her')
  stick.take()
  run('right', 30)
  run('', 300)
  assert.ok(w.on(land, 'web'))
  assert.ok(w.found.has('hands/web'))
  stick.take()
  h.x = thing('wick').x - 12
  run('right', 4)
  run('', 260)
  assert.ok(w.on(land, 'wick'))
  assert.ok(w.on(land, 'end'))
})

test('Water ends a stick, and a planted one burns on', () => {
  const { w, h, run, land, events } = open(hands, at(44))
  const { stick } = w.gear.tools
  stick.take()
  h.x = at(41).x
  h.dir = 1
  run('', 2)
  run('use')
  assert.ok(!stick.lit)
  const planted = land.things.find((it) => it.left > 0 && !it.gone)
  assert.ok(planted)
  assert.ok(events.includes('drop'))
  run('use')
  assert.ok(stick.lit)
  assert.ok(stick.left < 12)
  h.x = at(53).x
  run('', 60)
  assert.ok(!stick.lit)
})

test('A brazier with a time of its own goes out again', () => {
  const { w, run, thing, land } = open(hands, at(99))
  w.gear.tools.stick.take()
  thing('bowl').kind.kindle(thing('bowl'), w, 0, 0)
  assert.ok(w.on(land, 'bowl'))
  run('', 120 * 7)
  assert.ok(!w.on(land, 'bowl'))
})

test('A lantern goes out in water and is lit again at a fire', () => {
  const { w, h, run, thing } = open(hands, at(42))
  const lantern = thing('lantern')
  run('use')
  h.x = at(53).x
  run('down', 90)
  assert.equal(lantern.lit, false)
  const fire = thing('workshop-fire')
  h.x = fire.x
  h.y = fire.y
  run('', 10)
  assert.equal(w.target(h)?.label, 'Light')
  run('use')
  assert.ok(lantern.lit)
})

test('Wet things only steam', () => {
  const { w, thing, run } = open(hands, at(30, 35))
  const heap = thing('paper-heap')
  run('', 100)
  assert.equal(heap.kind.kindle(heap, w, heap.x, heap.y), false)
  assert.equal(heap.since, -1)
})

test('Living lights mind how she behaves', () => {
  const { w, h, thing, run } = open(hands, at(57, 35))
  const [moss, crystal] = [thing('moss'), thing('crystal')]
  run('', 60)
  assert.ok(moss.level < 0.1)
  assert.ok(crystal.level > 0.7)
  run('down', 260)
  assert.equal(w.quiet, 1)
  assert.ok(moss.level > 0.9)
  h.x = at(30).x
  run('', 60)
  assert.ok(crystal.level < 0.2)
})

test('Someone looks out when she knocks', () => {
  const { w, h, thing, run } = open(hands, at(63, 35))
  const pane = thing('window')
  run('', 5)
  h.x = pane.x
  run('jump', 25, () => w.target(h)?.it === pane)
  h.hold = { kind: 'rope' }
  assert.equal(w.target(h), null, 'from a rope nobody knocks')
  h.hold = null
  run('use')
  assert.ok(w.time - pane.knocked < 1)
  run('', 240)
  assert.ok(pane.level < 0.1)
  run('', 320)
  assert.equal(pane.level, 1)
})

test('What was put on a plate stays there, what was left on the ground does not', () => {
  const { w, h, land, run, thing } = open(hands, at(4))
  const [crate, second] = [thing('crate'), thing('second')]
  const box = (it) => ({ left: it.x - 16, right: it.x + 16, top: it.y - 4, bottom: it.y })
  const plate = w.add(land, { x: at(2).x, y: floor, w: 32, h: 4, kind: { box, always: true } })
  Object.assign(crate, { x: plate.x, y: floor - 60 })
  Object.assign(second, { x: at(12.5).x, y: floor - 20 })
  run('', 90)
  assert.ok(crate.under === plate)
  assert.equal(w.load(plate), 1)
  h.x = at(100).x
  run('', 300)
  plate.x += 30
  h.x = at(20).x
  run('', 5)
  assert.equal(second.x, second.homeX)
  assert.equal(crate.x, plate.x)
  w.restore([])
  run('', 5)
  assert.equal(crate.x, crate.homeX)
})

test('A barrel rolls where she pushes it', () => {
  const { h, run, thing } = open(hands, at(18))
  const barrel = thing('barrel')
  run('left', 60)
  assert.ok(barrel.x < barrel.homeX - 20, String(barrel.x - barrel.homeX))
  assert.ok(h.x > barrel.x)
})

test('Under a low roof she cannot lift, and a load is knocked off, never pushed into rock', () => {
  const low = {
    ...hands,
    id: 'low',
    at: [hands.at[0], hands.at[1] - 3200],
    rooms: [{ at: [0, 0], map: cave, things: { c: hands.rooms[0].things.c } }],
  }
  const { w, h, run, thing } = open(low, { x: left + 5 * 16, y: top - 3200 + 13 * 16 })
  const crate = thing('crate')
  run('right', 14)
  run('', 10)
  run('use')
  assert.ok(w.carried === crate)
  // She crawls to a gap that is hers alone.
  for (const keys of ['right', 'right+down', 'right', 'right+jump']) {
    run(keys, 90)
    assert.ok(clear(w, crate), keys)
  }
  run('', 60)
  assert.ok(clear(w, crate))
  const { x } = h
  run('left', 60)
  assert.ok(h.x < x - 40, 'she can always go back')
})

test('Whatever she does with them, no load ends up in rock and she is never stuck', () => {
  const moves = ['', 'left', 'right', 'right+jump', 'left+jump', 'down', 'down+right', 'up', 'jump']
  for (let seed = 1; seed <= 12; seed++) {
    let n = seed * 7919
    const chance = () => (n = (n * 16807) % 2147483647) / 2147483647
    const { w, h, land, run } = open(hands, at([4, 12, 24, 32, 42, 45, 64, 84, 95, 106][seed % 10]))
    const loads = land.things.filter((it) => it.what)
    for (let i = 0; i < 160; i++) {
      const keys = moves[Math.floor(chance() * moves.length)]
      if (chance() < 0.45) run(keys + '+use')
      run(keys, 4 + Math.floor(chance() * 40))
      const x = Math.round(h.x)
      const y = Math.round(h.y)
      assert.ok(w.rewinding || fits(w, h, x, y), 'her, seed ' + seed + ' move ' + i + ' ' + keys)
      const near = loads.filter((it) => !it.broken && Math.abs(it.x - h.x) < 600)
      // What rolls over an edge may graze it for one step.
      if (!near.every((it) => clear(w, it))) run('', 1)
      for (const it of near)
        assert.ok(clear(w, it), it.name + ', seed ' + seed + ' move ' + i + ' ' + keys)
    }
  }
})

test('Loads work with plates and lifts, and she with them', () => {
  const def = {
    ...hands,
    id: 'works',
    at: [left, top + 3200],
    rooms: [
      {
        at: [0, 0],
        map: works,
        things: {
          c: crate({ id: 'crate' }),
          s: stone({ id: 'stone' }),
          p: plate({ id: 'plate', sets: 'up', weight: 2 }),
          A: lift({ id: 'lift', path: [[0, -6]], when: 'up' }),
          n: lantern({ id: 'lantern' }),
        },
      },
    ],
  }
  const { w, h, land, run, thing } = open(def, { x: left + 256, y: top + 3200 + 250 })
  const [box, heavy, lamp] = [thing('crate'), thing('stone'), thing('lantern')]
  const on = (it, x) => Object.assign(it, { x, y: h.y - 24, vy: 0, under: null })
  run('', 5)
  const pad = thing('plate')
  on(box, pad.x)
  run('', 60)
  assert.ok(!w.on(land, 'up'), 'a crate alone is too light')
  on(box, left + 20.5 * 16)
  on(lamp, left + 19.5 * 16)
  run('', 60)
  h.x = box.x
  h.y = box.y - 40
  run('', 60)
  assert.ok(h.ground === box, 'she stands on the crate on the lift')
  const low = h.y
  on(heavy, pad.x)
  run('', 320)
  assert.ok(w.on(land, 'up'))
  assert.ok(h.y < low - 80, 'all went up ' + (low - h.y))
  assert.ok(h.ground === box)
  assert.equal(lamp.y, box.y)
  assert.ok(w.lit(lamp.x, lamp.y - 6) > 0.95)
})

test('A load on the same square as a lever, a person or a fire can always be taken away again', () => {
  const others = {
    lever: () => lever({ id: 'other', sets: 'on' }),
    person: () => person({ id: 'other', look: 'fen', says: ['Yes.'] }),
    fire: () => campfire({ id: 'other' }),
  }
  for (const [name, other] of Object.entries(others))
    for (const turned of [false, true]) {
      const two = [crate({ id: 'box' }), other()]
      const { w, h, run, thing, x } = lane((c, r) => (r >= 20 ? '=' : '.'), {
        things: [square(30, 19, ...(turned ? two.reverse() : two))],
        col: 28,
      })
      run('', 30)
      for (const col of [29.4, 30.5, 31.6]) {
        Object.assign(h, { x: x(col), dir: col > 30.5 ? -1 : 1 })
        run('', 2)
        assert.equal(w.target(h)?.it === thing('box'), true, name + ' at ' + col)
      }
      run('use')
      assert.equal(w.carried === thing('box'), true)
      run('', 5)
      if (name === 'lever') assert.equal(w.target(h)?.label, 'Pull')
    }
})

test('What she holds on to says what E does meanwhile, if it knows', () => {
  const { g, h, run } = open(hands, at(5))
  run('', 5)
  h.hold = { kind: 'thread', step: () => {} }
  assert.equal(prompt(g), null)
  h.hold.prompt = () => 'Let go'
  assert.equal(prompt(g), 'Let go')
})
