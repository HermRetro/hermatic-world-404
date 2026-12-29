import test from 'node:test'
import assert from 'node:assert/strict'
import def from '../../src/lands/still/index.js'
import { field } from '../helpers/field.mjs'

const found = ['item:key', 'item:ink', 'item:fork', 'item:lens', 'item:flag']
function at(x, y, t, kept = {}, more = {}) {
  return field(def, x, y, { found, kept: { t, ...kept }, ...more })
}

test('From the shaft she can push, pull or wind the tooth that moves the window next door', () => {
  const a = at(136, 33, 22.1)
  a.run('left', 2)
  assert.equal(a.cast().hit, true)
  a.run('', 245)
  assert.ok(Math.abs(a.land.kept.t - 20.1) < 0.04)
  a.to(134)
  const before = a.land.kept.t
  a.use('lip-wheel')
  a.run('', 240)
  assert.ok(Math.abs(a.land.kept.t - before - 2) < 0.02)
  const b = at(136, 33, 22.1)
  b.run('left', 2)
  assert.equal(b.cast('key').hit, true)
  b.run('', 350)
  assert.ok(b.land.kept.t < 22.2)
  b.run('', 270)
  assert.ok(b.land.kept.t > 24)
})

test('The fallen belfry rises to the Lip. She can jump out there and keep the repaired arch', () => {
  const a = at(120, 66, 36)
  a.walk('left+jump:34 left:39 :52')
  assert.equal(a.h.ground?.name, 'belfry')
  a.walk('down:589 :6 right:36 right+jump:9 right:57 :30')
  assert.ok(a.w.kept(a.thing('please-sit')))
  assert.equal(a.h.y, def.at[1] + 34 * 16)
})

test('Inside the closing wall the desk bell buys six landings of stillness, then she finishes the stairs', () => {
  const a = at(43.4, 66, 39)
  a.walk('down:1780 :10')
  assert.equal(a.land.kept.t, 0)
  assert.equal(a.cast('fork').hit, true)
  for (let n = 1; n <= 14; n++) {
    a.run('jump', 24)
    a.run('', 85, () => a.h.ground)
    assert.equal(a.h.y, def.at[1] + 16 * (66 - 3 * n))
    if (n === 6) assert.equal(a.land.kept.t, 0)
  }
  a.run('', 8)
  assert.ok(a.has('stairs') && a.land.kept.t > 1)
})

test('Across all nine stones with one note, a real pause on the last, and the seat on the Needle', () => {
  const a = at(54, 66, 22)
  assert.equal(a.cast('fork').hit, true)
  a.run('right', 90, () => a.h.x >= def.at[0] + 58.8 * 16)
  a.run('', 8)
  assert.equal(a.h.ground?.name, 'stone-1')
  for (let j = 2; j <= 9; j++) {
    if (j === 9) {
      a.run('down', 550, () => a.land.kept.t < 21.9)
      a.run('', 10)
    }
    const x = () => (j < 9 ? a.thing('stone-' + j).x : def.at[0] + 89.5 * 16)
    const reached = () => a.h.x >= x() - 3
    if (!a.run('right+jump', 45, reached)) a.run('right', 14, reached)
    a.run('', 90, () => !!a.h.ground)
    if (j === 3) assert.equal(a.land.kept.t, 22)
    if (j === 9) break
    assert.equal(a.h.ground?.name, 'stone-' + j)
    a.run('right', 15, () => a.h.x > x() + 10)
  }
  a.run('down', 180)
  assert.ok(a.has('needle'))
})

test('The bell responds across a floor. The fork can recover a missed stroke, never a silent door', () => {
  const a = at(35, 24, 0)
  a.run('left', 3)
  assert.equal(a.cast('fork').hit, true)
  assert.ok(a.land.kept.rung >= 0)
  const missed = at(137.4, 11, 32.8, { rung: 14 })
  missed.run('left')
  assert.equal(missed.has('ear'), false)
  assert.equal(missed.cast('fork').hit, true)
  missed.run('', 90)
  assert.ok(missed.has('ear'))
  missed.to(135)
  missed.use('plaster-ear')
  assert.ok(missed.w.kept(missed.thing('plaster-ear')))
  for (const rung of [-99, 14]) {
    const b = at(137.4, 11, 37, { rung })
    b.run('left')
    assert.equal(b.cast('fork').hit, false)
    assert.equal(b.has('ear'), false)
  }
})

test('From the roof she can hook the torn sheet in flight', () => {
  const a = at(76, 17, 20)
  assert.equal(a.h.ground?.name, 'belfry')
  assert.equal(a.cast().hit, true)
  assert.equal(a.w.paper?.id, 'page:still-column-four')
  assert.ok(a.w.found.has(a.w.paper.id))
})

test('The ring under the belfry takes the thread from the market. Its lodger comes when she sits', () => {
  const a = at(99, 66, 32.7)
  a.run('left', 2)
  assert.equal(a.w.target(a.h), null)
  assert.equal(a.cast('bobbin', 'up').hit, true)
  a.run('', 170)
  assert.ok(a.has('hatch'))
  a.run('down', 290)
  assert.ok(a.w.found.has('square:still-2'))
})

test('The cast plug can keep a strike across a save, power the tram and come free', () => {
  const gear = ['cable']
  const a = at(107, 32.5, 27.5, {}, { gear })
  assert.equal(a.h.ground?.name, 'belfry')
  assert.equal(a.cast('cable').hit, true)
  a.run('', 90)
  assert.ok(a.has('spark'))
  const b = at(133, 11, 36, {}, { gear, found: [...a.w.found] })
  assert.ok(b.has('spark'))
  b.run('left', 2)
  assert.equal(b.cast('cable').hit, true)
  b.run('', 98)
  assert.ok(b.has('tram'))
  assert.equal(b.w.gear.tools.cable.holds(b.thing('tram-socket')), false)
})

test('She can leave the Regulator winding, but still needs real support under the mountain', () => {
  for (const hers of ['', 'chair,600,560']) {
    const a = at(30, 45, 7, { hers })
    assert.ok(a.cast('key').hit)
    a.run('', 5)
    a.to(29)
    a.run('', 1310)
    assert.equal(a.has('carillon'), !!hers)
    assert.equal(a.land.kept.turns, hers ? 14 : 0)
    if (hers) assert.equal(a.land.state.stuck?.by, a.thing('chair'))
    else assert.equal(a.thing('workshop').away, true)
  }
})

test('The model raises the distant towers when pulled. They fall again even if she leaves', () => {
  const a = at(104, 5, 27.5)
  a.run('left', 3)
  assert.ok(a.cast().hit)
  a.run('', 110)
  assert.ok(a.w.kept(a.thing('model')))
  assert.ok(a.land.state.whole > 8)
  a.walk('right:75')
  assert.equal(a.w.paper?.id, 'page:still-column-four')
  const paused = a.land.state.whole
  a.run('', 180)
  assert.equal(a.land.state.whole, paused)
  a.walk('jump :1200')
  assert.equal(a.h.ground?.name, 'belfry')
  assert.equal(a.land.state.whole, 0)
})

test('Glass shows where the sixth seat belongs and cannot count as sitting', () => {
  const a = at(28, 35, 1)
  assert.ok(a.cast('lens').hit)
  assert.ok(a.thing('sixth').seen > 0)
  a.to(31)
  a.run('down', 610)
  assert.equal(a.land.kept.t, 0)
  assert.equal(a.has('chair'), false)
})

test('Each bottle answers on its own. The last one still brings a toast from the window', () => {
  const a = at(11.25, 74, -5)
  for (let i = 0; i < 8; i++) {
    if (i) a.to(11.25 + i)
    a.use('bottle-' + i)
    if (i < 7) assert.equal(a.land.state.glass, i)
  }
  assert.ok(a.w.kept(a.thing('bottle-7')))
  a.run('', 200)
  assert.equal(a.thing('bottle-7').answered, a.land.state.toast)
})

test('A wet print can break the fall of the teacup only beneath its landing', () => {
  for (const col of [34, 32, 35]) {
    const a = at(col, 35, 7.6)
    a.cast('ink')
    assert.ok(a.w.gear.tools.pocket.print)
    a.to(41)
    a.to(32)
    assert.ok(a.land.kept.t > 8.5)
    assert.equal(a.has('cup'), col === 34)
    if (col === 34) {
      const again = at(130, 66, 36, {}, { found: [...a.w.found] })
      assert.ok(again.has('cup'))
    }
  }
})

test('In the Watch Room the key lets her sit and watch the fall go forwards', () => {
  const a = at(3, 24, 17, {}, { found: [...found, 'page:still-cushion'] })
  a.run('left')
  assert.equal(a.cast('key').hit, true)
  a.run('', 396)
  assert.ok(a.thing('cushion').ticks)
  a.run('down', 370)
  assert.ok(a.w.gaze && a.land.kept.t > 19)
})

test('She can signal a dove in flight, and knock across the missing bridge', () => {
  const a = at(17, 35, 5.35)
  assert.ok(a.cast('flag', 'up').hit)
  assert.ok(a.thing('dove-1').called > 0)
  const b = at(16, 35, 22)
  b.walk('right:18 right+jump:8 right:19')
  assert.ok(b.cast().hit)
  assert.ok(b.thing('air-door').real > 0)
})

test('The saucer rests on the chair seat, the barrel lid or the spines of the sleeping hedgehog', () => {
  for (const [name, height] of [
    ['chair', 11],
    ['barrel', 20],
    ['hatbox', 14],
  ]) {
    const a = at(28, 35, 8, { hers: name + ',552,560' })
    a.walk('right:55 left:75')
    assert.ok(a.has('cup'))
    const cup = a.thing('cup')
    const base = a.thing(name)
    const marks = []
    cup.kind.paint(cup, { d: (...mark) => marks.push(mark) }, a.w, a.w.time)
    const [, x, y, width] = marks.find(([, , , width, height]) => width === 10 && height === 2)
    assert.ok(x + width / 2 >= base.x - base.w / 2 && x + width / 2 <= base.x + base.w / 2)
    assert.equal(y + 1, base.y - height)
  }
})
