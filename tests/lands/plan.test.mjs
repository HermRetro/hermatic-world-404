// Pictures without a browser (tools/lands/plan.mjs and picture.mjs).
import assert from 'node:assert/strict'
import test from 'node:test'
import { inflateSync } from 'node:zlib'
import { at } from '../../src/lands/kit/place.js'
import { piece } from '../../src/lands/kit/parts/pieces/piece.js'
import { cart } from '../../src/lands/kit/parts/rides/rails.js'
import { loadAll } from '../../tools/lands/read.mjs'
import { picture } from '../../tools/lands/picture.mjs'
import { planOf, worldPlan } from '../../tools/lands/plan.mjs'
import bench from './benches/explore.js'
import { land, map, one } from '../helpers/room.mjs'

const written = await loadAll()

test('Pictures are written without a browser', () => {
  const p = picture(9, 5, '#102030')
  p.d('#ff0000', 2, 1, 3, 2)
  const pixel = (x, y) => [...p.data.subarray((y * 9 + x) * 3, (y * 9 + x) * 3 + 3)]
  assert.deepEqual(pixel(0, 0), [16, 32, 48])
  assert.deepEqual(pixel(4, 2), [255, 0, 0])
  assert.deepEqual(pixel(5, 2), [16, 32, 48])
  const file = p.png()
  assert.equal(file.toString('latin1', 1, 4), 'PNG')
  const start = file.indexOf('IDAT')
  const packed = file.subarray(start + 4, start + 4 + file.readUInt32BE(start - 4))
  assert.equal(inflateSync(packed).length, 5 * (9 * 3 + 1))
})

test('Every land and the whole world can be drawn', () => {
  // Also one with rock that another land answers for.
  planOf(land([{ at: [0, 0], map: map([0, 0, '*']) }]), { scale: 4 })
  const plan = planOf(bench, { scale: 4 })
  assert.deepEqual([plan.width, plan.height], [2 * 160 + 28, 160 + 28])
  assert.ok(worldPlan(written, { scale: 1 }).width > 500)
  // Squares that leave the answer to whoever lies below have no colour of their own.
  const pierced = { ...land([{ at: [0, 0], map: map([0, 0, '*'.repeat(40)]) }]), id: 'burrows' }
  assert.ok(worldPlan([{ def: pierced }], { scale: 1 }).width > 500)
})

test('A plan shows water, blocks and ways of things, and other pages', () => {
  const colors = (p) => {
    const seen = new Set()
    for (let i = 0; i < p.data.length; i += 3) seen.add(p.data.toString('hex', i, i + 3))
    return seen
  }
  const def = one(map([5, 17, 'a']), {
    a: [cart({ id: 'cart', to: [20, 0] }), piece({ map: '====', path: (it, w) => [it.x0, it.y0 - w.time * 4] })],
  }, { pages: { night: [{ at: [30, 10], map: '==' }] } }) // prettier-ignore
  def.page = () => 'now'
  const plain = planOf(one(map()), { scale: 4 })
  const drawn = planOf(def, { scale: 4 })
  assert.ok(!colors(plain).has('ffd36b') && colors(drawn).has('ffd36b'))
  const at = (p, c, r) =>
    p.data.toString('hex', ((14 + r * 4 + 2) * p.width + 14 + c * 4 + 2) * 3).slice(0, 6)
  const night = planOf(def, { scale: 4, page: 'night' })
  assert.notEqual(at(drawn, 30, 10), at(night, 30, 10))
  assert.throws(() => planOf(def, { page: 'day' }), /has no page day, only now, night/)
})
