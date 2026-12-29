import assert from 'node:assert/strict'
import test from 'node:test'
import { field } from '../helpers/field.mjs'
import def from '../../src/lands/overflow/index.js'

const start = (...args) => field(def, ...args)
const col = (it) => (it.x - def.at[0] - 8) / 16
const row = (it) => (it.y - def.at[1]) / 16

test('Three · two pulls and a wound spring get her through the trap, also in calm', () => {
  for (const calm of [false, true]) {
    const { h, run, thing, cast, to } = start(96, 55, { found: ['item:key'], calm })
    to(93)
    const flap = thing('three')
    assert.ok(cast('bobbin', 'down').hit)
    run('', 36)
    assert.equal(flap.digits, '2')
    assert.ok(cast('key', 'down').hit)
    run('', 29)
    assert.ok(cast('bobbin', 'down').hit)
    run('', 310)
    assert.equal(flap.digits, '1')
    assert.ok(run('', 180, () => h.swimming))
    assert.equal(flap.digits, '0')
  }
})

test('Every landing spot on the heap is close enough to coax the missing corner back', () => {
  for (const c of [95, 96, 97, 98, 98.5, 99, 100, 101, 102, 103]) {
    const { w, run } = start(c, 53)
    assert.ok(run('down', 1200, () => w.found.has('square:overflow-1')), 'column ' + c)
  }
})

test('The Hundred · from the lip, tug the solid pin beyond the two holes, then cross', () => {
  const { h, run, thing, cast, to, walk } = start(82, 51)
  to(80.5)
  assert.ok(cast('bobbin', 'down').hit)
  run('', 60)
  assert.equal(thing('hundred').digits, '099')
  assert.equal(h.ground.name, 'hundred')
  walk('left:55 left+jump:42 left:30 :30')
  assert.ok(h.ground && col(h) < 68 && row(h) === 51)
})

test('The word picture, pencil, hatch and quill have separate places to stand', () => {
  const { h, w, cast, run, land, to } = start(28, 36, {
    kept: { word: 'home' }, found: ['item:ink', 'item:lens'],
  })
  const target = () => w.target(h)?.it.name
  assert.equal(target(), 'pencil')
  assert.ok(cast('ink', 'up').hit)
  run('', 48)
  assert.equal(land.kept.carbon, 'snail')
  assert.equal(land.kept.word, 'home')
  to(30.5)
  assert.equal(target(), 'word-snail')
  assert.ok(cast('lens', 'up').hit)
  run('', 35)
  assert.equal(land.kept.word, 'snail')
  to(35)
  assert.equal(target(), 'hatch')
  to(41)
  assert.equal(target(), 'quill')
})

test('Boxes to Fields · climb, refuse the last question, reel in the dot and carry it up', () => {
  const { h, w, land, to, run, walk, cast } = start(162, 56, {
    kept: { word: 'snail' }, found: ['item:ink'],
  })
  walk('right+jump:40 right:24 :29')
  for (let n = 0; n < 7; n++) {
    to(169.37 + n * 3)
    assert.equal(h.ground?.name, 'box-' + n)
    assert.ok(cast('bobbin', 'down').hit)
    run('', 48)
    if (n === 2) {
      assert.ok(cast('ink', 'down').hit)
      run('', 36)
      assert.equal(land.kept.carbon, 'is')
      assert.equal(land.kept.word, 'snail')
    }
  }
  to(186.5)
  run('left', 2)
  assert.equal(w.target(h)?.label, 'Cancel')
  cast('bobbin', 'down')
  run('', 54)
  assert.ok(w.found.has('overflow/box-0'))
  to(185)
  walk('left+jump:39 left:12 :49 right:73 :30')
  assert.equal(h.ground?.name, 'second-field')
  assert.ok(cast().hit)
  walk(':24 use :30 right:32 right+jump:25 :55 right+jump:40 right:20 :48')
  assert.equal(w.carried?.what, 'dot')
  assert.equal(row(h), 31)
  to(195)
  assert.ok(w.found.has('overflow/ledge-cord'))
})

test('The second post turns over a saved copy and the same climb works by hand in calm', () => {
  const { h, w, land, cast, walk } = start(181, 36, {
    kept: { carbon: 'snail' }, found: ['item:ink'], calm: true,
  })
  assert.ok(cast('ink').hit)
  assert.equal(land.kept.word, 'snail')
  assert.equal(land.kept.carbon, 'hello')
  walk(':25 right:115 use :18 right:22 right+jump:27 :55 right+jump:45 right:20 :49 left:21 :370')
  assert.ok(h.ground && row(h) === 31 && w.carried?.what === 'dot')
  assert.ok(w.found.has('overflow/ledge-cord'))
})

test('The scroll · walk from the left rim, climb the rule, catch a notch and lift a floorboard', () => {
  for (const calm of [false, true]) {
    const { h, w, run, walk, to, cast, thing, has, land } = start(207, 31, { calm })
    walk('right+jump:40 right:120 :40 right+jump:40 right:17 :52')
    walk('right+jump:40 right:51 :51 right+jump:40 right:15 :34 jump:40 :42 right+jump:40 right:12 :42')
    const bar = thing('bar')
    assert.equal(h.ground?.name, 'bar')
    to(233)
    assert.ok(run('', 520, () => bar.s >= 151))
    assert.ok(cast('bobbin', 'down').hit)
    walk(':100 left+jump:32 left:43 left+jump:30 left:29 :42 down:820')
    assert.equal(bar.s, 160)
    assert.ok(land.kept.pinned)
    assert.equal(w.target(h)?.it.name, 'loose-board')
    assert.equal(w.found.has('square:overflow-5'), false)
    run('', 14)
    assert.ok(cast('bobbin', 'down').hit)
    run('', 32)
    assert.ok(has('board'))
    assert.ok(run('down', 820, () => w.found.has('square:overflow-5')))
    const later = start(207, 31, { kept: structuredClone(land.kept), found: [...w.found] })
    later.run('', 360)
    assert.equal(later.thing('bar').s, 160)
  }
})

test('The tally · one half from above, the other from the cellar, through the door to the word', () => {
  const { h, thing, run, to, cast, has, land, use } = start(72, 67, {
    kept: { counter: '0004.04', counts: true }, found: ['home:overflow-1'],
  })
  to(62)
  for (let i = 0; i < 4; i++) {
    assert.ok(cast('bobbin', 'down').hit)
    run('', 42)
  }
  assert.equal(thing('great').digits, '000400')
  assert.ok(land.kept.divided)
  to(56)
  assert.equal(row(h), 76)
  for (let i = 0; i < 4; i++) {
    assert.ok(cast('bobbin', 'up').hit)
    run('', 42)
  }
  assert.equal(thing('great').digits, '000000')
  assert.ok(run('', 168, () => has('nobody')))
  assert.equal(land.kept.gold, false)
  to(37)
  use('word-nobody')
  assert.equal(land.kept.word, 'nobody')
})

test('Address · read the teeth through the lens, turn the slip twice and open the map', () => {
  const { thing, cast, run, use, has, land } = start(79, 26, {
    kept: { address: 'nobody', word: 'home', carbon: 'is' }, found: ['item:lens', 'item:ink'],
  })
  assert.ok(cast('lens').hit)
  assert.ok(thing('address').lamp > 0)
  run('', 44)
  for (const word of ['is', 'home']) {
    assert.ok(cast('ink').hit)
    run('', 36)
    assert.equal(land.kept.word, word)
    use('key-enter')
    run('', 460)
  }
  assert.equal(land.kept.address, 'nobody is home')
  assert.ok(has('map'))
})
