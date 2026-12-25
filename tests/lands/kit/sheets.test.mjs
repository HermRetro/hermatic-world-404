import assert from 'node:assert/strict'
import test from 'node:test'
import { contours } from '../../../src/lands/kit/ground.js'
import { closes } from '../../../src/lands/kit/plane.js'
import { bracket } from '../../../src/lands/kit/paint/fittings.js'
import { guise } from '../../../src/lands/kit/paint/ground.js'
import { leaves, outdated } from '../../../src/lands/kit/paint/leaves.js'
import { turned, sheetOf, rewrite, rowsOf } from '../../../src/lands/kit/tiles.js'
import { open } from '../../helpers/land.mjs'
import bench, { coarse } from '../benches/pages.js'

const [left, top] = bench.at
const x = (col) => left + col * 16
const y = (row) => top + row * 16
const at = (col, row = 15) => open(bench, { x: x(col), y: y(row) })

test('Lines drawn anew around a change are the lines of the whole page', () => {
  const natural = (stuff) => [1, 4, 5].includes(stuff)
  const { plane } = at(10).w
  const land = plane.lands[0]
  const now = land.pages.get('now')
  let seed = 7
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let n = 0; n < 80; n++) {
    const wide = 1 + Math.floor(chance() * 9)
    const map = Array.from({ length: 1 + Math.floor(chance() * 7) }, () =>
      Array.from({ length: wide }, () => ' ##&..=-/\\'[Math.floor(chance() * 10)]).join(''),
    )
    plane.write(land, now, [Math.floor(chance() * 150), Math.floor(chance() * 13)], map)
    const whole = contours(now, land.row0, natural)
    for (const which of ['floors', 'roofs']) {
      assert.equal(now[which].size, whole[which].size)
      for (const [i, line] of whole[which]) assert.deepEqual(now[which].get(i), line)
    }
  }
})

test('What closes is told by the pixel', () => {
  const { land } = at(10)
  const [now, second] = ['now', 'ch2'].map((name) => land.pages.get(name))
  const square = 16 * now.cols + 10
  assert.equal(closes(now, second, square), true)
  assert.equal(closes(second, now, square), false)
  assert.equal(closes(now, second, square - 5 * now.cols), false)
})

const hole = {
  id: 'pocket',
  at: [48000, 6404],
  look: {},
  rooms: [
    {
      at: [0, 0],
      map: Array.from({ length: 20 }, (_, r) =>
        r < 8 ? '*'.repeat(40) : '*'.repeat(10) + (r > 14 ? '#' : '.').repeat(20) + '*'.repeat(10),
      ).join('\n'),
    },
  ],
}

test('A square that says nothing leaves the answer to whoever lies below', () => {
  const below = {
    ...hole,
    id: 'below',
    rooms: [{ at: [0, 0], map: Array(20).fill('~'.repeat(40)).join('\n') }],
  }
  const { w } = open(hole, { x: hole.at[0] + 320, y: hole.at[1] + 200 })
  const [u, v] = hole.at
  assert.equal(w.plane.landAt(u + 320, v + 160).id, 'pocket')
  assert.equal(w.plane.landAt(u + 20, v + 20), null)
  assert.equal(w.plane.filled(u + 20, v + 20, v + 21), true, 'out here nobody has drawn anything')
  w.raise(below)
  assert.equal(w.plane.landAt(u + 20, v + 20).id, 'below')
  assert.equal(w.plane.filled(u + 20, v + 20, v + 21), false)
  assert.equal(w.plane.wet(u + 20, v + 20), true)
  assert.equal(w.plane.wet(u + 320, v + 160), false)
})

test('The picture is cut where the feet are, without gaps and without overlap', () => {
  const { land, w, run } = at(90)
  run('', 2)
  land.kept.line = x(97) + 5
  const view = { ox: Math.round(x(75.5)), oy: Math.round(y(3)) + 3, W: 640, H: 320 }
  const list = leaves(w, land, view)
  assert.ok(list.length >= 3, list.map(({ name }) => name).join())
  let covered = 0
  for (const { name, rects } of list)
    for (const [u, v, wide, tall] of rects) {
      covered += wide * tall
      for (const [px, py] of [
        [u, v],
        [u + wide - 1, v + tall - 1],
      ])
        assert.equal(w.plane.pageAt(px, py), name)
    }
  assert.equal(covered, 640 * (y(20) - view.oy))
  const cut = list.find(({ name }) => name === 'wet').rects
  assert.ok(cut.every(([u]) => u === x(97) + 5))
})

test('A quarter turn leans slopes the other way and stands boards on end', () => {
  const map = ['=..', '-./', '|.#']
  assert.deepEqual(turned(map, 0), map)
  assert.deepEqual(turned(map, 1), ['-|=', '...', '#\\.'])
  assert.deepEqual(turned(map, 2), ['#.|', '#.-', '..='])
  assert.deepEqual(turned(map, 3), ['.##', '...', '=|-'])
  assert.deepEqual(turned(map, 5), turned(map, 1))
  assert.deepEqual(turned(map, -1), turned(map, 3))
  assert.deepEqual(turned('[$', 1), [']', '-'])
  const wide = turned('####\n#..#', 1)
  assert.deepEqual([wide.length, wide[0].length], [4, 2])
})

test('Coarse follows its rule, also shifted by a square', () => {
  const map = ['#...##', '....##', '##....', '##....']
  assert.deepEqual(coarse(map).slice(0, 2), ['....##', '....##'])
  assert.equal(coarse(map, 1)[2][1], coarse(map, 1)[2][2])
})

test('A page is a copy: what is put on one leaves the others alone', () => {
  const plot = Array(20).fill('.'.repeat(40)).join('\n')
  const { pages } = sheetOf([{ at: [0, 0], map: plot, pages: { b: [{ at: [1, 1], map: '#' }] } }], 'x')
  assert.ok(rewrite(pages.get('now'), [5, 5], '#', 'x'))
  assert.equal(rewrite(pages.get('now'), [5, 5], '#', 'x'), null)
  assert.deepEqual([pages.get('now').bits[205], pages.get('b').bits[205]], [1, 0])
  assert.deepEqual([pages.get('now').bits[41], pages.get('b').bits[41]], [0, 1])
  assert.equal(rowsOf(plot).length, 20)
})

test('A change is painted anew where it lies, soon beside it and not at all further on', () => {
  const { land, w } = at(10)
  const cell = 256
  const cellAt = (col) => Math.floor(x(col) / cell) * cell
  const when = (col) => outdated(land, 'now', 0, cellAt(col), y(0), cell)
  assert.equal(when(100), null)
  const middle = (cellAt(100) - left) / 16 + 8
  assert.equal(w.plane.put(land, { at: [middle - 8, 5], map: '##' }), true)
  assert.equal(when(middle), 'now')
  assert.equal(when(middle - 16), 'now', 'its neighbour squares have a new edge')
  assert.equal(when(middle + 16), null)
  assert.equal(w.plane.put(land, { at: [middle + 4, 5], map: '##' }), true)
  assert.equal(when(middle + 16), 'soon')
})

test('A hidden corner pretends to be the rock around it', () => {
  const map = [...Array(20)].map((_, r) => (r < 9 ? '#' : '@').repeat(40))
  map[12] = map[12].slice(0, 10) + '?,,,' + map[12].slice(14)
  map[3] = map[3].slice(0, 10) + '?,,,' + map[3].slice(14)
  const sheet = sheetOf([{ at: [0, 0], map }], 'bench')
  assert.equal(guise(sheet, 12 * 40 + 12), 5)
  assert.equal(guise(sheet, 3 * 40 + 12), 1)
})

test('A bracket reaches from the wall to the underside of its boards', () => {
  for (const side of [-1, 1]) {
    const dots = new Set()
    const d = (_, x, y, w, h) => {
      for (let u = 0; u < w; u++) for (let v = 0; v < h; v++) dots.add([x + u, y + v].join())
    }
    bracket({ d }, 100, 50, side)
    const beside = (one) => {
      const [u, v] = one.split(',').map(Number)
      return [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => (a || b) && dots.has([u + a, v + b].join())))
    }
    assert.ok([...dots].every(beside))
    assert.ok(
      [...dots].some((one) => one.endsWith(',50') || one.endsWith(',51')),
      'up to the boards',
    )
    assert.ok(dots.has([100, 63].join()), 'down on the wall')
  }
})
