import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { at as place } from '../../src/lands/kit/place.js'
import { crumble } from '../../src/lands/kit/parts/movers/crumble.js'
import def from '../../src/lands/overflow/index.js'
import { check } from '../../tools/lands/check.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

test('Its maps have no faults', () => {
  const faults = check(def).filter((one) => one.level === 'error')
  assert.deepEqual(
    faults.map((one) => one.text),
    [],
  )
})

// Use the same boards as the Drop. Only one copy of the Burrows should load here.
const row = '#'.repeat(16) + '......' + '#'.repeat(18)
const above = {
  id: 'burrows',
  at: [def.at[0] + 80 * 16, def.at[1] - 640],
  things: [place(18, 12, crumble({ wide: 6, after: 0.6, back: 6 }))],
  rooms: [{ at: [0, 0], map: '\n' + Array(20).fill(row).join('\n') + '\n' }],
}

/** She comes falling out of the burrows with these keys held until she stands somewhere. */
function arrive(keys) {
  const world = open('overflow', at(99, 53))
  const { w, h, run } = world
  w.raise(above)
  Object.assign(h, { x: -1056, y: 2100, vx: 0, vy: 0, ground: null, lastFloor: 2100 })
  h.trail = []
  // She can steer as soon as the boards give way.
  assert.ok(
    run('', 150, () => h.y > 2116),
    'the boards gave way',
  )
  run(keys, 90)
  assert.ok(h.ride, 'the way through the rock has not taken her')
  let spent = 90
  assert.ok(run(keys, 1200, () => (spent++, h.ground)))
  return { ...world, spent }
}

test('However she falls she arrives on her feet, and to the left there is a shelf', () => {
  for (const [keys, from, to, floors] of [
    ['', 95, 102, [53, 54, 55]],
    ['down', 95, 102, [53, 54, 55]],
    ['left', 80, 93, [17]],
    ['right', 103, 121, [52, 53, 55, 56, 58]],
  ]) {
    const { h, spent } = arrive(keys)
    const [col, floor] = [colOf(h.x), rowOf(h.y)]
    assert.ok(col >= from && col <= to && floors.includes(floor), `${keys || 'no key'}: ${where(h)}`)
    assert.ok(spent < 720, `${keys || 'no key'} takes ${spent / 120} s`)
    assert.ok(!h.rewound)
  }
})

test('The button takes her up from the first minute on, and shelf b lies on the way', () => {
  const { w, h, run, thing } = open('overflow', at(104, 56))
  const post = thing('top')
  run('', 20)
  assert.equal(w.target(h)?.label, 'Ride')
  run('use', 1)
  assert.ok(run('', 900, () => post.s > post.halts[0].s - 60))
  run('jump', 1)
  run('', 60)
  assert.equal(where(h), '110,13')
  assert.ok(run('', 1200, () => post.s > post.line.length - 1))
  run('use', 1)
  assert.ok(run('', 1200, () => post.bound === null && Math.abs(post.s - post.halts[0].s) < 1))
  run('use', 1)
  // While the Burrows are only a sketch there is rock up there, and the button takes her back down.
  assert.ok(
    run('', 1500, () => h.y < 2130),
    'she is up in the burrows',
  )
})

test('From shelf b the button comes when called, and from its far rim shelf a is one leap away', () => {
  const { h, run, thing } = open('overflow', at(115, 13))
  const post = thing('top')
  run('left', 90, () => colOf(h.x) <= 110)
  run('', 20)
  run('use', 1)
  assert.ok(run('', 1500, () => post.bound === null && Math.abs(post.s - post.halts[0].s) < 1))
  run('left+jump', 12)
  assert.ok(
    run('left', 120, () => h.ground === post),
    where(h),
  )
  run('left', 60, () => colOf(h.x) < 103)
  run('left+jump', 60)
  assert.ok(run('left', 300, () => h.ground))
  assert.equal(rowOf(h.y), 17, where(h))
})

test('Landing on the button is as good as a hand, walking over it is nothing', () => {
  const { h, run, thing } = open('overflow', at(101, 54))
  run('right', 240, () => colOf(h.x) >= 104)
  run('', 60)
  assert.ok(!h.ride)
  run('jump', 1)
  assert.ok(run('', 200, () => h.ride))
  assert.ok(run('', 600, () => thing('top').s > 100))
})

test('The paddles stand still until the works let their water go, then they reach the plughole', () => {
  const { w, h, run, thing } = open('overflow', at(110, 75))
  run('right', 20)
  assert.notEqual(w.target(h)?.label, 'Climb')
  w.set(null, 'waterworks/drain', true, true)
  run('', 2000)
  assert.ok(thing('basin').y - thing('basin').level > 100 && h.swimming)
  Object.assign(h, { x: -846 })
  run('', 60)
  assert.equal(w.target(h)?.label, 'Climb')
  run('use', 1)
  const { line } = thing('drain')
  assert.deepEqual([line.xs[0], line.ys[0]], [-848, 3652])
  assert.deepEqual([line.xs.at(-1), line.ys.at(-1)], [1040, 2148])
  // Where she waits for the works to arrive she is past the valley's roof.
  run('', 1200)
  assert.ok(h.ride && h.y < def.at[1])
})

test('The hatch opens from above and from below', () => {
  const over = open('overflow', at(33, 36))
  over.run('', 10)
  over.run('right', 14)
  over.run('use', 1)
  over.run('right', 40)
  over.run('', 240)
  assert.ok(rowOf(over.h.y) > 36, where(over.h))

  const under = open('overflow', at(37, 40))
  under.run('', 20)
  assert.equal(under.w.target(under.h)?.label, 'Open')
  under.run('use', 1)
  under.run('', 60)
  under.run('left+up', 50)
  under.run('up', 240)
  under.run('up+right+jump', 50)
  under.run('right', 60)
  assert.equal(rowOf(under.h.y), 36, where(under.h))
})

test('Nobody walks up the ramp by standing on it: it carries her into the dip', () => {
  const { h, run } = open('overflow', at(141, 39))
  run('left', 40)
  run('', 420)
  assert.ok(h.ground)
  assert.ok(colOf(h.x) >= 119 && colOf(h.x) <= 122, where(h))
})

test('Under the hanging stairs and through the hollow of the hall she can simply walk, both ways', () => {
  // As far as the foot of the hillside. That one is climbed, see puzzle 7.
  for (const [from, to, keys] of [
    [123, 213, 'right'],
    [213, 123, 'left'],
  ]) {
    const { h, run } = open('overflow', at(from, 56))
    assert.ok(
      run(keys, 1300, () => colOf(h.x) === to),
      `${keys}: ${where(h)}`,
    )
  }
})

test('Out of the standing sea one falls on every side', () => {
  for (const [keys, side] of [
    ['left', (col) => col < 92],
    ['right', (col) => col > 103],
  ]) {
    const { h, run } = open('overflow', at(98, 70))
    run('', 30)
    assert.ok(h.swimming)
    assert.ok(run(keys, 600, () => h.ground && !h.swimming))
    assert.ok(side(colOf(h.x)), where(h))
  }
})

test('From the far side of the basin she gets back to the counter, dry or full', () => {
  for (const full of [false, true]) {
    const { w, h, run } = open('overflow', at(112, 75))
    if (full) w.set(null, 'waterworks/drain', true, true)
    run('', full ? 2000 : 20)
    for (let n = 0; n < 40 && colOf(h.x) > 79; n++) {
      run(full ? 'left+up' : 'left', 50)
      run('left+jump', 50)
    }
    assert.ok(colOf(h.x) <= 79, `${full ? 'full' : 'dry'}: ${where(h)}`)
  }
})
