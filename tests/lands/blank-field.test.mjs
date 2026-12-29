import test from 'node:test'
import assert from 'node:assert/strict'
import { field } from '../helpers/field.mjs'
import def from '../../src/lands/blank/index.js'
import { across, down, picture } from '../../src/lands/blank/look/places.js'
import { level, rising, falling, strokes } from '../../src/lands/blank/parts/line/strokes.js'
import { reaches } from '../../src/lands/blank/parts/book/paint.js'

const blank = (c, r, ...tools) => field(def, c, r, { found: tools.map((t) => 'item:' + t) })

test('The cat shows the slope from a whistle before she reaches the Hat. On the Wire it comes to her', () => {
  const { w, h, cast, land, run, walk, thing, has } = blank(171, 40, 'flag')
  const cat = thing('cat')
  const start = cat.x
  run('left')
  run('', 30)
  assert.equal(cat.x, start)
  assert.ok(!has('cat-up'))
  assert.ok(cast('flag', 'up').hit)
  run('', 600)
  assert.ok(has('cat-up'))
  assert.equal(cat.y, down(18))
  assert.ok(land.state.line.has(152, 22, falling))
  assert.ok(run('left+up', 600, () => h.x < across(150)))
  assert.ok(run('left', 160, () => h.x < across(146)))
  assert.ok(has('wind'))
  assert.equal(h.y, down(18))
  assert.ok(run('right', 150, () => h.x > across(152)))
  walk(':20 left')
  assert.ok(Math.abs(cat.x - h.x) > 80)
  assert.ok(cast('flag').hit)
  run('', 330)
  assert.ok(Math.abs(cat.x - h.x) < 30 && Math.abs(cat.x - h.x) > 19)
  assert.equal(cat.y, h.y)
  walk('left:5 :15')
  assert.equal(w.target(h)?.it?.name, 'cat')
})

test('The stamp leaves room for both the diamond knock and the chair', () => {
  const { h, w, thing, use, to } = blank(145, 37)
  use('mark-mines')
  assert.ok(thing('mark-mines').since > 0)
  to(146)
  assert.equal(w.target(h)?.it, thing('chair'))
  to(149)
  assert.equal(w.target(h)?.it, thing('printed-fish'))
  to(153)
  assert.equal(w.target(h)?.it, thing('loose-corner'))
})

test('Bring the chair off the stamp, through the ink and into the two dents by the desk', () => {
  const { h, w, land, cast, thing, use, walk, to, has } = blank(149.2, 37, 'lens')
  const chair = thing('chair')
  const { desk, book } = land.state
  walk('left:12 :20')
  use('chair')
  assert.equal(w.carried, chair)
  to(133.4)
  walk('down+jump:12 down:160 :120')
  to(118.4)
  assert.equal(w.target(h)?.it, desk)
  use('desk')
  assert.equal(w.carried, null)
  assert.equal(chair.x, desk.x - 24)
  assert.ok(has('chair'))
  assert.equal(desk.chair, chair)
  assert.ok(!desk.open)
  assert.ok(cast('lens').hit)
  walk(':30 use :60')
  assert.equal(h.ride?.stance, 'sit')
  assert.equal(h.x, chair.x)
  assert.ok(desk.revealed)
  walk('tool :15')
  assert.ok(!desk.revealed)
  walk('tool :15')
  assert.ok(desk.revealed)
  assert.ok(book.leaf(0).every((v) => !v))
  walk('use+left:35 :30 jump :120')
  assert.ok(!desk.open)
  assert.ok(book.has(0, 27, 2) && book.has(0, 26, 2))
})

test('The marks by a leaf meet the corners of the slopes actually drawn on either side', () => {
  const line = strokes()
  for (const side of [-1, 1]) {
    const c = side < 0 ? picture.left - 1 : picture.right
    for (const [v, k] of [
      [2, rising],
      [5, falling],
      [9, level],
    ])
      line.draw(c, picture.top + v, k)
    const at = Array.from({ length: 12 }, (_, v) => v).filter((v) => reaches(line, v, side))
    assert.deepEqual(at, side < 0 ? [2, 6, 9] : [3, 5, 9])
  }
})

test('The glass shows the other side of the paper without opening an unfamiliar shutter', () => {
  const { w, land, thing, cast, run } = blank(122, 56, 'lens')
  const pane = land.state.panes.get('overflow')
  const mark = thing('mark-overflow')
  assert.ok(cast('lens', 'up').hit)
  assert.equal(land.state.impression.of, 'overflow')
  assert.ok(mark.since !== null)
  run('', 390)
  assert.equal(mark.since, null)
  assert.equal(pane.open, 0)
  w.recount({ overflow: 1 })
  assert.ok(cast('lens', 'up').hit)
  assert.equal(mark.since, null)
  assert.equal(pane.open, 0)
})

test('The thread can pull the side door only after going into the wardrobe on the old page', () => {
  const { w, h, cast, thing, walk, run } = field(def, 41, 56, {
    gear: ['handheld'],
    found: ['item:lens'],
  })
  const door = thing('side-door')
  run('left', 2)
  assert.ok(cast('lens').hit)
  assert.ok(door.focus > w.time && door.shut)
  run('', 40)
  assert.ok(!cast().hit)
  assert.ok(door.shut)
  walk(':20 use:40')
  assert.ok(h.old)
  walk('use+left:125 :45 right')
  assert.ok(!h.old && thing('wardrobe').inside)
  assert.ok(door.shut)
  assert.ok(cast().hit)
  assert.ok(!door.shut)
  walk(':65 use :75')
  assert.ok(w.found.has('page:crayon-8'))
})

for (const [c, name, tool] of [
  [17, 'letters', 'umbrella'],
  [182, 'letters-behind', 'bobbin'],
])
  test('Loosen and tip the unbraced letters at column ' + c, () => {
    const { run, cast, thing, land, w, has } = field(def, c, 40, {
      gear: ['umbrella'],
      found: ['item:fork'],
      calm: c === 182,
    })
    if (c > 100) run('left', 2)
    const blocks = thing(name)
    assert.ok(cast(tool).hit)
    assert.equal(w.event, 'locked')
    assert.equal(blocks.since, null)
    run('', 60)
    assert.ok(cast('fork').hit)
    run('', 30)
    assert.ok(blocks.ringing > 0)
    if (c > 100) {
      run('', 730)
      cast(tool)
      assert.equal(blocks.since, null)
      run('', 30)
      cast('fork')
      run('', 30)
    }
    assert.ok(cast(tool).hit)
    assert.ok(run('', 1450, () => has('not')))
    for (const x of [21, 22, 23, 176, 177, 178]) {
      const row = down(38)
      assert.ok(!w.plane.boards(across(x) + 8, row, false))
    }
    assert.ok(w.on(land, 'not'))
  })

// The first walk draws its own line. There is no prepared net.
function leave(calm = false) {
  const s = field(def, 142.5, 37, { found: ['item:lens', 'item:fork', 'item:ink'], calm })
  s.walk('left:466 :26 use :36')
  assert.ok(s.land.state.cloak.on)
  return s
}

for (const calm of [false, true])
  test(
    'The shadow at the missing stamp remembers the chair on the front' +
      (calm ? ' with motion off' : ''),
    () => {
      const { thing, walk, cast, has, run } = leave(calm)
      const teeth = thing('teeth')
      walk('left:342 :32')
      assert.equal(teeth.lifts, 0)
      assert.ok(cast('lens').hit)
      run('', 225)
      assert.ok(teeth.walk && teeth.climbs && teeth.walk.up > 0)
      assert.ok(!has('crossed'))
      assert.equal(teeth.lifts, 0)
      run('', 330)
      assert.equal(teeth.walk, null)
    },
  )

test('One silent shutter answers by itself at rest and the wick sends a moth to the next window', () => {
  const { walk, land, cast, run } = leave(true)
  const { round, panes } = land.state
  walk('left:59 :130 down:207')
  assert.equal(round.spark.to.of, 'waterworks')
  assert.ok(!round.seen.has('waterworks'))
  walk(':550')
  assert.equal(round.spark, null)
  const last = panes.get('burrows').noticed
  assert.ok(last > 0)
  run('', 290)
  assert.equal(panes.get('burrows').noticed, last)
  assert.ok(cast('fork').hit)
  assert.equal(round.spark.to.of, 'waterworks')
  assert.equal(panes.get('burrows').open, 0)
})

test('The bobbin can recover the lost light only after she lands. No window gets counted twice', () => {
  const { walk, land, cast, run } = leave()
  const { round, cloak } = land.state
  walk('left:156 :160')
  const lit = [...round.seen]
  assert.equal(lit.length, 2)
  walk('left+jump:21')
  assert.ok(round.ember && !cloak.steady)
  cast()
  assert.ok(round.ember && !round.seen.size)
  walk(':96 right')
  assert.ok(!cloak.steady)
  assert.ok(cast().hit)
  assert.deepEqual([...round.seen], lit)
  assert.ok(cloak.steady && !round.ember)
  run('', 120)
  assert.equal(round.seen.size, lit.length)
})

test('A fresh turn in the ink wins the crossing. On the reverse she cannot draw a new branch', () => {
  const lines = strokes()
  for (let c = 100; c < 154; c++) lines.draw(c, 37, level)
  for (let c = 141; c < 154; c++) lines.draw(c, 36, level)
  const { w, h, cast, land, walk } = field(def, 140, 37, {
    found: ['item:ink'],
    kept: { line: lines.text() },
  })
  const { line } = land.state
  assert.ok(cast('ink', 'up').hit)
  assert.equal(w.event, 'operate')
  assert.ok(line.has(141, 36, rising) && line.has(58, 36, falling))
  walk(':10 right:61 :30')
  assert.equal(h.y, down(36))
  const reverse = leave()
  reverse.walk('left:95 :65')
  const before = reverse.land.kept.line
  reverse.cast('ink', 'down')
  assert.equal(before, reverse.land.kept.line)
})

test('Dropping the chair directly over the book leaves the writing surface clear', () => {
  const { to, walk, use, thing, land, run } = blank(148, 37)
  use('chair')
  to(133.4)
  walk('down+jump:12 down:160 :90')
  to(117.5)
  walk('down+use :60')
  const { desk } = land.state
  assert.equal(desk.chair, thing('chair'))
  assert.equal(desk.chair.x, desk.x - 24)
  to(118.5)
  use('desk')
  run('', 55)
  assert.equal(desk.open, true)
})
