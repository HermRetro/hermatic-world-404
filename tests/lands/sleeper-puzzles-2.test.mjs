import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { allMeet, meet } from '../../src/lands/sleeper/fits.js'
import { around, hookOf, leftOf, lineOf, printed, wide } from '../../src/lands/sleeper/line.js'

const [left, top] = [6960, -2236]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = ({ x }) => (x - left) / 16

/** She stands in a column on the floor of a row. */
const stand = (col, row, more = {}) => open('sleeper', { ...place(col, row), ...more })

/** Walks to a world x and stops there. */
function walk({ h, run }, x, most = 900) {
  const keys = x > h.x ? 'right' : 'left'
  assert.ok(
    run(keys, most, () => Math.abs(h.x - x) < 3),
    `walks to column ${colOf({ x })}, is at ${colOf(h)}`,
  )
  run('', 8)
}

// ---- the board

const right = 'gomhcspwtarf'
const hookX = (hook) => left + 334 * 16 + 8 - 6 * 24 + hook * 24
const board = (more) => stand(326, 28, more)
const tap = (world) => {
  world.run('use', 2)
  world.run('', 10)
}
/** Takes what hangs on one hook and hangs it on another. */
function exchange(world, from, to) {
  walk(world, hookX(from))
  tap(world)
  walk(world, hookX(to))
  tap(world)
  world.run('', 80)
}

test('A slat hung on another hook changes places with what was there, and the country follows below', () => {
  const world = board()
  const { land, w, run } = world
  walk(world, hookX(0))
  tap(world)
  assert.equal(land.kept.order, printed)
  assert.equal(world.h.holds, 'carry')
  walk(world, hookX(8))
  tap(world)
  assert.equal(world.h.holds, undefined)
  assert.equal(land.kept.order, 'rswpatomhcgfx')
  assert.ok(w.on(land, 'moved'))
  // Beside the train nothing has changed, and there is chalk until it has.
  const line = lineOf(land)
  line.rush = 20
  run('', 500)
  assert.equal(line.hooks.join(''), 'rswpatomhcgfx')
})

test('Whoever walks off with a slat finds it on its hook again', () => {
  for (const off of [
    ({ run }) => run('left', 120),
    ({ run }) => {
      run('down', 3)
      run('', 90)
    },
    (world) => {
      walk(world, hookX(12) + 26)
      world.run('', 90)
    },
  ]) {
    const world = board()
    walk(world, hookX(2))
    tap(world)
    assert.ok(world.thing('board').held)
    off(world)
    world.run('', 90)
    assert.equal(world.thing('board').held, null)
    assert.equal(world.h.holds, undefined)
    assert.equal(world.land.kept.order, printed)
  }
})

test('An empty hook gives nothing and takes one; the bell hangs everything back', () => {
  const world = board()
  const { land, run } = world
  walk(world, hookX(12))
  tap(world)
  assert.equal(world.thing('board').held, null)
  exchange(world, 3, 12)
  assert.equal(land.kept.order, 'hswxatomrcgfp')
  walk(world, left + 347 * 16)
  tap(world)
  run('', 90)
  assert.equal(land.kept.order, printed)
})

test('Only the one ring of hills fits, wherever it begins and wherever the gap hangs', () => {
  for (let n = 0; n < 12; n++)
    for (let gap = 0; gap < 13; gap++) {
      const ring = right.slice(n) + right.slice(0, n)
      assert.ok(allMeet(ring.slice(0, gap) + 'x' + ring.slice(gap)))
    }
  assert.ok(!allMeet(printed))
  assert.equal([...printed].filter((one, n) => meet(one, printed[n + 1])).join(), 'o')
  const list = [...right]
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++) {
      const wrong = [...list]
      ;[wrong[a], wrong[b]] = [wrong[b], wrong[a]]
      assert.ok(!allMeet(wrong.join('') + 'x'))
    }
})

test('Puzzle 12: hung by hand from hook to hook the hills meet, and stay so in the save', () => {
  const world = board()
  const { land, w, g, run } = world
  // Beginning at the fifth hook and running on over the empty thirteenth.
  const goal = right.slice(8) + right.slice(0, 8) + 'x'
  for (let hook = 0; hook < 12; hook++) {
    const from = land.kept.order.indexOf(goal[hook])
    assert.ok(!w.on(land, 'fits'))
    if (from !== hook) exchange(world, from, hook)
  }
  run('', 200)
  assert.equal(land.kept.order, goal)
  assert.ok(w.on(land, 'fits'))
  // The slats may still be moved afterwards.
  exchange(world, 0, 1)
  assert.ok(w.on(land, 'fits'))
  assert.ok(g && around === 13 * wide && hookOf(land, 'x') >= 0 && leftOf(land, 0))
})
