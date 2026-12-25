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
  assert.ok(run('right', 1200, () => maker.play > 0), where(h))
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
  assert.ok(run('', 2600, () => men.phase === 'sleeps'), men.phase)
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
