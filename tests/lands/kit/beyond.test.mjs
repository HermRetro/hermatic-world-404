import assert from 'node:assert/strict'
import test from 'node:test'
import { frayed, grounds, sound } from '../../../src/lands/kit/paint/beyond.js'
import { cellsIn, leaves } from '../../../src/lands/kit/paint/leaves.js'
import { open } from '../../helpers/land.mjs'

const [left, top] = [48000, 6404]
const map = Array(20)
  .fill('####' + '.'.repeat(32) + '####')
  .join('\n')
const def = (look) => ({ id: 'border', at: [left, top], look, rooms: [{ at: [0, 0], map }] })
const beyond = [{ at: [-10, 0], size: [10, 20], frays: 'left' }]
const view = { ox: left - 200, oy: top, W: 320, H: 320 }

test('The rock of a land goes on beyond its edge in the picture, and only there', () => {
  const { land, w } = open(def({ beyond }), { x: left + 200, y: top + 100 })
  assert.deepEqual(leaves(w, land, view), [
    { name: 'now', rects: [[left, top, 120, 320], [left - 160, top, 160, 320]] },
  ]) // prettier-ignore
  const cells = []
  cellsIn(land, [left - 200, top, 100, 100], 256, (x) => cells.push(x))
  assert.ok(cells.length > 0)
  assert.equal(w.plane.landAt(left - 20, top + 100), null, 'nobody can walk there')
})

test('Without the wish it ends where it ends', () => {
  const { land, w } = open(def({}), { x: left + 200, y: top + 100 })
  assert.deepEqual(leaves(w, land, view), [{ name: 'now', rects: [[left, top, 120, 320]] }])
  assert.equal(grounds(land).length, 1)
})

test('It crumbles away on the sides that fray, and nothing lies in what has crumbled', () => {
  const { land } = open(def({ beyond }), { x: left + 200, y: top + 100 })
  const [, part] = grounds(land)
  const gone = (x) =>
    Array.from({ length: 320 }, (_, v) => frayed(part, x, top + v)).filter(Boolean).length
  assert.ok(gone(part.left) > 300)
  assert.equal(gone(part.left + 60), 0)
  assert.equal(gone(part.right - 1), 0, 'it joins the land without a gap')
  for (let x = part.left; x < part.right; x++) if (sound(part, x, top + 90)) assert.equal(gone(x), 0)
})
