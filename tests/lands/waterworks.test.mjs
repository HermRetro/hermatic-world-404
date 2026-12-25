import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'
import { turn } from '../../src/lands/waterworks/waters.js'
import { stands, weed } from '../../src/lands/waterworks/parts/weed.js'
import { check } from '../../tools/lands/check.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

// Until the puzzles are there, nobody sets these.
const later = ['pumped', 'chute', 'lift', 'drain', 'cup', 'main']
// Here the lands lie that are not drawn yet: burrows twice, undercroft, underside.
const beyond = ['0,12', '0,68', '199,32', '136,79']

test('Its maps have no faults but signals its puzzles will set and neighbours still to come', () => {
  const faults = check(def).filter((one) => one.level === 'error')
  const rest = faults.filter(
    ({ kind, text }) =>
      !(kind === 'signal' && later.some((name) => text.includes(`signal ${name},`))) &&
      !(kind === 'edge' && beyond.some((square) => text.includes(`(${square})`))),
  )
  assert.deepEqual(
    rest.map((one) => one.text),
    [],
  )
})

/** She stands at a square of the land somebody has moved the marks of, once the water is still. */
function put(kept, square) {
  const world = open('waterworks', at(1, 16))
  Object.assign(world.land.kept, kept)
  world.run('', 400)
  Object.assign(world.h, { ...square, vx: 0, vy: 0, ground: null, lastFloor: square.y })
  world.run('', 20)
  return world
}

test('The Long Chain takes her from the floor of the Well to the Rain Room at every level', () => {
  for (const [b, n, w] of [
    [1, 2, 0],
    [0, 2, 1],
    [0, 1, 2],
  ]) {
    const { h, run } = put({ b, n, w }, at(190, 73))
    // On the dry floor she has to jump onto a pail, in the water one lifts her out.
    for (let n = 0; n < 12 && rowOf(h.y) > 66; n++) run('jump', 60)
    assert.ok(
      run('', 3600, () => h.ground && rowOf(h.y) <= 14),
      `with ${w} marks in the Well: ${where(h)}`,
    )
  }
})

test('The coat hanger carries her to the east ledge, and let go over the organ she lands on it', () => {
  const over = open('waterworks', at(104, 24))
  over.run('', 20)
  over.run('use', 1)
  assert.ok(over.run('', 900, () => over.h.ride === null && over.h.ground))
  assert.equal(where(over.h), '155,36')

  for (const col of [113, 116, 119]) {
    const { h, run } = open('waterworks', at(104, 24))
    run('', 20)
    run('use', 1)
    run('', 900, () => colOf(h.x) >= col)
    run('right+jump', 1)
    run(col < 116 ? 'right' : '', 60)
    run('', 140)
    assert.ok(colOf(h.x) >= 116 && colOf(h.x) <= 123 && rowOf(h.y) === 36, `${col}: ${where(h)}`)
  }
})

test('Only under the umbrella does she get from the edge of the platform to the swallows', () => {
  const fall = (gear) => {
    const { h, run } = open('waterworks', { ...at(106, 24), gear })
    run('right', 28)
    run('left', 20)
    run('left+jump', 220)
    return h
  }
  const h = fall(['umbrella'])
  assert.ok(colOf(h.x) <= 101 && rowOf(h.y) <= 31, where(h))
  assert.ok(rowOf(fall([]).y) > 33)
})

test('The Eye lifts out whoever dives into it, unless something heavy holds her down', () => {
  for (const heavy of [false, true]) {
    const { h, run } = put({ b: 1, n: 2, w: 0 }, at(138, 74))
    if (heavy) h.wears = 'boots'
    run('down', 240)
    assert.equal(rowOf(h.y) > 76, heavy, where(h))
    if (heavy) continue
    run('right+jump', 60)
    run('right', 60)
    assert.ok(h.ground && rowOf(h.y) === 74, where(h))
  }
})

test('With one mark in the pool she swims through the door and climbs onto the shelf of the Half Room', () => {
  const { h, run } = put({ b: 1, n: 1, w: 1 }, at(66, 19))
  run('right', 300)
  run('right+jump', 60)
  run('right', 30)
  run('', 60)
  assert.ok(h.ground && colOf(h.x) >= 76 && rowOf(h.y) === 16, where(h))
})

test('An eye door does not close on her, and it does when she is through', () => {
  const { h, land, run, thing } = put({ b: 1, n: 1, w: 1 }, at(68, 19))
  const door = thing('half-room')
  run('right', 400, () => colOf(h.x) >= 70)
  assert.ok(!door.solid && colOf(h.x) === 70, where(h))
  Object.assign(land.kept, turn(land.kept, 'plug'))
  run('', 200)
  assert.ok(!door.solid, 'it waits')
  run('right', 200)
  run('', 60)
  assert.ok(door.solid && colOf(h.x) >= 72, where(h))
})

test('Out of the water she gets to the ledge over it at every mark of the Nave', () => {
  for (const [n, keys, ledge] of [
    [1, 'left', 52],
    [1, 'right', 52],
    [2, 'right', 44],
    [3, 'left', 36],
    [3, 'right', 36],
  ]) {
    const { h, run } = put({ b: 0, n, w: 3 - n }, at(keys === 'left' ? 94 : 146, [60, 53, 45, 37][n]))
    run('', 200)
    run(keys + '+jump', 40)
    run(keys, 20)
    run(keys + '+jump', 60)
    run('', 60)
    assert.ok(h.ground && rowOf(h.y) === ledge, `${n} ${keys}: ${where(h)}`)
  }
})

test('The weed in the Nave stays under the water, and the great wheel waits for its signal', () => {
  const world = put({ b: 2, n: 0, w: 1 }, at(120, 60))
  const plant = weed({ tall: 8 })
  Object.assign(plant, at(118, 60))
  assert.equal(stands(plant, world.w), 6)
  Object.assign(world.land.kept, turn(world.land.kept, 'plug'))
  world.run('', 600)
  const tall = stands(plant, world.w)
  assert.ok(tall > 60 && tall < 7 * 16, tall)
  const wheel = world.land.things.find((it) => it.hub)
  Object.assign(world.h, at(136, 60))
  world.run('', 60)
  assert.equal(wheel.turned, 0)
  world.w.set(world.land, 'main', true)
  world.run('', 60)
  assert.ok(wheel.turned > 0)
})

test('On the dry floor of the Nave she runs over the feet of the pillars without a jump', () => {
  const { h, run } = put({ b: 2, n: 0, w: 1 }, at(104, 60))
  let high = 60
  assert.ok(
    run('right', 600, () => ((high = Math.min(high, rowOf(h.y))), colOf(h.x) >= 148)),
    where(h),
  )
  assert.equal(high, 59)
})

test('The chute runs past the wall of the Tank onto the towels, and its rope leads up again', () => {
  const { h, land, w, run } = put({ b: 0, n: 2, w: 1 }, at(6, 36))
  run('use', 1)
  run('', 200)
  assert.equal(where(h), '6,36', 'something sticks in it')
  w.set(land, 'chute', true)
  run('', 10)
  run('use', 1)
  assert.ok(
    run('', 1500, () => h.ride === null && h.ground && rowOf(h.y) > 66),
    where(h),
  )
  assert.ok(colOf(h.x) >= 17 && colOf(h.x) <= 25, where(h))
  w.set(land, 'peg', true)
  Object.assign(h, { ...at(20, 69), vx: 0, vy: 0 })
  run('', 30)
  run('use', 1)
  assert.ok(
    run('', 3000, () => h.ride === null && h.ground && rowOf(h.y) === 36),
    where(h),
  )
})
