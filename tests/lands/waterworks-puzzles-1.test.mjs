import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'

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
