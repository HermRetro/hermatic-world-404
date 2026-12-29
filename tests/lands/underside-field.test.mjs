import assert from 'node:assert/strict'
import test from 'node:test'
import land from '../../src/lands/underside/index.js'
import { pots } from '../../src/lands/underside/look/garden.js'
import { field } from '../helpers/field.mjs'

const row = (h) => (h.y - land.at[1]) / 16
const col = (h) => (h.x - land.at[0] - 8) / 16
const over = { over: true }
const at = (x, y, more = {}) => field(land, x, y, {
  found: ['item:fork', 'item:flag', 'item:lens', 'item:key', 'item:ink'],
  ...more,
})

for (const calm of [false, true]) {
  test('Both ponds, the frightened stone and the shutter in one trip, reduced motion ' + calm, () => {
    const { h, w, land, run, thing, cast, walk, to } = at(24, 9, { ...over, calm })
    walk('right:50 right+down:90 right+jump:60 :30 left:3')
    assert.ok(!h.turned && h.ground)
    assert.ok(cast('flag').hit)
    run('', 60)
    to(43)
    run('left', 2)
    assert.ok(cast('lens').hit)
    assert.ok(land.state.rubbing > 0)
    walk(':36 down:860')
    assert.ok(thing('frog').below)
    assert.equal(thing('underside-1').mode, 'follow')
    assert.ok(run('right', 410, () => h.swimming))
    assert.ok(run('right+down', 220, () => h.turned))
    walk('left:100 left+jump:60 left:94 :414 left:75')
    assert.ok(w.found.has('home:underside-1'))
    assert.equal(thing('arch').open, 1)
    assert.ok(h.turned && col(h) < 32)
  })

  test('The school leaves the belly on a whistle, reduced motion ' + calm, () => {
    const { h, w, cast, walk, thing } = at(69, 52, { calm })
    cast('flag')
    assert.equal(thing('moonfish').summoned, w.time)
    walk(':60 jump:60 :60')
    assert.ok(h.turned && h.swimming)
    walk('right:189 :400')
    assert.ok(h.turned && h.ground && row(h) === 9)
  })

  test('Ren hears thread, a delayed key and a fork through the same bell, reduced motion ' + calm, () => {
    const { land, h, has, cast, run, to } = at(24, 18, { ...over, calm })
    assert.ok(cast('bobbin').hit)
    assert.equal(land.state.rings, 1)
    run('', 420)
    assert.equal(land.state.listens, 1)
    to(25.3)
    assert.ok(cast('key').hit)
    run('', 310)
    assert.equal(land.state.rings, 1)
    run('', 230)
    assert.equal(land.state.listens, 2)
    to(26)
    assert.ok(cast('fork').hit)
    assert.ok(has('door') && h.ride)
    run('', 650)
    assert.equal(land.state.ren, 'swing')
    assert.ok(h.turned && h.ground && row(h) === 9)
  })

  test('The duck shows the jump from the hatch, reduced motion ' + calm, () => {
    const { cast, thing, run, walk, h } = at(110, 14, { calm })
    run('left', 2)
    assert.ok(cast('flag').hit)
    run('', 120)
    assert.equal(thing('highdiver').stage, 0)
    walk('down:6 :60 right:108 :40')
    assert.ok(h.turned && h.ground && col(h) > 114 && row(h) === 38)
  })

  test('A gust through the falls, all five pots, then two jumps out, reduced motion ' + calm, () => {
    const { h, w, cast, to, thing, walk } = at(94.8, 9, { ...over, gear: ['umbrella'], calm })
    assert.ok(cast('umbrella').hit)
    assert.ok(thing('falls').gap)
    to(108)
    walk(':60 use :100 use :30')
    assert.equal(thing('falls').gap, 0)
    assert.ok(w.found.has('page:underside-slate3'))
    for (const [n, x] of pots.entries()) {
      to(x)
      assert.equal(w.target(h)?.it.name, 'name-' + n)
      if (n !== 2) continue
      assert.ok(cast('bobbin', 'up').hit)
      assert.equal(thing('watering-can').times, 1)
      walk(':30')
      assert.ok(cast('fork').hit)
      assert.equal(thing('glass-tapped').times, 1)
    }
    to(109)
    walk('left+jump:52 :30')
    assert.equal(row(h), 5)
    walk('left+jump:60 left:92 :60')
    assert.ok(!h.turned && h.ground && col(h) < 99)
  })
}

test('A late crossing is wet again. Water outside the gap keeps its turn.', () => {
  const { h, thing, cast, run } = at(95, 9, { ...over, gear: ['umbrella'] })
  const falls = thing('falls')
  assert.ok(cast('umbrella').hit)
  assert.ok(!falls.kind.wets(falls, falls.gust.y))
  assert.ok(falls.kind.wets(falls, falls.y - 8))
  run('', 180)
  run('right', 110)
  assert.ok(!h.turned && h.ground && row(h) === 14)
})

test('From either side of the bath, tap and pail have separate reaches and the water turns her over', () => {
  for (const over of [true, false]) {
    const side = over ? 'ceiling' : 'floor'
    const { h, w, use, to, walk, thing } = at(125, over ? 5 : 15, { over })
    use('tap-' + side)
    to(126)
    use('bucket-' + side)
    assert.equal(w.carried, thing('bucket-' + side))
    walk('up+use:2 down:210')
    assert.equal(!!h.turned, !over)
    assert.equal(row(h), over ? 15 : 5)
  }
})

test('The thread can hold the shower for the iron left upstairs, all the way to the ticket', () => {
  const { h, w, run, to, walk, cast, has, thing } = at(145, 14)
  const iron = thing('iron')
  to(147)
  run('use', 3)
  assert.equal(w.carried, iron)
  to(133)
  assert.ok(run('down', 200, () => h.turned))
  run('', 60)
  assert.ok(run('right+jump', 200, () => h.ground && col(h) > 136))
  to(142)
  walk('down:30 down+use:2 :60')
  assert.ok(iron.turned && !w.carried)
  to(152)
  walk(':120 left')
  assert.ok(cast('bobbin').hit && has('shower-off'))
  run('', 30)
  to(145)
  assert.ok(!h.turned && row(h) === 35)
  run('', 840)
  assert.ok(!has('shower-off'))
  to(152)
  run('', 120)
  to(142)
  walk(':60 use:3')
  assert.ok(!h.turned && w.carried === iron && iron.turned)
  to(134)
  walk(':200 left+jump:60')
  assert.ok(run('left', 200, () => col(h) < 125.1))
  walk(':200 jump:50 left+jump:80 :100')
  assert.equal(row(h), 29)
  to(122)
  run('use', 2)
  assert.ok(w.paper && w.found.has('page:ticket'))
})

test('The ticket leaves an impression. Pull the first two wheels, push the last one.', () => {
  const { w, h, to, cast, thing, walk } = at(150, 14, { found: ['item:ink', 'page:ticket'] })
  const desk = thing('drawers')
  assert.ok(cast('ink').hit && desk.stamped > w.time)
  walk(':40')
  for (const [n, x] of [152.25, 153.31, 154.38].entries()) {
    to(x)
    assert.equal(w.target(h)?.it.name, 'drawers-wheel-' + n)
    if (n === 2) walk('use :30')
    else {
      for (let j = 0; j <= n; j++) {
        assert.ok(cast('bobbin').hit)
        walk(':30')
      }
    }
  }
  assert.deepEqual(desk.digits, [9, 8, 1])
  assert.deepEqual(desk.rolled, desk.digits)
  to(150.25)
  walk('use :190 right:24')
  assert.ok(w.kept(desk) && w.found.has('odd:underside'))
  assert.ok(!cast('bobbin').hit)
  assert.ok(!at(150, 14).cast('ink').hit)
})

test('A fork echoes the shell once per tide, only after the tape, and the high water is still temporary', () => {
  const { h, w, land, thing, has, cast, walk } = at(123, 51, {
    gear: ['handheld'], found: ['tape:tide', 'item:fork'],
  })
  const shell = thing('shell')
  assert.ok(cast('fork').hit && !shell.goal)
  walk(':30 use:6 :580')
  assert.ok(has('tide') && land.state.high > 0 && land.state.high < 1)
  const before = shell.left
  assert.ok(cast('fork', 'down').hit)
  assert.ok(shell.left > before + 6.9)
  walk(':20')
  assert.ok(!cast('fork', 'down').hit)
  walk(':355 right:168 down:520')
  assert.equal(row(h), 48)
  assert.ok(w.found.has('square:underside-2') && !has('moon'))
  assert.equal(land.state.high, 1)
  walk(':1200 left:400 :640')
  assert.ok(!has('tide') && h.swimming)
  assert.equal(land.state.high, 0)
})

test('A second lens centers the extra star. Plain glass finds the same thing by hand.', () => {
  for (const lens of [true, false]) {
    const { h, land, cast, walk } = at(52, 34, { upon: 'lamp-boards', calm: lens })
    walk('left:3')
    if (lens) {
      assert.ok(cast('lens').hit)
      walk(':60')
    } else walk('use down:40')
    assert.equal(h.hold?.kind, 'glass')
    assert.ok(land.state.afterimage)
    walk('jump :36')
    assert.ok(!h.hold && land.state.afterimage)
  }
})

test('One continuous trip from the sunken stone past the hidden fire to the high moon', () => {
  const { h, w, land, thing, run, has, to, cast, walk } = at(104, 31, { ...over, gear: ['umbrella'] })
  const stone = thing('stone-1')
  const basket = thing('basket')
  const pail = thing('bucket-floor')
  run('', 30)
  assert.ok(run('left', 60, () => Math.abs(h.x - stone.x) < 3))
  assert.ok(run('down', 60, () => w.target(h)?.it === stone))
  walk('use:3 :60')
  assert.ok(w.carried === stone && stone.turned)
  assert.ok(run('left', 1200, () => col(h) < 86.5))
  run('', 400)
  to(86)
  walk('down+use:3 :60')
  assert.ok(!w.carried && stone.turned)
  to(126, 1500)
  run('use', 3)
  assert.ok(w.carried === pail)
  to(122)
  run('left+jump', 60)
  to(89, 1500)
  assert.ok(run('left+jump', 60, () => col(h) < 87.1))
  walk(':100 down+use:3 :45')
  assert.ok(pail.full && pail.turned)
  to(90.5)
  run('left', 2)
  assert.ok(cast('fork').hit)
  run('', 240)
  assert.ok(!pail.full && h.turned && !stone.turned)
  assert.equal(stone.under, basket)
  assert.equal(stone.seatX, -24, 'clear of the exit, as on reload')
  assert.equal(land.kept.stones, 1)
  assert.equal(basket.weightOn, 2)
  to(104)
  walk(':60 left:2')
  assert.ok(cast('umbrella').hit)
  to(90)
  walk('left+jump:55 left:20 :60')
  assert.equal(h.ground, basket)
  cast('ink')
  walk(':90 right:110 :60')
  assert.ok(row(h) === 22 && w.found.has('fire:underside-3'))
  assert.equal(basket.weightOn, 3)
  walk('down:362 :230')
  assert.ok(w.kept(thing('back-window')))
  assert.equal(land.state.hoist, 1)
  walk('left:60 :300')
  assert.ok(h.ground === basket && has('moon') && has('tide'))
})
