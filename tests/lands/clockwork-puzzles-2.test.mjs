import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/clockwork/index.js'

// Puzzles 7 to 12. Columns and rows of the land, as in its plan; a row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const start = (col, row, more) => open('clockwork', { ...at(col, row), ...more })

/** As if she had closed everything and come back. */
function reload({ w, run }) {
  const { kept } = JSON.parse(JSON.stringify(w.memories()))
  w.restore([...w.found], kept)
  run('', 10)
}

/** Puts the clock a little before an hour, and lets it strike by itself. */
function strikes({ w, run }, hour) {
  const before = (hour - 0.02 + 24) % 24
  for (let n = 0; n < 40 && Math.abs(w.sky.clock() - before) > 0.005; n++) {
    w.sky.setHour(before)
    run('', 5)
  }
  assert.ok(
    run('', 600, () => w.sky.struck !== null),
    'it strikes',
  )
  assert.equal(w.sky.struck, hour)
}

test('Four: whoever takes the free place is carried past the dial and let in', () => {
  const world = start(107, 38)
  const { w, h, run, thing, land } = world
  strikes(world, 16)
  const disc = thing('parade')
  run('', 180)
  assert.equal(disc.phase, 'waits')
  assert.equal(disc.full, false)
  run('right', 1)
  assert.ok(run('right', 200, () => Math.abs(h.x - disc.x) < 5))
  run('', 10)
  assert.ok(h.ground === disc, 'she stands on it')
  assert.ok(run('', 600, () => disc.phase === 'goes'))
  assert.ok(
    run('', 1600, () => disc.phase === 'sinks'),
    disc.phase + ' ' + where(h),
  )
  assert.equal(where(h).split(',')[1], '38')
  assert.ok(colOf(h.x) > 137, where(h))
  run('', 400)
  assert.ok(w.on(land, 'four'))
  assert.ok(w.kept(thing('green-door')))
  // And out again by the door.
  run('left', 600, () => colOf(h.x) < 134)
  assert.equal(where(h), '133,38')
})

test('Thirteen: after the twelfth stroke she adds one, and too early or too late is only a ring', () => {
  const world = start(149, 18)
  const { w, h, run, thing, land } = world
  const bell = thing('bell')
  run('', 20)
  // Just so: somebody answers with a paper, which falls beside her.
  run('use', 1)
  assert.ok(bell.swing > 0)
  assert.ok(run('', 700, () => w.on(land, 'rung')))
  assert.ok(!w.kept(bell))
  strikes(world, 0)
  assert.ok(run('', 700, () => bell.lit === 5))
  run('use', 2)
  assert.ok(!w.kept(bell))
  assert.ok(run('', 1600, () => bell.lit === 12))
  assert.ok(bell.late > 3)
  // Too late.
  run('', 520)
  run('use', 2)
  assert.ok(!w.kept(bell))
  strikes(world, 12)
  assert.ok(run('', 1600, () => bell.lit === 12))
  run('', 60)
  // This time with her head.
  run('jump', 60)
  assert.ok(w.kept(bell))
  assert.ok(w.stopped > 0)
  run('', 200)
  assert.ok(w.on(land, 'thirteen') && w.on(land, 'evening'))
  assert.ok(h.ground)
  // Down the rope, along the little lights and into the shop: there is time enough to see it all.
  const maker = thing('maker')
  assert.ok(run('left', 200, () => Math.abs(h.x - at(146, 0).x) < 3))
  run('down', 700, () => rowOf(h.y) === 32 && !!h.ground)
  assert.equal(rowOf(h.y), 32)
  assert.ok(
    run('right', 1200, () => maker.play > 0),
    where(h),
  )
  assert.ok(w.on(land, 'evening'))
  run('', 22 * 120)
  assert.ok(maker.seen && !maker.play)
  assert.ok(w.on(land, 'evening'))
  run('', 75 * 120)
  assert.ok(!w.on(land, 'evening') && w.on(land, 'thirteen'))
})

// Which two of its ways the round room leaves open: a square just inside its rim.
const doors = { up: [180, 43], right: [186, 49], down: [180, 56], left: [173, 49] }
const openAt = ({ w }) =>
  Object.entries(doors)
    .filter(([, [col, row]]) => !w.plane.filled(at(col).x, at(0, row).y + 2, at(0, row).y + 13))
    .map(([name]) => name)
    .join(' ')

test('Hours: the round room is open where its plates say, and at eight the shop leads to the Fourth Room', () => {
  const world = start(187, 36)
  const { w, h, run, thing } = world
  const drum = thing('cuckoo')
  const ways = ['up right', 'right down', 'down left', 'up left']
  strikes(world, 7)
  run('', 900)
  assert.equal(openAt(world), ways[3])
  // Too early: over the closed trap she only stands.
  assert.ok(run('left', 200, () => colOf(h.x) === 180))
  run('', 60)
  assert.equal(rowOf(h.y), 36)
  // She waits for the hour on it and is let down with the room.
  strikes(world, 8)
  assert.ok(run('', 700, () => rowOf(h.y) > 45))
  run('', 200)
  assert.equal(openAt(world), ways[0])
  assert.ok(climbOut(world), where(h))
  assert.equal(rowOf(h.y), 52)
  assert.ok(drum.quarter === 0)
  for (const hour of [9, 10, 11]) {
    strikes(world, hour)
    run('', 300)
    assert.equal(openAt(world), ways[hour % 4])
  }
})

/** Out of the round room to the right, over whatever stands in the way there. */
function climbOut({ h, run }) {
  for (let n = 0; n < 12 && colOf(h.x) < 187; n++) {
    run('right', 40)
    run('right+jump', 50)
    run('right', 40, () => !!h.ground)
  }
  run('', 60)
  return colOf(h.x) >= 187
}

test('Hours: who sits inside from three to four is carried round and walks out at four', () => {
  const world = start(170, 52)
  const { h, run, thing } = world
  strikes(world, 15)
  run('', 300)
  run('right', 300, () => colOf(h.x) >= 176)
  const drum = thing('cuckoo')
  assert.ok(Math.abs(h.x - drum.cx) < 100, where(h))
  strikes(world, 16)
  assert.ok(thing('bird').silent && thing('bird').out > 0)
  run('', 400)
  assert.ok(drum.quarter === 0 && !h.ride)
  assert.ok(climbOut(world), where(h))
})

const armed = { gear: ['handheld'], found: ['tape:nightwatch'] }
/** She lets the tape play once: a short press. */
function plays({ run }) {
  run('use', 4)
  run('', 6)
}

test('Night Watch: eight men stand where she stops the first, and the blind goes up', () => {
  const world = start(174, 36, armed)
  const { w, h, run, thing, land } = world
  const men = thing('watch')
  run('', 60)
  // Something is here: they hum the beginning in their sleep when she knocks.
  assert.equal(men.phase, 'sleeps')
  plays(world)
  assert.ok(run('', 200, () => men.phase === 'marches'))
  assert.ok(w.on(land, 'watch'))
  assert.ok(run('right', 400, () => h.x >= at(184, 0).x - 4))
  for (let n = 0; n < 4 && !w.on(land, 'blind'); n++) {
    plays(world)
    run('', 320, () => w.on(land, 'blind'))
  }
  assert.ok(w.on(land, 'blind'), men.phase + ' ' + men.lead)
  assert.ok(run('', 400, () => thing('shop-window').open === 1))
  // They go home by themselves, and sleep at the window as soon as nobody looks.
  assert.ok(
    run('', 2600, () => men.phase === 'sleeps'),
    men.phase,
  )
  assert.ok(!w.on(land, 'watch'))
  run('left', 900, () => colOf(h.x) < 150)
  run('right+jump', 60)
  assert.ok(men.stands || colOf(h.x) > 160, where(h))
})

test('Night Watch: left to themselves they halt anywhere, turn about at the wall and go home', () => {
  const world = start(181, 30, armed)
  const { w, h, run, thing, land } = world
  const men = thing('watch')
  plays(world)
  // The tune ends too early: they stand as they are, some of them still on the shelf.
  assert.ok(run('', 700, () => men.phase === 'halts'))
  run('', 9 * 120)
  assert.equal(men.phase, 'halts')
  assert.ok(run('', 1500, () => men.phase === 'sleeps'))
  assert.equal(men.lead, men.rest)
  // Again, and again as long as they march: nobody stops them, so they turn and come back.
  let turned = false
  for (let n = 0; n < 9; n++) {
    plays(world)
    run('', 330)
    turned ||= men.way < 0
  }
  assert.ok(turned)
  assert.ok(!w.on(land, 'blind'))
  // She stands in the wrong place: they are polite, and nothing turns.
  assert.ok(run('right', 500, () => h.x >= at(190, 0).x))
  for (let n = 0; n < 4; n++) {
    plays(world)
    run('', 300)
  }
  assert.ok(!w.on(land, 'blind'))
  assert.ok(!thing('watch-train').stuck)
})

/** A wheel of ice as the tray in the Frost Gallery gives it, on her head. */
function withIce(world) {
  const { w, h, run, thing, land } = world
  w.set(land, 'cold', true)
  run('', 900, () => thing('tray').hard === 1)
  run('use', 2)
  run('', 20)
  assert.ok(w.carried?.what === 'cog' && w.carried.tone === 'ice', where(h))
  return w.carried
}

test('Last Wheel: a wheel of ice swims under the boards, and three stand still', () => {
  const world = start(22, 56)
  const { w, h, run, thing, land } = world
  const wheel = thing('last-wheel')
  const ice = withIce(world)
  intoWater(world)
  assert.ok(
    run('', 90, () => ice.wet),
    where(ice),
  )
  assert.ok(
    run('', 20 * 120, () => wheel.third),
    where(ice),
  )
  assert.ok(run('', 6 * 120, () => w.on(land, 'beat')))
  assert.ok(w.kept(wheel))
  // Now there is a way through its spokes, and nothing behind it pushes her back.
  Object.assign(h, { x: at(83, 0).x, y: at(0, 94).y })
  assert.ok(
    run('right', 900, () => colOf(h.x) > 104),
    where(h),
  )
  // Loaded again, it still stands.
  reload(world)
  Object.assign(h, { x: at(83, 0).x, y: at(0, 94).y })
  run('', 5)
  assert.ok(w.on(land, 'beat') && thing('last-wheel').third && thing('last-wheel').turned === 8)
  assert.ok(run('right', 900, () => colOf(h.x) > 104))
})

/** From the shaft of the weights she steps off the edge, and lets go in the water. */
function intoWater({ h, run }) {
  Object.assign(h, { x: at(37, 0).x, y: at(0, 94).y, vx: 0, vy: 0 })
  run('', 10)
  run('right', 12)
  run('', 40)
  run('use', 2)
}

test('Last Wheel: it pushes her back, and gives back whatever else swims or sinks', () => {
  const world = start(83, 94)
  const { w, h, run, thing, land } = world
  const wheel = thing('last-wheel')
  run('right', 300)
  assert.ok(colOf(h.x) < 86, where(h))
  // A good wheel of brass: too heavy for the only place where it would fit.
  const brass = thing('wheel-k')
  const crate = land.things.find((one) => one.what === 'crate' && one.weight !== undefined)
  for (const one of [brass, crate].filter(Boolean)) {
    Object.assign(h, { x: at(39, 0).x, y: at(0, 96).y })
    run('', 5)
    w.begin(one)
    Object.assign(one, { x: at(60, 0).x, y: at(0, 96).y, vx: 0, vy: 0 })
    assert.ok(
      run('', 20 * 120, () => one.y < at(0, 94).y + 2 && one.x > at(50, 0).x),
      one.what + where(one),
    )
    run('', 240)
    assert.ok(!one.wet, one.what + ' ' + where(one))
  }
  assert.ok(!wheel.third && !w.on(land, 'beat'))
})

test('Last Wheel: the wheel of ice lasts from the tray to the water, and on it to its place', () => {
  const world = start(22, 56)
  const { h, run, thing } = world
  const ice = withIce(world)
  assert.ok(
    run('right', 400, () => colOf(h.x) >= 31),
    where(h),
  )
  for (const row of [59, 62, 73]) {
    run('', 30)
    run('down', 20)
    run('', 300, () => !!h.ground && rowOf(h.y) >= row)
  }
  assert.ok(
    run('left', 900, () => colOf(h.x) <= 27),
    where(h),
  )
  run('', 600, () => !!h.ground && rowOf(h.y) > 90)
  for (let n = 0; n < 4 && colOf(h.x) < 36; n++) {
    run('right', 400, () => colOf(h.x) >= 28 && colOf(h.x) < 30)
    run('right+jump', 60)
    run('right', 60, () => colOf(h.x) >= 36)
  }
  intoWater(world)
  assert.ok(ice.life > 24, ice.life + ' left')
  assert.ok(run('', 20 * 120, () => thing('last-wheel').third))
})

/** She takes something up as she would, wherever it lies just now. */
function takes({ w, h, run }, it) {
  Object.assign(h, { x: it.x, y: it.y })
  run('', 5)
  run('use', 2)
  run('', 10)
  assert.ok(w.carried === it, it.name + ' is on her head, not ' + w.carried?.name)
}
const waysOf = (thing) => Math.sign(thing('barrel').speed)

test('Backwards: she is the axle, forward standing and backward sitting, and cannot write it down', () => {
  const world = start(163, 76, { gear: ['handheld'] })
  const { w, h, run, thing } = world
  const barrel = thing('barrel')
  takes(world, thing('wheel-n'))
  assert.ok(run('right', 200, () => h.x >= at(168, 0).x))
  run('', 200)
  assert.equal(waysOf(thing), 1)
  assert.equal(barrel.out, 1)
  run('down', 200)
  assert.equal(waysOf(thing), -1)
  // The console is for empty hands: E lays the wheel down, and there it ends.
  run('down+use', 2)
  run('down', 200)
  assert.equal(waysOf(thing), 0)
  assert.equal(barrel.out, 0)
  assert.ok(![...w.found].some((name) => name.startsWith('recorded:')))
})

/** Jack out of his cupboard, on her head at the way in to the barrel. */
function withJack(more) {
  const world = start(163, 76, { gear: ['handheld'], found: ['on:clockwork/jack', 'item:key'], ...more })
  const { w, h, run, thing } = world
  const jack = thing('jack')
  run('', 10)
  Object.assign(jack, { x: at(163, 0).x, y: at(0, 76).y, caged: false })
  run('', 60)
  return { ...world, jack, w, h }
}

/** On her head to the place of the axle, laid down there by a tap. */
function brings(world, it, col) {
  const { h, run } = world
  takes(world, it)
  const way = h.x < at(col, 0).x ? 'right' : 'left'
  run(way, 300, () => (way === 'right' ? h.x >= at(col, 0).x : h.x <= at(col, 0).x))
  run('', 20)
}

test('Backwards: with Jack on the floor it goes forward, and carries her up to the loft', () => {
  const world = withJack()
  const { w, h, run, thing, jack } = world
  brings(world, jack, 168)
  run('down+use', 2)
  run('', 90)
  assert.ok(Math.abs(jack.x - at(168, 0).x) < 8 && jack.y === at(0, 76).y, where(jack))
  brings(world, thing('wheel-n'), 168)
  run('use', 2)
  assert.ok(jack.has === thing('wheel-n'), 'the wheel is on his hat')
  run('', 200)
  assert.equal(waysOf(thing), 1)
  // She waits under the column on the right and hops on.
  const pins = thing('barrel').pins.filter((one) => one.note.tooth === 16)
  assert.ok(run('right', 400, () => h.x >= pins[0].x))
  assert.ok(run('', 13 * 120, () => pins.some((one) => one.a < 2.75 && one.a > 2.6)))
  run('jump', 90)
  assert.ok(
    run('', 8 * 120, () => h.y <= thing('barrel').top + 1),
    where(h),
  )
  run('', 60)
  assert.equal(h.y, thing('barrel').top)
  run('right', 60)
  run('', 40)
  assert.equal(where(h).split(',')[1], '65')
  assert.ok(w.found.size)
})

test('Backwards: Jack in the hole, the tune written down and played to the box in the shop', () => {
  const world = withJack()
  const { w, h, run, thing, jack, land } = world
  const lid = thing('lid')
  // The crate comes out of the floor.
  Object.assign(h, { x: at(167, 0).x, y: at(0, 76).y })
  run('right', 1)
  run('', 5)
  run('use', 2)
  run('', 10)
  assert.ok(w.carried === lid)
  run('left', 60)
  run('use', 2)
  run('', 60)
  assert.ok(colOf(lid.x) < 165, where(lid))
  brings(world, jack, 166)
  run('use', 2)
  run('', 90)
  if (Math.abs(jack.x - at(168, 0).x) > 4) {
    // It fell beside it: she stands in the hole and lays him down there. At a run she would be over it.
    brings(world, jack, 167.7)
    run('', 40)
    run('down+use', 2)
    run('', 60)
  }
  assert.equal(where(jack), '168,77')
  run('left+jump', 40)
  run('', 30)
  const wheel = thing('wheel-n')
  brings(world, wheel, 168)
  run('use', 2)
  assert.ok(jack.has === wheel, 'on his hat, ' + where(h))
  run('', 240)
  assert.equal(waysOf(thing), -1)
  run('right+jump', 60)
  assert.ok(
    run('right', 300, () => h.x > at(178, 0).x),
    where(h),
  )
  run('down', 180)
  run('down+use', 200)
  assert.ok(w.found.has('recorded:tune:clockwork/tune-back'), [...w.found].join(' '))
  assert.ok(!w.on(land, 'played'))
  // Up in the shop.
  Object.assign(h, { x: at(189, 0).x, y: at(0, 30).y })
  run('', 60)
  // Touched, it hums how it begins, and then it waits for an answer.
  run('use', 2)
  run('', 60)
  assert.ok(!thing('ear').goal)
  plays(world)
  assert.ok(run('', 900, () => thing('musical-box').open === 1))
  reload(world)
  assert.equal(thing('musical-box').open, 1)
  // The key makes both of them dance.
  Object.assign(h, { x: thing('dance-key').x, y: at(0, 30).y })
  run('', 20)
  run('use', 2)
  assert.ok(run('', 200, () => w.on(land, 'dance')))
  assert.ok(run('', 15 * 120, () => w.on(land, 'ballroom')))
  reload(world)
  assert.ok(w.on(land, 'ballroom') && w.kept(thing('dancers')))
})

test('Backwards: left in the middle and loaded again, everything is at home and can be begun anew', () => {
  const world = withJack()
  const { w, h, run, thing, jack } = world
  const [lid, wheel] = [thing('lid'), thing('wheel-n')]
  Object.assign(h, { x: at(167, 0).x, y: at(0, 76).y })
  run('right', 1)
  run('', 5)
  run('use', 2)
  run('left+jump', 60)
  run('use', 2)
  // The wheel falls into the hole, and can be taken out again.
  Object.assign(wheel, { x: at(168, 0).x, y: at(0, 76).y - 2 })
  run('', 60)
  assert.equal(where(wheel), '168,77')
  takes(world, wheel)
  run('left+jump', 50)
  run('down+use', 2)
  reload(world)
  run('', 60)
  Object.assign(h, { x: at(100, 0).x, y: at(0, 76).y })
  run('', 5 * 120)
  Object.assign(h, { x: at(172, 0).x, y: at(0, 76).y })
  run('', 60)
  assert.equal(where(lid), '168,77')
  assert.equal(where(wheel), '161,76')
  assert.ok(!thing('barrel').out && !w.carried)
  // Jack is beside his mattress again.
  Object.assign(h, { x: at(56, 0).x, y: at(0, 72).y })
  run('', 60)
  assert.equal(where(jack), '55,72')
})

test('Backwards: the tune as everybody knows it makes the ear shake its head', () => {
  const found = ['recorded:tune:clockwork/tune']
  const world = start(189, 30, { gear: ['handheld'], found })
  const { run, thing, land, w } = world
  run('use', 2)
  run('', 30)
  plays(world)
  assert.ok(run('', 60, () => thing('ear').no > 0))
  run('', 600)
  assert.ok(!w.on(land, 'played') && !thing('musical-box').open)
})
