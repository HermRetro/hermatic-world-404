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
  // From this side nothing but a wheel moves it.
  walk(49)
  assert.notEqual(w.target(h)?.it, gate)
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

test('Whoever comes round by the dial and drops in behind the gate winds it up from there', () => {
  // The worst of it: the parlour is shut above and its train has lost its wheel, so that its cord does nothing.
  const { w, h, run, thing, land, walk, use, reload } = start(65, 31)
  const k = thing('pin-k')
  run('', 10)
  if (k.has) k.has = null
  run('down', 2)
  run('', 80)
  assert.equal(rowOf(h.y), 36, where(h))
  walk(62)
  run('left+jump', 60)
  walk(52)
  const gate = thing('gate')
  use('Wind')
  run('', 60)
  assert.ok(gate.notches > 0 && gate.notches < 5 && w.boxesOf(gate).length)
  run('', 180)
  assert.ok(w.on(land, 'gate') && w.kept(gate))
  assert.notEqual(w.target(h)?.label, 'Wind')
  assert.ok(run('left', 200, () => colOf(h.x) < 47))
  reload()
  assert.ok(!w.boxesOf(gate).length)
})

test('Whoever falls into the hole with a wheel on her head gets out again with it', () => {
  const { w, h, run, thing, walk } = start(57, 36)
  w.gear.tools.carry.lift(thing('wheel-a'))
  walk(59, -4)
  run('', 120)
  assert.ok(rowOf(h.y) === 43 && w.carried, where(h))
  run('left+jump', 60)
  run('', 60)
  assert.equal(where(h), '58,40')
  run('right+jump', 60)
  run('', 60)
  assert.equal(where(h), '61,38')
  run('right+jump', 70)
  run('', 30)
  assert.ok(rowOf(h.y) === 36 && colOf(h.x) > 61 && w.carried, where(h))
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
  // Beside the crank of the gate, which has not been wound here.
  walk(52, 8)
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
  use('Take')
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

/** Fire from Mott, and as fast as she can to the bear. */
function runWithFire({ w, h, run, walk, use }) {
  walk(72)
  use('Take fire')
  run('left', 600, () => h.x < at(31, 0).x - 4)
  run('left+jump', 60)
  run('left', 300, () => colOf(h.x) < 17)
  run('', 30)
  return w.gear.tools.stick.lit
}

test('Puzzle 4: no flame gets past the drops, until she has let the winter in', () => {
  const world = start(72, 72)
  const { w, h, run, thing, land, walk, use, reload } = world
  run('', 200)
  // The obvious way: the drops put it out.
  assert.equal(runWithFire(world), false)
  assert.ok(!w.on(land, 'heat'))
  // Standing with a wheel she drives the shutter shut, and that it is already.
  Object.assign(h, { ...at(33, 0), y: at(0, 58).y })
  Object.assign(h, at(25, 56), { vx: 0, vy: 0, ground: null })
  run('', 30)
  w.gear.tools.carry.lift(thing('wheel-k'))
  walk(27)
  run('', 200)
  const it = thing('shutter')
  assert.equal(it.part, 0)
  assert.equal(it.way, -1)
  // Sitting she drives the other one. Too short, and it is as it was.
  run('down', 90)
  run('', 30)
  assert.ok(!w.on(land, 'cold'))
  run('down', 420)
  assert.equal(it.part, 1)
  assert.ok(w.on(land, 'cold'))
  // She gets up and goes, and may not dawdle for long: but a beat or two do no harm.
  run('', 60)
  walk(29)
  assert.ok(w.on(land, 'cold') && it.part > 0.5)
  run('down+use', 2)
  run('', 500)
  assert.equal(thing('pool').cold, 1)
  assert.equal(thing('tray').hard, 1)
  reload()
  assert.ok(w.on(land, 'cold') && thing('pool').cold === 1)
  Object.assign(h, at(74, 72), { vx: 0, vy: 0, ground: null })
  run('', 60)
  runWithFire(world)
  assert.ok(w.on(land, 'heat'))
  run('', 500)
  assert.ok(w.kept(thing('boiler')))
  // The icicles hang there anew, and stop nobody who walks.
  Object.assign(h, at(33, 74), { vx: 0, vy: 0, ground: null })
  walk(36)
  walk(41)
  assert.equal(where(h), '41,72')
  // Warm for good, whatever becomes of the shutter.
  w.set(land, 'cold', false, true)
  reload()
  run('', 700)
  assert.ok(w.on(land, 'heat') && !w.on(land, 'cold'))
  assert.equal(thing('skaters').bath, 1)
})

test('Puzzle 4, the other way: the horn beside the bear likes one tune', () => {
  const { w, run, thing, land } = start(6, 74)
  w.call('tune:tide', thing('horn').x + 20, thing('horn').y - 20, null, 200)
  run('', 200)
  assert.ok(!w.on(land, 'heat'))
  w.call('tune:ember', thing('horn').x + 20, thing('horn').y - 20, null, 200)
  run('', 900)
  assert.ok(w.on(land, 'heat') && w.kept(thing('boiler')))
})

test('A wheel of ice: as many as she likes, for ever in the cold and three quarters of a minute elsewhere', () => {
  const { w, h, run, thing, land, walk, use } = start(24, 56)
  w.set(land, 'cold', true, true)
  thing('shutter').kind.start(thing('shutter'), w)
  run('', 500)
  walk(21, 8)
  use('Lift')
  const ice = w.carried
  assert.equal(ice.what, 'cog')
  // It does what one of brass does.
  walk(27)
  run('', 30)
  assert.equal(thing('cold-train').wheels[1].now, 1)
  run('down', 200)
  assert.equal(thing('shutter').part, 1)
  walk(29)
  run('', 6000)
  assert.ok(ice.life === 45 && w.carried === ice)
  assert.equal(thing('tray').hard, 1, 'and there is another one')
  // Down to the boiler, and there it goes.
  run('right', 200)
  run('', 120)
  assert.ok(rowOf(h.y) > 58, where(h))
  run('', 120 * 40)
  assert.ok(w.carried === ice && ice.life < 6)
  run('', 120 * 6)
  assert.ok(!w.carried && ice.gone)
})

test('Puzzle 5: the treadwheel has one wheel too many, and moves the hour of the world without it', () => {
  const world = start(100, 38)
  const { w, h, run, thing, land, walk, use, reload } = world
  const it = thing('treadwheel')
  const clock = () => w.sky.clock()
  const ahead = (from) => ((clock() - from + 36) % 24) - 12
  walk(102)
  use('Step in')
  let from = clock()
  run('right', 360)
  assert.ok(thing('hour-train').stuck && ahead(from) < 0.1, 'it gives by a hair only')
  assert.ok(!w.on(land, 'hour'))
  run('jump', 1)
  run('', 90)
  assert.ok(!it.inside && h.ground)
  // The wrong wheel out: now nothing is stuck, and nothing moves but the treadwheel.
  shift(world, 'pin-u', null)
  world.to(thing('treadwheel').x)
  use('Step in')
  from = clock()
  run('right', 300)
  assert.ok(it.pace === 1 && ahead(from) < 0.1)
  use('Step out')
  shift(world, null, 'pin-u')
  shift(world, 'pin-m', null)
  world.to(thing('treadwheel').x)
  use('Step in')
  from = clock()
  run('right', 480)
  assert.ok(ahead(from) > 2, 'more than two hours in four seconds: ' + ahead(from))
  assert.ok(w.on(land, 'hour') && w.kept(it))
  // Whoever lets go finds it on a quarter.
  run('', 400)
  assert.ok(Math.abs(clock() * 4 - Math.round(clock() * 4)) < 0.2, String(clock()))
  // Past midnight and back again.
  run('right', 700)
  const late = clock()
  run('left', 1200)
  assert.ok(ahead(late) < -4 || ahead(late) > 8, late + ' to ' + clock())
  // She may leave the wheel by jumping, in the middle of an hour, with the prize on her head.
  run('left+jump', 40)
  run('', 60)
  assert.ok(!it.inside && w.carried?.name === 'wheel-m')
  const before = clock()
  reload()
  assert.ok(w.on(land, 'hour') && Math.abs(ahead(before)) < 0.2)
  // The prize lies under its pin now, and hung up again it jams the train again.
  assert.equal(where(thing('wheel-m')), '107,38')
  w.gear.tools.carry.lift(thing('wheel-m'))
  shift(world, null, 'pin-m')
  run('', 20)
  assert.ok(thing('hour-train').stuck)
  shift(world, 'pin-m', null)
  // Far enough away with it, and there hangs a hat.
  assert.ok(!thing('bowler').there)
  Object.assign(h, at(140, 32), { vx: 0, vy: 0, ground: null })
  run('', 60)
  assert.ok(thing('bowler').there)
})

test('Puzzle 3: nobody catches the drummer, but left unwound he sits down and gives up his key', () => {
  const world = start(188, 36)
  const { w, h, run, thing, land, walk, use, reload } = world
  const he = thing('drummer')
  // She stands in his way and grabs for the key, five times.
  for (let n = 0; n < 5; n++) {
    use('Take')
    run('', 40)
  }
  assert.ok(!w.on(land, 'item:key') && he.pace === 1)
  // The wheel out for a moment only: he slows, and is wound again.
  walk(194)
  use('Take')
  run('', 200)
  assert.ok(he.pace < 0.6 && !he.sat)
  use('Hang')
  run('', 200)
  assert.ok(he.pace === 1 && !he.sat)
  use('Take')
  run('', 120 * 12)
  assert.ok(he.sat === 1 && w.kept(he) && w.on(land, 'drummer'))
  // Hung back it winds nobody any more.
  use('Hang')
  run('', 300)
  assert.equal(he.sat, 1)
  reload()
  assert.equal(he.sat, 1)
  walk(188)
  use('Take')
  assert.ok(w.on(land, 'item:key'))
  run('', 60)
  // With it she can wind him: ten seconds, and a bow.
  use('Wind')
  run('', 200)
  assert.equal(w.target(h)?.label, undefined)
  run('', 120 * 11)
  assert.equal(w.target(h)?.label, 'Wind')
  reload()
  assert.ok(w.on(land, 'item:key') && he.sat === 1)
})

test('However she hangs, drops, carries off and saves the wheels, there is one of each and it can be had', () => {
  for (const seed of [1, 3]) {
    let state = seed * 7919
    const pick = (list) => list[(state = (state * 48271) % 2147483647) % list.length]
    const world = start(45, 36)
    const { w, h, run, thing, land, reload } = world
    const pins = land.things.filter((one) => one.name.startsWith('pin-') || /^(bow|low)-/.test(one.name))
    const wheels = land.things.filter((one) => one.name.startsWith('wheel-') && one.what === 'cog')
    const beside = (it) => Object.assign(h, { x: it.x, y: it.y + 8, vx: 0, vy: 0, ground: null })
    const acts = {
      pin: () => (beside(pick(pins)), run('', 30), run('use', 1), run('', 10)),
      wheel: () => (beside(pick(wheels)), run('', 8), run('use', 1), run('', 10)),
      walk: () => run(pick(['left', 'right', 'left+jump', 'right+jump']), 60),
      drop: () => (run('down+use', 2), run('', 20)),
      sit: () => run('down', 60),
      away: () => (Object.assign(h, at(212, 95), { vx: 0, vy: 0, ground: null }), run('', 260)),
      save: () => reload(),
    }
    const done = []
    for (let n = 0; n < 160; n++) {
      const act = pick(['pin', 'pin', 'pin', 'wheel', 'wheel', 'walk', 'drop', 'sit', 'away', 'save'])
      done.push(act)
      acts[act]()
      const said = seed + ': ' + done.slice(-6).join(' ')
      for (const one of wheels) {
        const on = pins.filter((it) => it.has === one)
        assert.ok(on.length < 2, one.name + ' hangs twice, ' + said)
        assert.ok(!(on.length && w.carried === one), one.name + ' hangs and is carried, ' + said)
      }
    }
    // She lets go of everything and goes, and comes back: each hangs on a pin or lies where it belongs.
    if (w.carried) acts.drop()
    acts.away()
    acts.away()
    // What the save knows on a pin hangs there as soon as she comes near.
    for (const it of pins) (beside(it), run('', 30))
    for (const one of wheels) {
      assert.ok(!one.gone && land.things.includes(one), one.name + ' is gone, ' + seed)
      const there = pins.some((it) => it.has === one) || Math.abs(one.x - one.homeX) < 40
      const placed = !!one.placed || w.awake.includes(one)
      assert.ok(there || placed, one.name + ' lies at ' + where(one) + ', ' + seed)
    }
  }
})

test('Whoever comes to stand behind the table when the parlour turns jumps out over it', () => {
  for (const col of [57, 58, 60]) {
    const { h, run, thing, w } = start(col, 56, { kept: { parlour: 0 } })
    run('', 60)
    const cord = thing('cord')
    cord.kind.use(cord, w)
    run('', 300)
    assert.equal(thing('parlour').quarter, 1)
    assert.ok(h.x < at(56, 0).x, where(h))
    run('left+jump', 30)
    run('', 40)
    run('right+jump', 60)
    run('right', 60)
    assert.ok(h.x > at(57, 0).x, `from ${col} she is held at ${where(h)}`)
  }
})

test('From the low corner left of the table she gets out of the parlour in every quarter, also with a load', () => {
  // At the right end of the corner, where the table presses her back a little when it stands on end. Then she goes
  // where the quarter lets her out: by a door, or down the shaft.
  const hop = [
    ['right+jump', 60],
    ['right', 60],
  ]
  const right = [['left', 30], ...hop, ...hop, ...hop]
  const left = [
    ['left+jump', 40],
    ['left', 60],
  ]
  const outside = (h) => colOf(h.x) < 53 || colOf(h.x) > 66 || rowOf(h.y) > 57
  for (const [quarter, way] of [right, right, left, left].entries())
    for (const load of [null, 'wheel-a', 'teapot', 'chair']) {
      const { h, w, run, thing } = start(55, 55, { x: at(55, 55).x + 7, kept: { parlour: quarter } })
      if (load) w.gear.tools.carry.lift(thing(load))
      run('', 30)
      assert.equal(where(h), '55,55')
      for (const [keys, ticks] of way) run(keys, ticks)
      const what = `quarter ${quarter} with ${load}: ${where(h)}`
      assert.ok(outside(h), what)
      assert.equal(w.carried?.name, load ?? undefined, what)
    }
})

test('Behind the cupboard, where the parlour shuts her in, its feet are the steps by which she climbs over it', () => {
  for (const col of [62, 63, 64])
    for (const load of [null, 'wheel-a', 'teapot', 'chair']) {
      const { h, w, run, thing, walk } = start(col, col === 64 ? 55 : 56, { kept: { parlour: 3 } })
      if (load) w.gear.tools.carry.lift(thing(load))
      walk(62)
      const rows = [54, 51].map(() => {
        run('jump', 24)
        run('left', 16)
        run('', 40)
        return rowOf(h.y)
      })
      const what = `from ${col} with ${load}: ${rows}, then ${where(h)}`
      assert.deepEqual(rows, [54, 51], what)
      run('left', 160)
      run('left+jump', 40)
      run('left', 60)
      assert.ok(colOf(h.x) < 53, `${what}, at last ${where(h)}`)
      assert.equal(w.carried?.name, load ?? undefined, what)
    }
})
