import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../../../src/lands/kit/place.js'
import { somersault } from '../../../src/lands/kit/parts/water/sides.js'
import { vessel } from '../../../src/lands/kit/parts/water/vessel.js'
import { hole } from '../../../src/lands/kit/parts/squares/hole.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'
import { open } from '../../helpers/land.mjs'
import { look } from '../../helpers/look.js'
import { explore } from '../../../tools/lands/explore.mjs'
import { blank } from '../../../tools/lands/read.mjs'

// How the explorer finds its way where water, or anything else, turns her over.

// Two halls above each other with four rows of rock between them, and water in a hole through it.
function halls(...things) {
  const map = blank().map((_, r) => {
    const row = Array(40).fill(r > 1 && r < 7 ? '.' : r > 10 && r < 19 ? '.' : '#')
    if (r > 6 && r < 11) row.fill('.', 18, 24)
    row[0] = row[39] = '#'
    return row.join('')
  })
  // A step in the lower hall's ceiling, no higher than she jumps.
  map[11] = map[11].slice(0, 30) + '##' + map[11].slice(32)
  return {
    id: 'halls',
    at: [80000, 6404],
    look,
    rooms: [{ at: [0, 0], map: map.join('\n') }],
    things: [
      at(5, 6, { id: 'high', kind: sign, w: 20, h: 30 }),
      at(5, 18, { id: 'low', kind: sign, w: 20, h: 10 }),
      at(36, 11, { id: 'hung', kind: sign, w: 20, h: 16 }),
      ...things,
    ],
  }
}
const sign = { paint() {}, prompt: () => 'Read', use() {} }
const water = (two) => vessel({ id: 'water', two, parts: [[18, 7, 23, 10]] })
// What stands on the ceiling of the lower hall and turns over whoever goes through.
const veil = {
  overturns: true,
  paint() {},
  push(it, w, h) {
    const side = h.x < it.x
    if (it.side !== undefined && it.side !== side && Math.abs(h.x - it.x) < 12) somersault(w, h)
    it.side = side
  },
}
const from = [80000 + 10 * 16, 6404 + 7 * 16 - 2]
const missed = (def) =>
  explore(def, { from })
    .missed.map((it) => it.name)
    .sort()

test('Through water with two sides the explorer comes to the ceiling below, and not to its floor', () => {
  const def = halls(water(true))
  const result = explore(def, { from })
  assert.deepEqual(result.missed.map((it) => it.name).sort(), ['low'])
  assert.ok(result.nodes.some((node) => node.turned))
  assert.deepEqual(result.lost, [])
})

test('Whatever says that it turns her over is reckoned with as well', () => {
  const veiled = halls(water(true), at(28, 18, { id: 'veil', kind: veil, w: 32, h: 128, free: true }))
  assert.deepEqual(missed(veiled), [])
})

test('Where nothing turns her over nobody looks for ceilings', () => {
  const result = explore(halls(), { from })
  assert.equal(result.over, null)
  assert.ok(result.nodes.every((node) => !node.turned))
})

test('A loose square follows her over the ceiling, and a hole up there takes it only that way round', () => {
  const lost = at(14, 6, square({ id: 'lost', from: 'brick', home: 'gap', tame: true, roam: 0 }))
  const gap = at(14, 11, hole({ id: 'gap', turned: true }))
  const { h, w, run, thing } = open(halls(water(true), lost, gap), { x: from[0], y: from[1] })
  const it = thing('lost')
  run('right', 20)
  assert.ok(
    run('down', 600, () => it.mode === 'follow'),
    it.mode,
  )
  run('', 60)
  // Four squares under its feet is where it belongs, and it does not go there through the ground.
  assert.equal(it.mode, 'follow')
  run('right', 300, () => h.swimming)
  run('right+down', 200, () => h.turned)
  run('right+jump', 60)
  run('right', 90)
  run('', 60)
  assert.ok(h.turned && h.ground, h.x + ',' + h.y)
  assert.ok(it.turned && it.y - 16 === Math.round(h.y), 'it hangs beside her: ' + it.y + ' ' + h.y)
  run('left', 5)
  run('', 20)
  assert.ok(run('use', 2, () => w.carried === it) && it.turned, 'and is taken up')
  run('', 4)
  run('use', 2)
  run('', 40)
  assert.ok(it.mode === 'put' && it.y - 16 === h.y, 'let go it lies on the ceiling')
  run('use', 2)
  run('left', 400, () => it.mode === 'home')
  assert.equal(it.mode, 'home')
})

test('E and touch reach as far as her head, whichever way up that is', () => {
  const hung = at(8, 12, { id: 'hung-low', kind: sign, w: 12, h: 6, free: true })
  const { h, w, run } = open(halls(water(true), hung), { x: from[0], y: from[1] })
  run('', 1)
  const it = w.lands.get('halls').things.find((one) => one.name === 'hung-low')
  // Her feet at the ceiling: a thing beside her hair is near, one as far over her feet would be in the rock.
  Object.assign(it, { x: 80200, y: 6404 + 11 * 16 + 48 })
  Object.assign(h, { x: 80200, y: 6404 + 11 * 16, turned: true })
  assert.equal(w.target(h)?.it === it, true)
  Object.assign(it, { y: 6404 + 11 * 16 + 30 })
  assert.ok(w.touching(it, h))
  h.turned = false
  assert.ok(!w.touching(it, h))
})
