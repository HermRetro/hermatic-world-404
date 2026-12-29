import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/unfinished/index.js'
import { reaches } from '../../src/lands/kit/parts/instruments/flow.js'
import { field } from '../helpers/field.mjs'

const found = ['item:ink', 'item:flag', 'item:lens', 'item:key', 'item:fork', 'unfinished/dog']
const at = (x, y, kept = {}, more = {}) => field(def, x, y, { found, kept, ...more })
const floor = (a, row) => assert.equal(a.h.y, def.at[1] + row * 16)
const street = 'street-shelf'
const pots = [street, street, street, street]

test('The duck gives back the first pot. A gust traces a throw. That same pot reaches the rope.', () => {
  const a = at(8, 54, {}, { found: ['item:flag', 'gear:umbrella'] })
  a.use('pot-1')
  a.to(9)
  a.use('duck-lines')
  a.run('', 350)
  const duck = a.thing('duck')
  assert.ok(duck.real)
  const x = duck.x
  assert.ok(a.cast('flag').hit)
  a.run('', 60)
  assert.ok(duck.x < x)
  assert.ok(a.cast().hit)
  a.run('', 10)
  assert.equal(a.w.carried, a.thing('pot-1'))
  assert.ok(!duck.real)
  a.to(24)
  assert.equal(a.w.target(a.h), null)
  a.cast('umbrella')
  a.run('', 42)
  assert.ok(!a.thing('rope').real)
  a.walk('up:10 up+use:2 :260')
  assert.ok(a.thing('rope').real)
  assert.equal(a.land.kept.pots[0], '@rope')
  a.to(27)
  a.walk('up:240 right+jump:30 :60')
  a.to(28)
  floor(a, 45)
  a.use('folded')
  assert.ok(a.w.found.has('page:folded'))
})

test('From below the step is in reach of ink. From above thread can only pull on the return eye', () => {
  const low = at(61, 31)
  low.run('left', 2)
  assert.equal(low.cast().hit, false)
  assert.ok(low.cast('ink').hit)
  low.run('', 180)
  assert.ok(low.thing('stair').real)
  assert.equal(low.cast().hit, false)
  const a = at(59, 31, { pots: ['@stair', '', '', ''], fills: ['stair<stair'] }, { found: [] })
  a.walk('jump:95 jump:95 left+jump:30 :75')
  floor(a, 26)
  a.to(56)
  a.run('right', 2)
  a.run('', 10)
  assert.ok(a.cast().hit)
  a.run('', 30)
  assert.ok(a.w.found.has('unfinished/over-the-step'))
  assert.equal(a.w.carried, a.thing('pot-1'))
  assert.ok(!a.thing('stair').real)
})

test('Fix the mouse hole with the bottle and keep the loose pot. The door holds on the way in and on a reload', () => {
  const a = at(51, 54)
  a.use('pot-2')
  a.to(54)
  a.use('mouse-hole')
  a.run('', 180)
  assert.ok(a.cast('ink').hit)
  a.run('', 21)
  assert.equal(a.w.carried, a.thing('pot-2'))
  assert.equal(a.land.kept.pots[1], 'ink-shelf')
  assert.deepEqual(a.land.kept.good, ['mouse-hole'])
  a.walk('down+right:100 :10')
  assert.equal(a.w.target(a.h)?.label, 'Read')
  assert.ok(a.w.found.has('unfinished/mouse-house'))
  const b = at(54, 54, structuredClone(a.land.kept))
  assert.ok(b.thing('mouse-hole').real)
  assert.ok(!b.thing('mouse-hole').cup.has)
  assert.equal(b.cast('ink').hit, false)
  assert.ok(b.thing('mouse-hole').real)
  b.walk('down+right:100 :10')
  assert.ok(b.cast('fork').hit)
  assert.ok(b.thing('mouse').woken > 0)
})

test('The preview and the two real pours agree, down to the time it takes the paper dog to lie down', () => {
  const a = at(97, 54)
  const book = a.thing('bookcase')
  assert.ok(a.cast('lens').hit)
  assert.equal(a.land.state.proof.ring, book)
  assert.ok(reaches(book, a.w).leak)
  assert.ok(a.cast('ink').hit)
  a.run('', 180)
  assert.ok(!book.real && book.blot)
  assert.ok(!a.land.kept.good.includes('bookcase'))
  assert.ok(a.cast('flag').hit)
  assert.ok(reaches(book, a.w).leak)
  a.run('', 200)
  assert.equal(reaches(book, a.w).leak, null)
  assert.equal(a.thing('dog').plugs, 2)
  assert.ok(a.cast('ink').hit)
  a.run('', 180)
  assert.ok(book.real && a.thing('dog').wet)
  a.to(102)
  for (const y of [51, 48, 45]) {
    a.run('jump', 90)
    floor(a, y)
  }
  a.to(110)
  a.use('pot-3')
  assert.equal(a.w.carried, a.thing('pot-3'))
  assert.ok(a.w.found.has('unfinished/draught'))
})

test('The street lamp and street hole answer from separate places. The fourth pot comes back through the flap', () => {
  const a = at(157, 36, { pots: [street, street, street, ''], shelf: street })
  a.use('pot-2')
  a.to(161)
  a.use('lamp')
  a.run('', 185)
  assert.ok(!a.thing('manhole').real)
  assert.ok(a.cast('ink').hit)
  a.run('', 21)
  a.to(164)
  a.use('manhole')
  a.run('', 265)
  floor(a, 48)
  assert.ok(a.has('lamp') && a.thing('manhole').real)
  a.to(170)
  a.use('pot-4')
  a.walk('jump:20 :70 right+jump:59 :40')
  a.to(176)
  floor(a, 42)
  assert.ok(a.cast('bobbin', 'up').hit)
  a.walk(':50 right+jump:60 :60 left+jump:60 left:30 :60')
  floor(a, 36)
  assert.equal(a.w.carried, a.thing('pot-4'))
  assert.ok(a.w.found.has('unfinished/minded') && a.has('flap'))
})

test('A spring at the cupboard calls the eraser and keeps the two drawings linked long enough for a pour', () => {
  const a = at(126, 54)
  const cupboard = a.thing('cupboard')
  assert.deepEqual(
    reaches(cupboard, a.w).all.map((it) => it.name),
    ['cupboard'],
  )
  assert.ok(a.cast('key').hit)
  a.run('', 370)
  assert.ok(a.has('lid'))
  a.run('left')
  assert.ok(a.cast('lens').hit)
  assert.deepEqual(
    reaches(cupboard, a.w).all.map((it) => it.name),
    ['cupboard', 'hatch'],
  )
  assert.ok(a.cast('ink').hit)
  a.run('', 200)
  a.to(129)
  a.run('', 130)
  assert.ok(a.thing('hatch').real && a.w.found.has('unfinished/forgotten-ring'))
  assert.ok(a.h.y > def.at[1] + 56 * 16)
})

test('Whistle across the gap, climb the eight floors and pull the pin from the dome with thread', () => {
  const a = at(116, 36)
  assert.ok(a.cast('flag').hit)
  a.run('', 200)
  assert.equal(a.thing('dog').gap.of.name, 'tower-b')
  a.to(120)
  assert.ok(a.cast('ink').hit)
  a.run('', 180)
  a.to(119)
  for (const y of [33, 30, 27, 24, 21, 19, 16, 13]) {
    a.run('jump', 90)
    floor(a, y)
  }
  a.to(120)
  a.walk('right:4 right+jump:60 :40')
  a.to(124)
  floor(a, 10)
  assert.ok(a.cast('ink').hit)
  a.run('', 180)
  a.to(125)
  a.walk('jump:80 right+jump:60 :20')
  a.to(129)
  assert.equal(a.h.ground, a.thing('big'))
  assert.ok(a.cast().hit)
  a.run('', 210)
  assert.ok(a.has('pin') && a.thing('pin').lies)
  a.use('big')
  assert.ok(a.run('', 4800, () => a.w.found.has('on:road/home-unfinished')))
})

test('Each neighbour has their own lamp. Pour in any order, then take the empty seat', () => {
  const a = at(156, 36, { pots: [...pots], shelf: street }, { found: [] })
  const night = a.thing('supper')
  const rich = night.windows.filter((one) => one.forRing)
  assert.deepEqual(rich.map((p) => p.forRing).sort(), ['chair', 'lamp', 'somebody', 'table'])
  for (const { name, x, y } of night.rings) {
    assert.equal(night.x + x, a.thing(name).x)
    assert.equal(night.y + y, a.thing(name).y - 5)
  }
  const lit = []
  for (const trip of [
    [
      [168, 'somebody'],
      [161, 'lamp'],
    ],
    [
      [174, 'chair'],
      [172, 'table'],
    ],
  ]) {
    a.to(155)
    for (const label of ['Lift', 'Stack']) {
      assert.ok(a.run('right', 600, () => a.w.target(a.h)?.label === label))
      a.walk('use :40')
    }
    for (const [col, name] of trip) {
      a.to(col, 1200)
      a.use(name)
      a.run('', 180)
      lit.push(name)
      assert.deepEqual(
        rich
          .filter((p) => a.has(p.forRing))
          .map((p) => p.forRing)
          .sort(),
        lit.sort(),
      )
      assert.equal(night.shone, 0)
    }
  }
  a.to(174)
  assert.ok(a.run('down', 2500, () => a.w.found.has('item:ink')))
  assert.equal(night.shone, night.windows.length)
  const back = at(174, 36, structuredClone(a.land.kept), { found: [...a.w.found] })
  assert.equal(back.thing('supper').shone, night.shone)
})

test('A book, the bluff and the floor give the same ink three different pairs of legs', () => {
  for (const [x, y, legs] of [
    [92, 54, 0],
    [65, 34, 2],
    [88, 53, 1],
  ]) {
    const a = at(x, y, {}, x === 88 ? { upon: 'perspective' } : {})
    a.walk('left:1 :300 down:150')
    assert.ok(a.cast('lens', 'down').hit)
    a.run('down', 60)
    assert.ok(a.cast('ink', 'down').hit)
    a.run('', 250)
    assert.equal(a.thing('hound').legs, legs)
    assert.ok(a.has(['dog-lies', 'dog-short', 'dog-tall'][legs]))
    if (legs) {
      assert.ok(a.cast('flag').hit)
      assert.ok(a.thing('hound').stays)
    }
  }
})

test('The loose print gives the compasses a centre while she steps aside, then the real moon carries her', () => {
  const a = at(212, 34)
  assert.equal(a.cast('ink').hit, false)
  a.to(209)
  a.walk(':760 right:1')
  assert.ok(a.cast('ink').hit)
  a.walk(':180 right+jump:45 :60')
  assert.equal(a.h.ground, a.thing('moon'))
  a.walk('right:98 right+jump:50 :40')
  floor(a, 28)
  a.to(219)
  assert.ok(a.run('down', 2400, () => a.w.found.has('square:unfinished-2')))
})

test('Only a repaired wing takes ink. Ride from the margin to the nest and pull the high string', () => {
  const spill = at(27, 31)
  assert.ok(spill.cast('lens').hit)
  spill.cast('ink')
  spill.run('', 200)
  assert.ok(!spill.thing('bird').real)
  assert.ok(!spill.land.kept.good.includes('bird'))
  const a = at(27, 31, {}, { found: [...found, 'home:edge-3'] })
  assert.ok(a.cast('ink').hit)
  a.walk(':200 use :1750')
  floor(a, 6)
  assert.equal(a.w.target(a.h).it, a.thing('nest-string'))
  assert.ok(a.cast('bobbin', 'up').hit)
  a.run('', 400)
  assert.equal(a.thing('blind').seen, 1)
})

test('A wet paw seals the west tower, the dog the east. One pour opens the path to the loft desk', () => {
  const a = at(114, 36)
  a.walk('left:2')
  assert.ok(a.cast('ink').hit)
  a.run('', 210)
  assert.ok(a.thing('can').blot)
  a.to(116)
  assert.ok(a.cast('flag').hit)
  a.run('', 195)
  assert.ok(a.run('', 5400, () => a.has('foot')))
  a.to(105)
  assert.ok(a.thing('firm').firm)
  assert.ok(a.cast('lens').hit)
  assert.ok(a.cast('ink').hit)
  a.run('', 230)
  for (let i = 0; i < 6; i++) a.run('jump', 90)
  floor(a, 18)
  a.to(106)
  a.walk('right+jump:30 right:60')
  a.to(112)
  assert.ok(a.has('loft'))
  a.use('desk')
  assert.ok(a.w.paper)
})

test('The crown can take her weight while the key runs down on the stamp', () => {
  const a = at(70, 36)
  assert.ok(a.cast('ink').hit)
  a.walk(':200 down:380 jump:70')
  floor(a, 33)
  a.to(72)
  a.walk('right+jump:42 :55')
  floor(a, 30)
  assert.ok(a.cast('key').hit)
  assert.ok(!a.w.found.has('unfinished/stamp'))
  assert.ok(a.run('', 540, () => a.w.found.has('unfinished/stamp')))
})

test('The old lamp has two ends. Join them and disconnect them across the gallery', () => {
  const a = at(70, 54, {}, { gear: ['cable'] })
  assert.ok(a.cast('cable').hit)
  assert.ok(!a.has('unplugged'))
  a.to(77)
  a.run('right')
  assert.ok(a.cast('cable').hit)
  a.run('', 120)
  assert.ok(a.has('unplugged'))
  assert.ok(a.cast('cable').hit)
  a.run('', 30)
  assert.ok(!a.has('unplugged'))
})

test('Leaving in the first few frames of a pour keeps the matching pot and drawing together', () => {
  const a = at(51, 54)
  a.use('pot-2')
  a.to(54)
  a.use('mouse-hole')
  assert.equal(a.thing('mouse-hole').turn, 'in')
  const back = at(54, 54, structuredClone(a.land.kept))
  assert.ok(back.thing('mouse-hole').real)
  assert.equal(back.thing('mouse-hole').cup.has, back.thing('pot-2'))
  const b = at(70, 36)
  assert.ok(b.cast('ink').hit)
  const later = at(70, 36, structuredClone(b.land.kept))
  assert.ok(later.thing('tree').real)
  assert.ok(later.land.kept.good.includes('tree'))
})
