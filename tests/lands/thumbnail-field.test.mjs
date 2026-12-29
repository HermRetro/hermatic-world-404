import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/thumbnail/index.js'
import { missingStamp } from '../../src/lands/thumbnail/parts/stamps.js'
import { field } from '../helpers/field.mjs'

const gear = ['umbrella', 'handheld']
const tools = ['item:ink', 'item:flag', 'item:fork', 'item:key']
const lent = ['on:thumbnail/lent', 'on:thumbnail/kettle', 'thumbnail/stove']
const hill = (x, y, more = {}) => field(def, x, y, { found: [...tools, ...lent], gear, ...more })
const col = (h) => (h.x - def.at[0] - 8) / 16
const row = (h) => (h.y - def.at[1]) / 16
const wall = (w, x, y) =>
  w.plane.filled(def.at[0] + x * 16 + 8, def.at[1] + y * 16 - 9, def.at[1] + y * 16 - 8)

function atJetty() {
  const land = hill(198, 51)
  land.walk('use :60')
  assert.equal(land.w.carried?.name, 'lantern-1')
  land.to(191)
  land.walk('down+use:2 :72')
  assert.ok(!wall(land.w, 188, 51))
  return land
}

test('1. A hanging lantern answers a tuning fork. The little door goes away again', () => {
  const { cast, run, w, thing } = atJetty()
  run('right', 2)
  assert.ok(cast('fork').hit)
  run('', 140)
  assert.ok(thing('lantern-1-hook').has === thing('lantern-1'))
  assert.ok(wall(w, 188, 51))
})

test('1. The glass can also open the door from the outside', () => {
  const { run, walk, w, thing, cast } = hill(191, 51, { calm: true })
  run('left', 2)
  cast('lens')
  walk(':42 down+left:185 :50')
  assert.ok(w.kept(thing('jetty-door')))
})

test('2 and 5. An inked mat resists the lit lamp long enough to set glass and cross the bridge', () => {
  const { walk, run, w, h, to, thing, cast, has } = hill(133, 56)
  assert.ok(wall(w, 128, 54))
  walk('left:2 use :42')
  to(128)
  cast('ink')
  run('', 30)
  to(132)
  assert.ok(cast('bobbin').hit)
  run('', 130)
  assert.ok(!wall(w, 128, 54) && thing('lamp-c').lit)
  to(125)
  assert.ok(w.kept(thing('front-door')) && !has('bridge'))
  run('left', 2)
  assert.ok(cast('lens').hit)
  run('', 160)
  assert.ok(has('bridge'))
  to(109)
  run('', 2010)
  assert.ok(h.ground && wall(w, 128, 54) && !w.gear.tools.pocket.print)
})

test('3. A whistle turns the snail. A note stops it in the door just long enough', () => {
  const { run, cast, thing, walk, w } = hill(120.5, 74)
  const snail = thing('snail')
  run('left', 2)
  assert.ok(cast('flag').hit)
  walk(':720 right:3')
  assert.ok(snail.open)
  assert.ok(cast('fork').hit)
  const x = snail.x
  run('', 260)
  assert.equal(snail.x, x)
  walk('down+right:346 :50')
  assert.ok(w.kept(thing('snail-door')))
})

test('4. Gather the flock and call the kettle through the cliff, all the way back to the stove', () => {
  const { run, w, walk, to, cast, thing, has, use } = hill(171, 33, { found: tools })
  walk('use :130 right:2')
  assert.ok(cast('flag').hit)
  walk(':740 left:2')
  assert.ok(!thing('grazer-kettle').out)
  assert.ok(cast('bobbin').hit)
  run('', 120)
  const kettle = thing('grazer-kettle').out
  assert.equal(kettle?.what, 'kettle')
  to(col(kettle))
  walk('use :32 right:60 right+jump:63 right:80 :150')
  assert.ok(w.carried === kettle)
  to(191)
  assert.ok(wall(w, 188, 51))
  run('left', 2)
  cast('flag')
  run('', 30)
  assert.ok(kettle.until > w.time && !wall(w, 188, 51))
  walk('down+left:210 :450')
  assert.ok(w.kept(thing('jetty-door')) && kettle.until < w.time)
  to(163)
  to(144)
  assert.ok(w.carried === kettle)
  use('stove')
  run('', 450)
  assert.ok(has('kettle') && !w.carried)
  for (let n = 0; n < 20 && !has('lent'); n++) walk('use :120')
  assert.ok(has('lent'))
})

test('6. The delayed lamp lets her stand on the lip and send the moths below before she pulls again', () => {
  const { walk, run, thing, cast, w, h } = hill(104, 42)
  run('right', 2)
  assert.ok(cast('key').hit)
  walk('right:36 :888 left:3')
  assert.ok(!thing('lamp-a').lit && thing('lantern-2').cover > 0.9)
  assert.ok(cast('bobbin').hit)
  run('', 134)
  assert.ok(w.kept(thing('shaft')) && h.ground && row(h) === 56)
})

test('7. A print in the paper wall lets the same lantern make the trip both ways', () => {
  const { walk, cast, thing, to, w, h } = atJetty()
  walk('down+left:200 :55')
  assert.ok(w.kept(thing('jetty-door')))
  to(172)
  cast('ink')
  to(184)
  walk('right+jump:20 down+right:199 :30 use :12 down+left:215 :30 left:245 :10')
  assert.ok(w.carried === thing('lantern-1') && col(h) < 160)
  assert.ok(w.kept(thing('paper-wall')))
})

test('8. Wind the chain under the clock and race through the first wall before the lines change', () => {
  const { h, thing, w, run, walk, land, cast } = hill(134, 42)
  run('right')
  assert.ok(cast('key', 'up').hit)
  walk('right+jump:26 right:55')
  assert.ok(!land.state.shift && col(h) > 140)
  walk(':334 right+jump:40 right:80 :70')
  assert.ok(land.state.shift && w.kept(thing('plate')))
  run('', 2590)
  assert.equal(land.state.shift, 0)
  walk('use :100 right:102')
  assert.ok(col(h) > 155)
})

test('9. Carry the moths up the glass, put the lantern over the chimney, ring the bell and ride home', () => {
  const { run, walk, to, cast, w, h, thing, has } = hill(104, 42)
  run('right', 2)
  cast('key')
  run('', 923)
  cast('bobbin')
  run('', 45)
  to(99)
  run('', 260)
  to(104)
  walk('use :20')
  const lantern = thing('lantern-2')
  assert.ok(w.carried === lantern && lantern.cover > 0.9)
  function leap(goal) {
    const dir = goal > col(h) ? 'right' : 'left'
    const there = () => (dir === 'right' ? col(h) >= goal : col(h) <= goal)
    for (let n = 0; n < 36 && !there(); n++) {
      run(dir + '+jump', 36, there)
      run(dir, 14, there)
    }
    run('', 70)
    assert.ok(there(), 'on the way to ' + goal)
  }
  leap(88)
  leap(54)
  leap(46)
  to(49)
  walk('right+jump:60 right:33')
  leap(80)
  leap(95)
  to(94)
  walk('right:10 right+jump:60 right:30 :30')
  assert.ok(row(h) === 22 && lantern.cover > 0.9)
  to(109)
  walk('use :36 left:1')
  assert.ok(thing('cradle').has === lantern && cast('lens').hit)
  run('', 50)
  to(106)
  run('left', 2)
  assert.ok(cast('key').hit)
  walk(':660 right:2')
  assert.ok(thing('summit-ring').glass && !has('flue'))
  assert.ok(cast('fork').hit)
  run('', 850)
  assert.ok(has('flue') && !lantern.cover)
  walk('left:62 :680')
  assert.ok(h.ground === thing('big'))
  run('use')
  assert.ok(run('', 1700, () => w.found.has('on:road/home-thumbnail')))
})

test('10. Let both ink and light expire in the nook. Its own lamp always lets her out', () => {
  const { h, cast, run, walk, to, thing, w, use } = hill(156, 70)
  cast('ink')
  run('right', 12)
  cast('lens')
  walk(':24 right:34 right+jump:24 down+right:164 :12')
  to(168)
  assert.ok(w.kept(thing('contrary-door')))
  run('', 2010)
  assert.ok(!w.gear.tools.pocket.print && wall(w, 164, 69))
  use('nook-lamp')
  walk(':80 down+left:380 :120')
  assert.ok(col(h) < 155 && h.ground)
})

test('11. A fork reveals the missing view. The stone opens only on a completed album', () => {
  const { w, thing, run, cast, land } = hill(180, 32, { kept: { stamps: 'jlhc' } })
  const stone = thing('stone-block')
  assert.equal(missingStamp(stone, w), 'sky')
  run('right', 200)
  run('', 20)
  assert.ok(cast('fork').hit)
  assert.ok(stone.knocked > 0 && !w.kept(stone))
  const last = hill(180, 32, {
    kept: { ...land.kept, stamps: 'jlhcs' },
    found: [...w.found, 'on:thumbnail/stamps'],
  })
  last.run('', 180)
  assert.ok(last.w.kept(last.thing('stone-block')))
})

test('12. Put down the tin bird, hold the pocket key and let go on eye contact for the permanent glass', () => {
  const { w, walk, cast, thing, run, has } = hill(151, 56, { found: [...tools, 'item:sparrow'] })
  walk('use :20')
  assert.ok(has('perched') && !w.found.has('item:lens'))
  assert.ok(cast('key').hit)
  run('tool', 365)
  const bird = thing('sparrow')
  assert.equal(bird.head, 2)
  run('', 15)
  assert.equal(bird.does, 'hops')
  run('', 800)
  assert.ok(w.kept(bird) && w.found.has('item:lens'))
})

test('A fork can play all five racks by hand, in the dark, with a page left clear to read', () => {
  const { w, h, walk, run, to, cast, thing, has, land } = hill(143, 72)
  const tap = (n, number) => {
    assert.ok(cast('fork').hit)
    run('', 60)
    assert.equal(land.state.knocked.length, number)
    assert.ok(thing('rack-' + n).struck > w.time - 1)
  }
  run('left')
  tap(4, 1)
  to(135)
  tap(2, 2)
  to(141)
  walk('right+jump:24 right:28 :44 right+jump:15 :86')
  tap(5, 3)
  to(133)
  tap(1, 4)
  to(137)
  tap(3, 5)
  assert.ok(has('rack') && has('bottles'))
  assert.equal(w.target(h).it.name, 'page:crayon-4')
  run('use')
  assert.ok(w.found.has('page:crayon-4'))
})

test('The old ramp is still walkable from the jetty with the handheld selected', () => {
  const { run, h, cast } = hill(208, 50)
  // Wait for the other page to cover the first step.
  cast('handheld', '', 40)
  assert.ok(run('tool+left', 1500, () => col(h) < 188))
  run('', 60)
  assert.equal(row(h), 32)
})
