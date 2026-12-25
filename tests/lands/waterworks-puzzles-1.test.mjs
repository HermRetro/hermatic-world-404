import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'
import { work } from '../../src/lands/waterworks/parts/house.js'

// The first seven puzzles, played with keys. Columns and rows of the land, as in its plan; a row is that of a
// floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const gauges = ({ land }) => ['b', 'n', 'w', 't'].map((one) => land.kept[one]).join('')

/** A game in which somebody has left the water like that; she stands at a square. */
function begin(square, { kept = {}, gear = [], found = [] } = {}) {
  const world = open('waterworks', { ...at(...square), gear, found, kept })
  world.run('', 20)
  return { ...world, stand }
  function stand(col, row) {
    Object.assign(world.h, { ...at(col, row), vx: 0, vy: 0, ground: null, hold: null, sit: 0 })
    world.h.lastFloor = world.h.y
    world.run('', 20)
  }
}
/** Until the water is still again. */
const calm = ({ run, land }) => assert.ok(run('', 1600, () => land.things.find((it) => it.name === 'house').busy === null)) // prettier-ignore

test('Each control moves its mark: chain, wheel, crank, tap, and a jump on the foot plate', () => {
  for (const [name, square, kept, after] of [
    ['plug', [71, 12], { b: 1, n: 1 }, '0213'],
    ['sluice', [102, 16], {}, '0123'],
    ['screw', [51, 36], { t: 2, w: 2 }, '0123'],
    ['tap', [56, 72], {}, '0222'],
  ]) {
    const world = begin(square, { kept })
    world.run('use', 2)
    world.run('', 30)
    assert.notEqual(gauges(world), after, name + ' takes its time')
    calm(world)
    assert.equal(gauges(world), after, name)
  }
  const world = begin([165, 56])
  world.stand(172, 56)
  world.run('jump', 40)
  world.run('', 60)
  calm(world)
  assert.equal(gauges(world), '1203')
  assert.ok(world.w.on(world.land, 'pumped'))
  assert.equal(where(world.h), '172,56')
})

test('A control with nothing to give knocks and springs back, and the mark to blame shakes', () => {
  const world = begin([71, 12])
  world.run('use', 2)
  const { shy } = world.thing('house')
  assert.deepEqual([shy.vessel, shy.control], ['b', 'plug'])
  world.run('', 400)
  assert.equal(gauges(world), '0213')
  assert.equal(world.thing('pool-plug').turned, 0)
})

test('While water runs all other controls are held fast, and pressing twice moves one mark', () => {
  const world = begin([102, 16])
  world.run('use', 2)
  world.run('', 60)
  world.run('use', 2)
  world.run('', 60)
  world.run('use', 2)
  calm(world)
  assert.equal(gauges(world), '0123')
})

test('Walking over the foot plate or stepping down onto it moves nothing', () => {
  const world = begin([166, 54])
  world.run('right', 200)
  world.run('', 200)
  assert.ok(colOf(world.h.x) > 176, where(world.h))
  assert.equal(gauges(world), '0213')
})

test('Saved and loaded while the water runs, the mark is where it was going', () => {
  const world = begin([102, 16])
  world.run('use', 2)
  world.run('', 200)
  const kept = { ...world.land.kept }
  const again = begin([102, 16], { kept })
  assert.equal(gauges(again), '0123')
  assert.equal(again.thing('nave').level, again.land.top + 53 * 16 + 3)
  world.run('', 10)
})

// --- The lift ---
const lifted = (square, more = {}) =>
  begin(square, { ...more, found: ['on:waterworks/lift', ...(more.found ?? [])] })
const row = (world) => (world.thing('lift').y - def.at[1]) / 16
/** Until the car has stopped. */
const stops = (world) => {
  world.run('', 10)
  assert.ok(world.run('', 2400, () => world.thing('lift').pace === 0 && Number.isInteger(row(world))), 'at ' + row(world)) // prettier-ignore
}

test('The lift hangs between two floors until its jar is full, and nobody falls into its shaft', () => {
  const world = begin([85, 16])
  assert.ok(row(world) > 20 && row(world) < 21)
  world.run('right', 100)
  world.run('', 30)
  assert.equal(rowOf(world.h.y), 16, 'the boards hold')
  world.stand(93, 16)
  world.run('use', 2)
  world.run('', 300)
  assert.ok(row(world) > 20 && row(world) < 21)
})

test('The lift goes down stop by stop with her, and up again', () => {
  const world = lifted([90, 16], { kept: { n: 0, b: 2 } })
  assert.equal(row(world), 16)
  world.stand(90, 16)
  world.run('right', 12)
  const seen = [16]
  for (let n = 0; n < 4; n++) {
    world.stand(91, seen.at(-1))
    world.run('use', 2)
    stops(world)
    seen.push(row(world))
    assert.equal(rowOf(world.h.y), row(world), 'she is in it')
  }
  assert.deepEqual(seen, [16, 36, 52, 60, 74])
  world.stand(88, 74)
  world.run('use', 2)
  stops(world)
  assert.equal(row(world), 60)
})

test('The shaft is covered whenever the car is not there', () => {
  const world = lifted([90, 16])
  world.stand(91, 16)
  world.run('use', 2)
  stops(world)
  assert.equal(row(world), 36)
  world.stand(85, 16)
  world.run('right', 100)
  world.run('', 30)
  assert.equal(rowOf(world.h.y), 16)
  world.stand(93, 16)
  world.run('use', 2)
  stops(world)
  assert.equal(row(world), 16)
})

test('Pressed twice it stops at the Half Floor, once his mother has written', () => {
  for (const [found, want] of [
    [[], 52],
    [['sent:toma'], 22],
  ]) {
    // prettier-ignore
    const world = lifted([90, 16], { found, kept: { n: 0, b: 2 } })
    world.stand(91, 16)
    world.run('use', 2)
    world.run('', 20)
    world.run('use', 2)
    stops(world)
    assert.equal(row(world), want)
  }
})

test('Water that comes back into the Nave sends the car up out of the Crypt with her in it', () => {
  const world = lifted([90, 16], { kept: { n: 0, b: 2 } })
  const car = world.thing('lift')
  Object.assign(car, { goal: 74, y: at(0, 74).y })
  world.stand(90, 74)
  work(world.w, world.land, 'plug')
  calm(world)
  stops(world)
  assert.equal(row(world), 60)
  assert.ok(
    world.run('', 900, () => world.thing('lift-flaps').solid),
    'and the flaps close under it',
  )
  assert.ok(rowOf(world.h.y) <= 60)
})

// --- 1. The Toad's Bath ---
test('Puzzle 1: the tap brings the water of the other tub, and the toad throws her to the shelf', () => {
  const world = begin([26, 16])
  // Too early: it only sulks.
  world.stand(31, 13)
  world.run('', 120)
  assert.ok(world.h.y > at(0, 11).y, 'nobody is thrown out of a dry tub')
  world.stand(26, 16)
  world.run('use', 2)
  world.run('', 360)
  world.stand(30, 13)
  assert.ok(
    world.run('', 400, () => rowOf(world.h.y) <= 8 && world.h.ground),
    where(world.h),
  )
  world.run('left', 20)
  world.run('', 60)
  world.stand(29, 8)
  world.run('use', 2)
  assert.ok(world.w.found.has('page:kit-1'))
  // For good: the toad has kept the duck and the full tub.
  assert.ok(world.w.kept(world.thing('tubs')))
})

test('Puzzle 1 by keys alone, from the way in to the shelf', () => {
  const world = begin([14, 16])
  const { h, run } = world
  assert.ok(run('right', 600, () => h.x > at(26, 0).x - 2))
  run('', 30)
  run('use', 2)
  run('', 360)
  run('right', 22)
  run('right+jump', 32)
  assert.ok(
    run('', 500, () => rowOf(h.y) <= 8 && h.ground),
    where(h),
  )
})

// --- 2. The Full Cup ---
test('Puzzle 2: she counts as water, but only as long as she sits in it', () => {
  const world = begin([75, 36])
  const cup = world.thing('cupboard')
  world.run('down', 200)
  assert.equal(cup.open, 1, 'it opens while she sits')
  world.run('right', 24)
  world.run('', 60)
  assert.equal(cup.open, 0, 'and is shut before she is there')
  assert.ok(!world.w.on(world.land, 'cup'))
})

test('Puzzle 2: the soap stays in the bath, and the cupboard stays open for good', () => {
  const world = begin([76, 33])
  world.stand(75, 33)
  world.run('use', 2)
  world.run('', 90)
  assert.equal(world.w.carried?.name, 'soap')
  world.stand(75, 36)
  world.run('', 10)
  // Dropped beside it first: nothing happens, and it can be lifted again.
  world.run('use', 2)
  world.run('', 240)
  assert.equal(world.thing('cupboard').open, 1)
  world.stand(79, 36)
  world.run('use', 2)
  assert.ok(world.w.on(world.land, 'cup'))
  world.run('', 400)
  world.stand(78, 36)
  world.run('use', 2)
  assert.ok(world.w.found.has('page:nell-2'), 'what is in it is hers')
  const again = begin([75, 36], { found: [...world.w.found] })
  assert.equal(again.thing('cupboard').open, 1)
  assert.ok(again.thing('grate-chain').end > again.thing('grate-chain').y - 20, 'the chain hangs down')
})

// --- 3. The Blocked Chute ---
test('Puzzle 3: pulling only stretches it, and the pool that runs over takes everything along', () => {
  const world = begin([7, 36])
  world.run('use', 2)
  world.run('', 20)
  assert.ok(Math.abs(world.thing('laundry').pull) > 1)
  world.run('', 200)
  assert.ok(!world.w.on(world.land, 'chute'))
  // Sluice, Pump, Pump, as from the beginning.
  for (const control of ['sluice', 'pump']) {
    work(world.w, world.land, control)
    calm(world)
    world.run('', 60)
  }
  assert.ok(!world.w.on(world.land, 'chute'), 'one mark is not enough')
  work(world.w, world.land, 'pump')
  calm(world)
  assert.ok(world.run('', 900, () => world.w.on(world.land, 'chute')))
  world.run('', 100)
  world.stand(6, 36)
  world.run('use', 2)
  assert.ok(
    world.run('', 2000, () => colOf(world.h.x) === 20 && !world.h.ride),
    where(world.h),
  )
})

// --- 4. Lunch Goes Round ---
const evenings = (world, controls) => {
  for (const control of controls) {
    assert.equal(work(world.w, world.land, control), 'turns', control)
    calm(world)
    world.run('', 260)
  }
}
test('Puzzle 4: the otter dives away from whoever comes near, and always comes up again', () => {
  const world = begin([100, 45])
  const otter = world.thing('otter')
  world.run('', 200)
  for (let n = 0; n < 6; n++) {
    Object.assign(world.h, { x: otter.x + 20, y: otter.y, vy: 0 })
    world.run('', 10)
    assert.ok(otter.deep > 0, 'it dives')
    assert.ok(world.run('', 1200, () => otter.deep <= 0))
    assert.ok(Math.abs(world.h.x - otter.x) > 64, 'and is somewhere else')
  }
})

test('Puzzle 4: Sluice, Pump, Pump leave it on the dry floor of the Well, where one can sit down with it', () => {
  const world = begin([172, 74])
  evenings(world, ['sluice', 'pump', 'pump'])
  assert.equal(gauges(world), '2103')
  const otter = world.thing('otter')
  assert.equal(colOf(otter.x), 180)
  world.stand(176, 74)
  world.run('', 500)
  assert.equal(otter.offered, 0, 'standing about does nothing')
  world.run('down', 200)
  world.run('', 100)
  world.run('down', 420)
  assert.ok(otter.offered > 0)
  assert.ok(!world.w.gear.has('cable'))
  // Water comes back before she has taken it: it keeps its lunch, and nothing is lost.
  evenings(world, ['plug', 'sluice'])
  assert.equal(otter.offered, 0)
  evenings(world, ['pump'])
  world.stand(176, 74)
  world.run('down', 480)
  assert.ok(otter.offered > 0)
  world.run('right', 24)
  world.stand(colOf(world.thing('gear:cable').x), 74)
  world.run('use', 2)
  assert.ok(world.w.gear.has('cable'))
  world.run('', 400)
  assert.ok(!world.h.ride)
})

// --- 5. Half a Pool ---
test('Puzzle 5: the door in the pool stays shut over a full and an empty pool, and gives at one mark', () => {
  for (const [b, open] of [
    [0, false],
    [2, false],
    [1, true],
  ]) {
    // prettier-ignore
    const world = begin([60, 12], { kept: { b, w: 0, n: 2 } })
    world.run('', 60)
    assert.equal(!world.thing('half-room').solid, open, 'mark ' + b)
  }
  const { h, run } = begin([66, 17], { kept: { b: 1, w: 0 } })
  assert.ok(
    run('right', 900, () => colOf(h.x) >= 74),
    where(h),
  )
})

// --- 6. Upstream ---
test('Puzzle 6: the eel sleeps once she sits with it, wakes from a knock, and spits out no plug while it sleeps', () => {
  const world = begin([166, 54], { gear: ['cable'] })
  world.stand(165, 52)
  const { kept } = world.land
  world.run('use', 2)
  assert.ok(!world.w.gear.tools.cable.holds(world.thing('pot-pump')), 'awake it does not hold still')
  world.run('down', 330)
  assert.equal(kept.asleep, true)
  world.run('', 30)
  world.run('use', 2)
  assert.ok(world.w.gear.tools.cable.holds(world.thing('pot-pump')))
  world.stand(167, 54)
  world.run('use', 2)
  assert.ok(world.run('', 900, () => world.w.on(world.land, 'jar-pump')))
  world.run('', 60)
  assert.ok(!world.w.gear.tools.cable.holds(world.thing('jar-of-pump')), 'the jar gives the plug back')
  // Its knob works the Pump.
  world.stand(167, 54)
  world.run('', 200)
  world.run('use', 2)
  calm(world)
  assert.equal(gauges(world), '1203')
})

test('Puzzle 6: awake it climbs against the water into the pot of the Nave, asleep it stays behind', () => {
  for (const [asleep, eel] of [
    [false, 'n'],
    [true, 'w'],
  ]) {
    // prettier-ignore
    const world = begin([84, 36], { kept: { eel: 'w', asleep } })
    evenings(world, ['sluice'])
    assert.equal(world.land.kept.eel, eel)
    assert.equal(world.thing('pot-nave').here > 0.9, eel === 'n')
  }
})

test('Puzzle 6: fed from the pot beside it, the lift runs for good', () => {
  const world = begin([85, 36], { gear: ['cable'], kept: { eel: 'n', asleep: true } })
  world.stand(84, 36)
  world.run('use', 2)
  world.stand(87, 36)
  world.run('use', 2)
  assert.ok(world.run('', 900, () => world.w.on(world.land, 'lift')))
  stops(world)
  assert.equal(row(world), 36)
  const again = begin([85, 36], { found: [...world.w.found] })
  assert.equal(row(again), 16)
})

test('Puzzle 6: a stroke of the Pump takes her from the strainer into the Baths', () => {
  const world = begin([181, 56], { found: ['on:waterworks/jar-pump'] })
  world.run('', 20)
  world.run('use', 2)
  assert.ok(world.h.ride)
  assert.ok(
    world.run('', 2400, () => !world.h.ride),
    where(world.h),
  )
  assert.equal(colOf(world.h.x) >= 72 && colOf(world.h.x) <= 77, true, where(world.h))
  calm(world)
  assert.equal(gauges(world), '1203')
})

test('Puzzle 6: the small wheels on the Table are dead until their jar is full, and then work the large ones', () => {
  const world = begin([145, 14])
  world.run('use', 2)
  world.run('', 200)
  assert.equal(gauges(world), '0213')
  const fed = begin([45, 12], { gear: ['cable'], kept: { eel: 'b', asleep: true, b: 1, w: 0 } })
  fed.stand(42, 12)
  fed.run('use', 2)
  fed.stand(45, 12)
  fed.run('use', 2)
  assert.ok(fed.run('', 900, () => fed.w.on(fed.land, 'jar-table')))
  fed.stand(145, 14)
  fed.run('use', 2)
  calm(fed)
  assert.equal(gauges(fed), '1113')
})

// --- 7. Lights On Below ---
const wired = (kept) => {
  const world = begin([84, 36], { gear: ['cable'], kept: { eel: 'n', asleep: true, ...kept } })
  world.run('use', 2)
  world.stand(82, 36)
  world.run('use', 2)
  world.run('', 200)
  return world
}
test('Puzzle 7: with the water below the rod the current goes nowhere', () => {
  const world = wired({ n: 2, w: 1 })
  assert.ok(world.thing('rod').fed)
  world.run('', 1200)
  assert.ok(!world.w.on(world.land, 'main'))
  // The last mark comes by the Plug, and the eel on its plug stays where it is.
  Object.assign(world.land.kept, { b: 1, w: 0 })
  evenings(world, ['plug'])
  assert.equal(world.land.kept.eel, 'n')
  assert.ok(world.run('', 3000, () => world.w.on(world.land, 'main')))
})

test('Puzzle 7: in the full Nave fifteen lamps come on one after the other, and then the great wheel turns', () => {
  const world = wired({ n: 3, w: 0 })
  assert.ok(!world.w.on(world.land, 'main'), 'not at once')
  assert.ok(world.run('', 2400, () => world.w.on(world.land, 'main')))
  world.run('', 1500)
  assert.equal(world.thing('rod').since, null)
  assert.equal(gauges(world), '0303', 'no mark has changed')
  assert.ok(world.thing('lion').runs)
  const again = begin([84, 36], { found: [...world.w.found] })
  assert.ok(again.thing('rod').done)
})
