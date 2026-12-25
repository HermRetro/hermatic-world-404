import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { stone } from '../../src/lands/kit/parts/loads/stone.js'
import { landPack } from '../../src/stream/rules.js'

// The puzzles 9 to 15 of the marsh, played with keys from the first look to the changed place.
const [left, top] = landPack('marsh').default.at
const X = (col) => left + col * 16 + 8
const Y = (row) => top + row * 16
const colOf = (it) => (it.x - left - 8) / 16
const rowOf = (it) => (it.y - top) / 16

/** She stands in a column on the floor of a row, and the land has settled. */
function stand(col, row, more) {
  const world = open('marsh', { x: X(col), y: Y(row), ...more })
  world.run('', 30)
  return world
}

/** She walks, or swims, until she is within a few pixels of a column. */
function goTo({ h, run }, col, { near = 5, keys = '', ticks = 1200 } = {}) {
  const x = X(col)
  for (let n = 0; n < ticks && Math.abs(h.x - x) > near; n += 2)
    run([h.x < x ? 'right' : 'left', keys].filter(Boolean).join('+'), 2)
  assert.ok(Math.abs(h.x - x) <= near, `she got to column ${colOf(h).toFixed(1)}, not to ${col}`)
}

/** Saves, begins anew where she stands and takes up what was saved. */
function reload({ w, h, land }, at = {}) {
  return open('marsh', {
    x: h.x,
    y: h.y,
    ...at,
    found: [...w.found],
    kept: JSON.parse(JSON.stringify(land.kept)),
  })
}

// ---- 9, the bell

/** Takes a stone from the floor of the belfry, walks to a column and drops through the boards to the bed. */
function downWithStone(world, col = 172.2) {
  const { h, w, run } = world
  goTo(world, 157, { near: 3 })
  run('use', 2)
  run('', 40)
  assert.equal(w.carried?.what, 'stone')
  goTo(world, col)
  // Through the boards, and through the landing under them.
  for (let n = 0; n < 3 && rowOf(h) < 31; n++) {
    run('down', 6)
    run('', 60)
  }
  run('', 1500, () => rowOf(h) >= 57)
  assert.equal(rowOf(h), 57, 'she stands on the bed')
}

/** Pushes the bell over the hole that breathes and waits until it has air. */
function fill(world) {
  const { run, thing } = world
  const it = thing('bell')
  run('left', 600, () => colOf(it) < 165.4)
  assert.ok(colOf(it) < 165.4, 'the bell is at ' + colOf(it))
  run('', 1500, () => it.air >= 2)
  assert.equal(it.air, 2)
}

/** Swims behind the floating bell, at its height, and pushes it west. */
function push(world, col) {
  const { h, run, thing } = world
  const it = thing('bell')
  for (let n = 0; n < 400 && colOf(it) > col && it.air >= 2; n++) {
    const up = h.y > it.y - 6 ? '+up' : h.y < it.y - 22 ? '+down' : ''
    run((h.x > it.x ? 'left' : 'right') + up, 6)
  }
  assert.ok(colOf(it) <= col, `the bell got to ${colOf(it).toFixed(1)}, ${rowOf(it).toFixed(1)}`)
}

/** Out of the water onto the landing beside the hatch, and up to the boards. */
function toBelfry(world) {
  const { h, run } = world
  goTo(world, 153.6, { near: 6, keys: 'up' })
  for (let n = 0; n < 8 && rowOf(h) > 28; n++) {
    run('jump', 50)
    run('', 40)
  }
  assert.equal(rowOf(h), 28, 'she stands on the belfry')
}

test('Puzzle 9: the bell goes up by its own air, hangs, and rings once it has its clapper', () => {
  const world = stand(155, 28)
  const { h, w, run, land, thing } = world
  const it = thing('bell')
  downWithStone(world)
  fill(world)
  run('down+use', 2)
  assert.equal(w.carried, null)
  push(world, 150.8)
  // Over the shelf it needs nobody any more: it comes up under the hatch and stays there.
  run('', 1800, () => rowOf(it) < 33)
  run('', 600)
  assert.ok(
    Math.abs(colOf(it) - 150) < 0.5 && rowOf(it) < 33,
    `the bell is at ${colOf(it)}, ${rowOf(it)}`,
  )
  toBelfry(world)
  goTo(world, 154, { near: 4 })
  run('use', 1500, () => it.hung)
  run('', 30)
  assert.ok(it.hung, 'the hook has brought it up')
  assert.equal(land.kept.bell, 2)
  assert.equal(w.on(land, 'bell'), false)
  // Without its clapper it only says what a boot says, also in the next game.
  goTo(world, 147, { near: 4 })
  run('use', 2)
  assert.equal(
    w.rings.some((one) => one.name === 'bell'),
    false,
  )
  const next = reload(world)
  next.run('', 30)
  assert.ok(next.thing('bell').hung)
  const clapper = next.w.add(next.land, {
    ...stone({ name: 'clapper' }),
    what: 'clapper',
    x: next.h.x,
    y: next.h.y,
  })
  next.w.gear.tools.carry.lift(clapper)
  next.run('', 20)
  next.run('use', 2)
  assert.ok(next.w.on(next.land, 'bell'))
  assert.equal(next.w.carried, null)
  next.run('', 60)
  next.run('use', 2)
  assert.ok(next.w.rings.some((one) => one.name === 'bell'))
  assert.ok(next.land.state.cleared)
  const last = reload(next)
  last.run('', 10)
  assert.ok(last.thing('bell').tongue)
})
