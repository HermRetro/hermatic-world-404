import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'
import { work } from '../../src/lands/waterworks/parts/house.js'

// The first seven puzzles as somebody plays them who does not know them: in the wrong order, left in the middle,
// saved at a bad moment, with a thing put down where it is in the way.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const floorOf = (thing) => (thing.y - def.at[1]) / 16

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
/** What a save and a load leave of a game, with her on another square. */
const loaded = (world, square) =>
  begin(square, { kept: structuredClone(world.land.kept), found: [...world.w.found] })
const calm = ({ run, thing }) => assert.ok(run('', 1600, () => thing('house').busy === null))
const lift = ['on:waterworks/lift']

test('Saved while the car is on its way it stands on a floor afterwards, and comes when it is called', () => {
  const world = begin([90, 16], { found: lift })
  world.stand(91, 16)
  world.run('use', 2)
  world.run('', 100)
  assert.ok(floorOf(world.thing('lift')) % 1, 'it is between two floors')
  const again = loaded(world, [86, 36])
  assert.equal(floorOf(again.thing('lift')) % 1, 0)
  again.stand(87, 36)
  again.run('use', 2)
  assert.ok(again.run('', 2400, () => floorOf(again.thing('lift')) === 36))
})

test('Whoever stands under the car is not crushed, and it arrives once she has gone', () => {
  const world = begin([86, 60], { found: lift, kept: { n: 0, b: 2 } })
  const car = world.thing('lift')
  world.stand(90, 74)
  world.h.x = car.x
  Object.assign(car, { goal: 74, y: at(0, 60).y })
  world.run('', 900)
  assert.equal(where(world.h), colOf(car.x) + ',74')
  assert.ok(floorOf(car) < 74, 'it waits above her head')
  world.run('right', 90)
  assert.ok(
    world.run('', 900, () => floorOf(car) === 74),
    'at ' + floorOf(car),
  )
})

test('Stepping out of the moving car she falls on a floor or into water, never out of the land', () => {
  for (const kept of [{}, { n: 0, b: 2 }]) {
    const world = begin([90, 16], { found: lift, kept })
    world.stand(91, 16)
    world.run('use', 2)
    world.run('', 150)
    world.run('right+jump', 60)
    world.run('', 900)
    assert.ok(world.h.y < world.land.bottom, where(world.h))
    assert.ok(world.h.ground || world.h.water || world.h.swim, where(world.h))
  }
})

test('The soap comes back to its shelf from wherever it was dropped, and saved in her hands too', () => {
  const world = begin([76, 33])
  world.stand(75, 33)
  world.run('use', 2)
  world.run('', 90)
  assert.equal(world.w.carried?.name, 'soap')
  const again = loaded(world, [76, 36])
  assert.equal(rowOf(again.thing('soap').y), 33)
  // Over the glass and down the stair, and then she goes away from it.
  world.stand(60, 36)
  world.run('use', 2)
  world.run('', 200)
  world.stand(20, 14)
  world.run('', 1200)
  world.stand(70, 36)
  world.run('', 200)
  const soap = world.thing('soap')
  assert.ok([33, 36].includes(rowOf(soap.y)), 'it lies at ' + where(soap))
})

test('Behind the cupboard the chain hangs down the grate, and she climbs it both ways', () => {
  const world = begin([58, 36], { found: ['on:waterworks/cup'], kept: { b: 0, w: 1 } })
  const inPool = () => world.h.ground && rowOf(world.h.y) < 21
  world.run('jump', 30)
  world.run('up', 500)
  if (!inPool()) world.run('right+jump', 40)
  assert.ok(world.run('', 200, inPool), where(world.h))
  // Down again the same way, from wherever she stands on the floor of the pool.
  world.stand(58, 18)
  world.run('down', 700)
  assert.ok(
    world.run('', 300, () => rowOf(world.h.y) === 36),
    where(world.h),
  )
})

test('A cable left in the pot does not keep the water, and nobody loses it', () => {
  const world = begin([84, 36], { gear: ['cable'], kept: { eel: 'n', asleep: true } })
  world.run('use', 2)
  const { cable } = world.w.gear.tools
  assert.ok(cable.holds(world.thing('pot-nave')))
  work(world.w, world.land, 'sluice')
  calm(world)
  assert.equal(world.land.kept.eel, 'n', 'on a plug it stays')
  world.stand(20, 14)
  world.run('', 200)
  assert.ok(world.w.gear.has('cable'))
  assert.ok(!cable.holds(world.thing('pot-nave')) || cable.offer(world.thing('pot-nave'), world.h) !== undefined) // prettier-ignore
  const again = loaded(world, [84, 36])
  assert.ok(again.w.gear.has('cable'))
  again.run('use', 2)
  assert.ok(again.w.gear.tools.cable.holds(again.thing('pot-nave')))
})

test('Half a jar runs empty again, and a full one lights nothing a second time', () => {
  const world = begin([85, 36], { gear: ['cable'], kept: { eel: 'n', asleep: true } })
  world.stand(84, 36)
  world.run('use', 2)
  world.stand(87, 36)
  world.run('use', 2)
  world.run('', 150)
  const jar = world.thing('jar-of-lift')
  assert.ok(jar.full > 0 && jar.full < 1, 'at ' + jar.full)
  world.w.gear.tools.cable.whistle(world.h)
  assert.ok(world.run('', 1500, () => jar.full === 0))
  assert.ok(!world.w.on(world.land, 'lift'))
})

test('Saved while the lamps come on they come on again, or the wheel has turned', () => {
  const world = begin([84, 36], { gear: ['cable'], kept: { eel: 'n', asleep: true, n: 3, w: 0 } })
  world.run('use', 2)
  world.stand(82, 36)
  world.run('use', 2)
  world.run('', 500)
  const again = loaded(world, [84, 36])
  if (again.w.on(again.land, 'main')) return
  again.run('use', 2)
  again.stand(82, 36)
  again.run('use', 2)
  assert.ok(again.run('', 2800, () => again.w.on(again.land, 'main')))
})

test('Saved on the way with a stroke of the Pump she is somewhere with ground, and the pool is higher', () => {
  const world = begin([181, 56], { found: ['on:waterworks/jar-pump'] })
  world.run('use', 2)
  world.run('', 300)
  assert.ok(world.h.ride)
  const again = loaded(world, [181, 56])
  assert.equal(again.land.kept.b, 1)
  again.run('', 100)
  assert.ok(again.h.ground)
})

test('The otter keeps its room over a save, on the dry floor as well as in the water', () => {
  for (const [kept, room] of [
    [{ b: 2, n: 1, w: 0, otter: 'w' }, 'dry'],
    [{ otter: 'n' }, 'wet'],
  ]) {
    const world = begin([172, 74], { kept })
    world.run('', 400)
    assert.equal(world.thing('otter').afloat, room === 'wet')
    assert.ok(world.thing('otter').deep <= 0)
  }
})

test('The picture follows the water of the gutter once, not for as long as it runs, and never after a load', () => {
  const world = begin([176, 74], { kept: { b: 1, n: 2, w: 0 } })
  work(world.w, world.land, 'plug')
  calm(world)
  Object.assign(world.land.kept, { b: 1, n: 1, w: 1 })
  work(world.w, world.land, 'pump')
  assert.ok(world.run('', 3000, () => world.w.on(world.land, 'chute')))
  world.run('', 900)
  assert.ok(!world.w.gaze || world.w.gaze.until < world.w.time)
  assert.notEqual(world.thing('gutter').since, null, 'though it still runs')
  const again = loaded(world, [176, 74])
  again.run('', 300)
  assert.ok(!again.w.gaze || again.w.gaze.until < again.w.time)
})
