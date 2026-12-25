import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'

// What things of this land owe her: they do not hide her, do not shut her out and keep what is still a secret.
// Columns and rows are the land's, a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const start = (col, row, more = {}) => {
  const world = open('overflow', { ...at(col, row), ...more })
  world.run('', 30)
  return world
}

test('The Arrow comes to rest above whoever stands in the dip, never over her', () => {
  const { h, run, thing } = start(105, 55)
  const one = thing('arrow')
  assert.ok(run('', 3000, () => one.held && one.y < h.y - 300))
  Object.assign(h, at(121, 58))
  run('', 60)
  let least = Infinity
  run('', 4000, () => {
    if (!one.held && Math.abs(one.x - h.x) < 200) least = Math.min(least, h.y - 34 - (one.y + one.h))
  })
  assert.ok(least < 80, 'it did come: ' + least)
  assert.ok(least > 0, 'so far above her head: ' + least)
  // As soon as she has gone it goes on.
  run('right+jump', 40)
  run('right', 160)
  assert.ok(run('', 3000, () => one.y === 3402))
})

test('The hatch falls shut behind her, and opens under her head on the way up the rope', () => {
  const { h, run, thing } = start(33, 36)
  const hatch = thing('hatch')
  run('use', 1)
  run('', 60)
  assert.ok(hatch.open)
  run('left', 60)
  assert.ok(run('', 600, () => !hatch.open && hatch.solid))
  run('right', 240)
  assert.equal(rowOf(h.y), 36, 'she walks over it: ' + where(h))
  Object.assign(h, at(35, 50))
  run('up', 900, () => hatch.open)
  assert.ok(hatch.open, where(h))
  run('up', 60)
  run('up+right+jump', 50)
  run('right', 60)
  assert.equal(rowOf(h.y), 36, where(h))
  assert.ok(run('', 600, () => !hatch.open))
})

test('The two rooms behind shut doors are covered until their door opens, also after a save', () => {
  for (const [signal, inside, col, row] of [
    ['map', 'site-map', 30, 26],
    ['nobody', 'vista', 33, 76],
  ]) {
    const { w, land, run, thing } = start(43, row)
    assert.ok(w.covered(thing(inside)), inside)
    w.set(land, signal, true, true)
    run('', 60)
    assert.ok(!w.covered(thing(inside)), inside)
    const next = open('overflow', { ...at(col, row), found: [...w.found] })
    next.run('', 60)
    assert.ok(!next.w.covered(next.thing(inside)))
  }
})

test('From the low door she gets up into the hollow of the hill, where somebody lives', () => {
  const { w, h, run, thing } = start(219, 46)
  run('right', 200, () => h.x > at(221, 0).x)
  run('', 20)
  run('right+jump', 40)
  run('right', 200, () => w.target(h)?.it === thing('hollow-hedgehog'))
  run('', 60)
  assert.equal(rowOf(h.y), 43, where(h))
  assert.equal(w.target(h)?.it, thing('hollow-hedgehog'))
})

test('Set down on the cliff the lake is not in her way', () => {
  const { h, run } = start(42, 36, { found: ['on:overflow/free'] })
  assert.ok(
    run('right', 300, () => colOf(h.x) > 50),
    where(h),
  )
})
