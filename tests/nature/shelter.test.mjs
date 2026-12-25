import assert from 'node:assert/strict'
import test from 'node:test'
import { skyline } from '../../src/nature/shelter.js'
import { air, size, solid, topOf } from '../../src/lands/kit/tiles.js'
import { water } from '../../src/lands/kit/world/water.js'

// A shaft of ten squares under the open sky with ground at its foot, far above the old road.
const [left, top] = [-4000, topOf(-100)]
const land = { sheet: true, left, right: left + 64, top, bottom: top + 12 * size }
const floor = top + 10 * size
const plane = {
  landAt: (x, y) => (x >= land.left && x < land.right && y >= top && y < land.bottom ? land : null),
  bitsAt: (col, row) => (topOf(row) >= floor ? solid : air),
  filled: (x, a, b) => b > floor,
}
const view = { ox: left, oy: top, W: 64, H: 200 }
const fallsTo = (pools) => {
  const w = { lands: new Map([['a', land]]), plane, pools }
  water(w)
  return skyline()(w, view, 0)(left + 20)
}

test('Rain ends at the surface of a vessel, wherever that stands, and at the ground without one', () => {
  assert.deepEqual(fallsTo([]), { y: floor, wet: false })
  const pool = { left, right: left + 64, top: floor - 70, bottom: floor }
  assert.deepEqual(fallsTo([pool]), { y: floor - 70, wet: true })
  assert.deepEqual(fallsTo([{ ...pool, right: left + 10 }]), { y: floor, wet: false })
  assert.deepEqual(fallsTo([{ ...pool, era: 'then' }]), { y: floor, wet: false })
})
