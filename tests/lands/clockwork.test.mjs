import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/clockwork/index.js'
import { cuckooMap, parlourMap } from '../../src/lands/clockwork/look/drums.js'
import { turn } from '../../src/lands/clockwork/parts/drum.js'
import { solid } from '../../src/lands/kit/tiles.js'
import { check } from '../../tools/lands/check.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const start = (col, row, more) => open('clockwork', { ...at(col, row), ...more })

// Until the puzzles are there, these signals have nobody who sets them.
const later = ['gate', 'lift', 'hour', 'green-room', 'hollow', 'errand', 'beat', 'cuckoo-up']

test('Its maps have no faults but the signals its puzzles will set', () => {
  const faults = check(def).filter((one) => one.level === 'error')
  const left = faults.filter((one) => !later.some((name) => one.text.includes(`signal ${name},`)))
  assert.deepEqual(
    left.map((one) => one.text),
    [],
  )
})

test('The screw brings her down from the road and up again, turning her on the way', () => {
  const { w, h, run, thing } = start(3, 36)
  run('', 20)
  const ends = thing('screw').ends.map(({ x, y }) => [x, y])
  assert.deepEqual(ends[1], [6376, 260])
  assert.equal(ends[0][0], 6360)
  // It waits at the road, and comes when it is called.
  run('use', 1)
  assert.ok(run('', 400, () => thing('screw').bound === null && thing('screw').y > 250))
  run('use', 1)
  run('', 2)
  const seen = new Set()
  assert.ok(run('', 900, () => (seen.add(h.dir), h.ride && h.y < 200)))
  assert.equal(seen.size, 2)
  assert.ok(run('', 900, () => !h.ride))
  assert.ok(h.ground && h.y < 104, 'she stands on the road')
  run('right', 30)
  run('', 30)
  assert.equal(w.target(h)?.label, 'Step on')
  run('use', 1)
  run('', 30)
  assert.ok(run('', 900, () => !h.ride))
  // She steps off beside it.
  assert.equal(where(h), '6,36')
})

/** Turns a drum as if the time had already passed. */
function turnNow(world, it, way) {
  const turned = turn(it, world.w, way)
  if (!turned) return false
  world.run('', 2)
  it.part = 0.99
  world.run('', 4)
  return true
}
const inRock = (w, h) =>
  [-7, 0, 7].some((dx) => [2, 14, 26, 32].some((up) => w.plane.filled(h.x + dx, h.y - up, h.y - up + 1)))

for (const [name, col] of [
  ['parlour', 53],
  ['cuckoo', 173],
])
  test(`Whatever way the ${name} turns, whoever stands in it comes to stand in the open`, () => {
    let turns = 0
    for (let quarter = 0; quarter < 4; quarter++)
      for (let c = col + 2; c < col + 12; c += 1.5)
        for (const way of [1, -1]) {
          const world = start(60, 72)
          const { w, h, run, thing } = world
          const it = thing(name)
          // The hour would turn the other room back.
          it.follow = null
          for (let n = 0; n < 4 && it.quarter !== quarter; n++) {
            assert.ok(turnNow(world, it, 1))
            it.rest = 0
          }
          Object.assign(h, { x: at(c, 0).x, y: at(0, 47).y, vx: 0, vy: 0, ground: null })
          if (inRock(w, h)) continue
          run('', 60)
          const before = where(h)
          const outside = h.y > at(0, 57).y
          if (outside) continue
          it.rest = 0
          const quarterBefore = it.quarter
          const turned = turnNow(world, it, way)
          assert.ok(!inRock(w, h), `${quarter} ${way} from ${before} to ${where(h)}`)
          if (!turned) {
            assert.equal(it.quarter, quarterBefore)
            continue
          }
          turns++
          assert.equal(it.quarter, (quarter + way + 4) % 4)
          run('', 40)
          assert.ok(!inRock(w, h))
          assert.ok(!h.ride)
        }
    assert.ok(turns > 25, turns + ' turns')
  })

test('Both rooms are what the design drew, and the squares go round with the picture', () => {
  assert.equal(parlourMap.length, 14)
  assert.equal(cuckooMap.length, 14)
  const { w, run, thing } = start(60, 72)
  run('', 10)
  // Quarter 1: open to the right and down, shut to the left and up.
  const isOpen = (c, r) => !(w.plane.bitsAt(395 + c, -20 + r) & solid)
  assert.equal(thing('parlour').quarter, 1)
  assert.deepEqual(
    [isOpen(59, 43), isOpen(66, 50), isOpen(59, 56), isOpen(53, 50)],
    [false, true, true, false],
  )
})

test('A pull at the cord turns the parlour, with her in it, and the quarter is kept', () => {
  const { h, run, thing, land, w } = start(57, 53)
  run('', 60)
  const it = thing('parlour')
  assert.ok(rowOf(h.y) < 57, where(h))
  // The cord hangs in the middle of the room; its bell-pull is within reach from the floor.
  const cord = thing('cord')
  cord.kind.use(cord, w)
  run('', 60)
  assert.ok(h.ride, 'the room holds her')
  run('', 260)
  assert.equal(it.quarter, 2)
  assert.equal(land.kept.parlour, 2)
  assert.ok(h.ground)
})

test('The other room follows the hour, and at XII the floor of the shop opens', () => {
  const { w, run, thing } = start(168, 52)
  const it = thing('cuckoo')
  for (const hour of [13.1, 14.1, 15.1, 16.1, 12.1]) {
    w.sky.setHour(hour)
    for (let n = 0; n < 40 && Math.abs(w.sky.clock() - hour) > 0.1; n++) {
      w.sky.setHour(hour)
      run('', 5)
    }
    run('', 700)
    assert.equal(it.quarter, Math.floor(w.sky.clock()) % 4)
    assert.equal(w.on(it.land, 'cuckoo-up'), it.quarter === 0)
  }
})

test('The bob carries her from one bank to the other', () => {
  const { h, run, thing } = start(98, 58)
  const it = thing('bob')
  // It is at its left end once in four seconds, and hangs still there for a moment.
  assert.ok(run('', 600, () => it.x < at(107, 0).x && it.side < 0))
  run('right+jump', 30)
  assert.ok(
    run('right', 90, () => h.ground === it),
    where(h),
  )
  run('', 20)
  assert.ok(run('', 400, () => it.x > at(132, 0).x))
  assert.ok(h.ground === it)
  assert.ok(run('', 200, () => it.side > 0 && it.x > at(133, 0).x))
  assert.ok(run('right', 60, () => h.x > it.x + 40))
  run('right+jump', 60)
  run('right', 30)
  assert.equal(rowOf(h.y), 58, where(h))
  assert.ok(h.x > at(142, 0).x - 8)
})

test('The coil lets her down on the felt, and the last wheel is a wall until the beat stops', () => {
  const { w, h, land, run } = start(101, 76)
  run('', 20)
  run('use', 1)
  run('', 60)
  assert.ok(h.ride)
  assert.ok(run('', 1500, () => !h.ride))
  assert.equal(where(h), '68,94')
  Object.assign(h, { x: at(83, 0).x, y: at(0, 94).y })
  run('right', 200)
  assert.ok(colOf(h.x) < 86, where(h))
  w.set(land, 'beat', true)
  run('right', 200)
  assert.ok(colOf(h.x) > 100, where(h))
})

test('The going weight hangs still until there is an hour, then it goes down to the bob', () => {
  const { w, h, land, run } = start(96, 38)
  run('', 20)
  assert.equal(w.target(h)?.label, 'Stuck')
  w.set(land, 'hour', true)
  run('', 5)
  run('use', 1)
  run('', 60)
  assert.ok(run('', 1500, () => !h.ride))
  assert.equal(rowOf(h.y), 58, where(h))
})

test('The door in the snow is shut from the attic, and from the terrace it opens for anybody', () => {
  const inside = start(190, 18)
  inside.run('left', 300)
  assert.ok(colOf(inside.h.x) > 185, where(inside.h))
  const outside = start(181, 18)
  outside.run('right', 60)
  outside.run('use', 1)
  outside.run('', 90)
  outside.run('right', 300)
  assert.ok(colOf(outside.h.x) > 190, where(outside.h))
})

test('The pails take her from the moles up to the boiler', () => {
  const { h, run, land } = start(22, 94)
  const pails = land.things.filter((one) => one.chain)
  const near = (one) => one.x < at(25, 0).x && one.y < h.y - 4 && one.y > h.y - 30
  assert.ok(run('', 1200, () => pails.some(near)))
  run('right+jump', 26)
  assert.ok(run('', 60, () => pails.includes(h.ground)))
  assert.ok(run('', 2400, () => h.x > at(27, 0).x))
  run('right+jump', 40)
  run('', 120)
  assert.equal(rowOf(h.y), 74, where(h))
  assert.ok(colOf(h.x) >= 29)
})

test('The turntable runs back under her and lets her across both ways, and the shutter goes up for good', () => {
  const { w, h, run, thing } = start(14, 36)
  run('', 30)
  const table = thing('turntable')
  assert.ok(!w.kept(table))
  assert.ok(
    run('right', 420, () => colOf(h.x) >= 28),
    'to the right',
  )
  assert.ok(w.kept(table) && table.angle < 0)
  run('', 200)
  assert.equal(table.open, 1)
  assert.ok(
    run('left', 480, () => colOf(h.x) <= 15),
    'to the left',
  )
  // Whoever only stands there is carried on a little, never into a wall and never for ever.
  run('right', 60)
  run('', 600)
  assert.ok(h.ground)
  assert.equal(Math.round(table.speed), 0)
})

test('In the Long Quiet nothing falls, and what she has pushed aside stays there', () => {
  const { h, run, thing } = start(166, 97)
  run('', 10)
  const air = thing('air-3')
  const before = air.grains.map(({ x, y }) => [x, y])
  run('', 240)
  const free = ({ x, y }) => Math.hypot((x - h.x) / 15, (y - h.y + 17) / 23) >= 0.99
  assert.ok(air.grains.every(free), 'none is left where she stands')
  run('right', 200)
  run('', 60)
  const moved = air.grains.filter(({ x, y }, n) => x !== before[n][0] || y !== before[n][1])
  assert.ok(moved.length > 10 && moved.length < air.grains.length / 2)
  const after = moved.map(({ x, y }) => [x, y])
  run('', 240)
  assert.deepEqual(
    moved.map(({ x, y }) => [x, y]),
    after,
  )
})
