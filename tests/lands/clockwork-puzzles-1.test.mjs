import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/clockwork/index.js'
import { open } from '../helpers/land.mjs'

// Puzzles 1 to 6, from what she first sees to the place it has changed for good, and the wrong ways round.
// Columns and rows of the land; a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

/** Her in the land, with what a person would do put together from keys. */
function start(col, row, more) {
  const world = open('clockwork', { ...at(col, row), ...more })
  const { h, w, run } = world
  run('', 30)
  /** Walks to a place, slowly at its end; `x` in pixels of the world. */
  const to = (x, ticks = 900) => {
    const key = x > h.x ? 'right' : 'left'
    const there = () => (key === 'right' ? h.x >= x - 2 : h.x <= x + 2)
    const came = there() || run(key, ticks, there)
    run('', 12)
    return came
  }
  const use = (word) => {
    if (word) assert.equal(w.target(h)?.label, word, where(h))
    run('use', 1)
    run('', 14)
  }
  /** Saves, and plays on from what was saved. */
  const reload = () => {
    const { kept } = JSON.parse(JSON.stringify(w.memories()))
    w.restore([...w.found], kept)
    run('', 30)
  }
  return { ...world, to, walk: (c, dx = 0) => to(at(c, 0).x + dx), use, reload }
}

test('Puzzle 1: she is the axle that is missing, and the gate goes up a notch with every beat', () => {
  const { w, h, run, thing, walk, use } = start(41, 36)
  const gate = thing('gate')
  const shut = () => w.boxesOf(gate).length
  assert.ok(shut())
  walk(41, -4)
  use('Lift')
  assert.equal(w.carried?.name, 'wheel-a')
  walk(46)
  run('', 260)
  assert.ok(gate.notches >= 2 && gate.notches < 5, 'two beats, ' + gate.notches)
  // She goes off too early: what is wound stays wound.
  walk(42)
  const before = gate.notches
  run('', 360)
  assert.equal(gate.notches, before)
  walk(46)
  run('', 600)
  assert.equal(gate.notches, 5)
  assert.ok(w.on(gate.land, 'gate') && w.kept(gate) && !shut())
  assert.ok(run('right', 200, () => colOf(h.x) > 51))
  assert.equal(w.carried?.name, 'wheel-a')
})

/** Takes a wheel off a pin and hangs it on another. */
function shift(world, from, to) {
  const { thing, w, to: go, run } = world
  if (from) {
    go(thing(from).x)
    assert.equal(w.target(world.h)?.it.name, from)
    world.use('Take')
    assert.ok(w.carried, 'took it off ' + from)
  }
  if (!to) return
  go(thing(to).x)
  assert.equal(w.target(world.h)?.it.name, to)
  world.use('Hang')
  run('', 20)
  assert.ok(thing(to).has, to)
}

test('Puzzle 2: the lift is driven down, a longer way round drives it up, and it stays so for good', () => {
  const world = start(64, 36)
  const { w, h, run, thing, walk, use, land, reload } = world
  const train = thing('lift-train')
  const way = () => train.wheels[1].now
  run('', 30)
  assert.equal(way(), -1)
  assert.ok(!w.on(land, 'lift'))
  // One wheel too many makes a ring, and everything stands.
  const a = thing('wheel-a')
  w.gear.tools.carry.lift(a)
  shift(world, null, 'bow-1')
  run('', 20)
  assert.ok(train.stuck && way() === 0)
  // Off with the two on the line, on to the bow.
  shift(world, 'pin-b', 'bow-2')
  assert.equal(way(), 0)
  // Saved in the middle: every wheel hangs where she hung it.
  reload()
  assert.equal(thing('bow-1').has?.name, 'wheel-a')
  assert.equal(thing('bow-2').has?.name, 'wheel-b')
  assert.equal(thing('pin-c').has?.name, 'wheel-c')
  assert.ok(!thing('pin-b').has)
  shift(world, 'pin-c', 'bow-3')
  run('', 10)
  assert.equal(way(), 1)
  run('', 480)
  assert.ok(w.on(land, 'lift') && w.kept(train))
  // It is up already. She calls it, steps on, and it takes her.
  walk(66)
  run('left', 120, () => h.x < at(62, 0).x + 4)
  run('left+jump', 90)
  run('left', 20)
  assert.ok(h.ground && colOf(h.x) < 58, where(h))
  walk(52)
  use('Pull')
  const lift = thing('lift')
  assert.ok(run('', 400, () => lift.along === 0))
  walk(55)
  assert.ok(h.ground === lift, where(h))
  assert.ok(run('', 900, () => lift.along === lift.length))
  assert.equal(rowOf(h.y), 31)
  run('right', 60)
  assert.equal(rowOf(h.y), 31, where(h))
  // Whatever becomes of the wheels, the lift goes.
  reload()
  assert.ok(w.on(land, 'lift'))
  thing('bow-1').kind.use(thing('bow-1'), w)
  run('', 300)
  assert.equal(lift.along, lift.length)
})
