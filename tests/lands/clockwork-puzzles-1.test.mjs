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

/** One pull at a cord of the parlour, and the time the room takes for it. */
function pull({ thing, w, run }) {
  const cord = thing('cord-left')
  thing('parlour').rest = 0
  cord.kind.use(cord, w)
  run('', 230)
}
const cell = (it) => [colOf(it.x) - 53, rowOf(it.y) - 1 - 43].join()

test('Jack goes round in his cupboard to the right for ever, and comes out only to the left', () => {
  // What is pulled, and with which pull he is out; 0 is never.
  const strings = {
    RRRRRRRRR: 0,
    LLLL: 4,
    RL: 2,
    RRLL: 4,
    RRRLLL: 6,
    LRLRLLLL: 8,
    LLRRLLLL: 8,
    LLLRLL: 6,
  }
  for (const [string, last] of Object.entries(strings)) {
    const world = start(49, 52)
    const { thing, w, run, land } = world
    const it = thing('jack')
    const cord = thing('cord-left')
    let pulls = 0
    let out = 0
    for (const way of string) {
      cord.way = () => (way === 'R' ? 1 : -1)
      pull(world)
      run('', 60)
      pulls++
      if (!out && w.on(land, 'jack')) out = pulls
    }
    assert.equal(out, last, string)
    if (!out) assert.ok(it.caged && it.kind.prompt(it) === null, string)
  }
})

test('Puzzle 6: with one wheel more the parlour turns to the left, and gives Jack back', () => {
  const world = start(42, 52)
  const { w, h, run, thing, land, use, walk, reload } = world
  const train = thing('parlour-train')
  const room = thing('parlour')
  const shaft = () => train.wheels[1].now
  const wait = () => run('', 330)
  assert.equal(shaft(), 1)
  w.gear.tools.carry.lift(thing('wheel-a'))
  shift(world, null, 'low-1')
  // Three in a ring: the cord goes, and nothing else does.
  walk(51)
  use('Pull')
  wait()
  assert.equal(room.quarter, 1)
  shift(world, 'pin-k', null)
  walk(51)
  use('Pull')
  wait()
  assert.equal(room.quarter, 1, 'without a wheel between them it stands')
  // She loads a game with the wheel on her head: it is back on its pin, and the other where she hung it.
  reload()
  assert.equal(thing('pin-k').has?.name, 'wheel-k')
  assert.equal(thing('low-1').has?.name, 'wheel-a')
  shift(world, 'pin-k', 'low-2')
  run('', 10)
  assert.equal(shaft(), -1)
  walk(51)
  for (let n = 0; n < 4; n++) {
    assert.ok(!w.on(land, 'jack'))
    use('Pull')
    wait()
  }
  assert.equal(room.quarter, 1)
  assert.ok(w.on(land, 'jack') && w.kept(train))
  run('', 300)
  const jack = thing('jack')
  assert.equal(rowOf(jack.y), 72, where(jack))
  assert.ok(jack.up > 30, 'he has come up')
  // She goes down to him the way he went: three quarters on, the room is open to her side and down.
  for (let n = 0; n < 3; n++) {
    use('Pull')
    wait()
  }
  assert.ok(run('right', 200, () => rowOf(h.y) > 60) || rowOf(h.y) > 56, where(h))
  run('', 200)
  run('right', 60)
  run('', 200)
  assert.equal(rowOf(h.y), 72, where(h))
  // A wheel on his hat turns where it would turn on her head.
  const wheel = thing('wheel-m') ?? thing('wheel-b')
  w.gear.tools.carry.lift(wheel)
  world.to(jack.x)
  use('Place')
  assert.ok(jack.has === wheel)
  assert.equal(jack.y - (wheel.y - 16), 50)
  use('Lift')
  assert.ok(w.carried === wheel && !jack.has)
  run('down+use', 2)
  run('', 30)
  // Standing on him she presses him in, and a jump from him goes six squares up.
  Object.assign(jack, { x: at(110, 0).x, y: at(0, 76).y })
  Object.assign(h, { x: jack.x, y: jack.y - 20, vx: 0, vy: 0, ground: null })
  run('', 60)
  h.y = jack.y - 60
  run('', 60)
  assert.ok(h.ground === jack && jack.up < 24)
  const from = h.y
  run('jump', 1)
  let top = h.y
  run('jump', 120, () => ((top = Math.min(top, h.y)), false))
  assert.ok(from - top > 88 && from - top < 104, 'she rose ' + (from - top))
  // From now on his home is down here.
  reload()
  assert.equal(where(thing('jack')), '55,72')
})
