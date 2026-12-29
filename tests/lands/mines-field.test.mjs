import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/mines/index.js'
import { field } from '../helpers/field.mjs'

const at = (...args) => field(def,...args)
const key = {found:['item:key']}
const fork = {found:['item:fork']}

test('An umbrella plays the repaired needles in order from the west, without touching the row', () => {
  const { cast, run, thing } = at(21,14,{gear:['umbrella'],found:['home:mines-1'],calm:true})
  assert.ok(cast('umbrella').hit)
  run('',100)
  assert.ok(thing('needles').rung.every((t,i,a)=> t>0 && (!i || t>a[i-1])))
  assert.ok(run('',420,()=>thing('shelf-frog').does==='bow'))
})

test('The gap opens in the order of the wave, even when she taps it from the other bank of the lift', () => {
  const {cast,run,thing}=at(20,14)
  assert.ok(cast().hit)
  const first=thing('leaf-gap-1')
  const last=thing('leaf-gap-3')
  assert.ok(run('',160,()=>first.open===1))
  assert.equal(last.open,0)
  assert.ok(run('',210,()=>last.open===1))
  run('',560)
  assert.equal(last.open,0)
})

test('She can leave a footprint on the sill on the way through. The noise of a run cannot close it then',()=>{
  const {cast,walk,thing,h,w}=at(30,36,{found:['item:ink']})
  walk('down:32 down+right:152 :20')
  const door=thing('shy-door')
  cast('ink')
  assert.ok(Math.abs(w.gear.tools.pocket.print.x-door.x)<18)
  walk('right:105 :30')
  assert.ok(h.x>door.x+100 && door.heard>0)
  assert.equal(door.shut,0)
})

test('She winds the low stump and waits on safe rock as the floor falls out',()=>{
  const {cast,to,run,has,h}=at(87,16,key)
  assert.ok(cast('key').hit)
  to(85)
  assert.ok(!has('slab'))
  run('',479)
  assert.ok(has('slab') && h.ground)
  assert.equal(h.y,def.at[1]+16*16)
})

test('Bring a high voice down from the landing. Both halves hear it from the stump on the same tick',()=>{
  const {cast,to,run,thing,has,w}=at(63,55,fork)
  cast('fork')
  assert.equal(w.gear.tools.pocket.pitch.sound.voice,'high')
  run('',120)
  to(57)
  cast('fork')
  assert.ok(!w.gear.tools.pocket.pitch)
  run('',180)
  assert.ok(has('canon'))
  const [low,high]=thing('twin-hall').lit
  assert.equal(low,high)
})

test('The felt offers just one action. A remote strike cannot get through it',()=>{
  const {thing,cast,use,w,h}=at(48,14,fork)
  const crystal=thing('una-crystal')
  assert.equal(thing('una-cushion').kind.prompt(thing('una-cushion'),w),null)
  assert.equal(w.target(h).label,'Lift')
  cast('fork')
  assert.ok(!w.gear.tools.pocket.pitch && crystal.rang<0)
  use('una-crystal')
  assert.equal(w.carried,thing('una-cushion'))
  assert.ok(!crystal.has)
  assert.equal(w.target(h).label,'Lay')
})

test('Waiting for the high voice among the hooks leaves the whole three seconds to catch the beetle',()=>{
  const {cast,to,run,thing,w,use}=at(59,14,key)
  to(75)
  cast('key')
  to(64.5)
  const beetle=thing('lamp-beetle')
  assert.ok(run('',450,()=>beetle.dark>w.time))
  use('lamp-beetle')
  assert.ok(w.carried===beetle)
})

test('Tug the semaphore before boarding and ride the upper branch on the first trip',()=>{
  const {cast,run,land,thing,h}=at(102,16,{found:['on:mines/slab']})
  assert.ok(cast('bobbin','up').hit)
  assert.equal(land.kept.points,0)
  run('',360)
  assert.equal(land.kept.points,1)
  run('use')
  assert.ok(run('',700,()=>!h.ride && h.x>land.left+138*16))
  assert.equal(thing('cart').on,1)
  assert.ok(h.y<=land.top+15*16)
})

test('A whistle coaxes the Old One out without a jump. Crawl over its back and take the bucket',()=>{
  const {cast,run,thing,has,h,w}=at(26,75,{found:['item:flag']})
  cast('flag')
  assert.ok(run('',800,()=>thing('old-one').mood==='waits'))
  assert.ok(has('hatch') && h.ground===thing('old-one'))
  run('down',30)
  assert.ok(run('down+left',800,()=>h.x<=def.at[0]+10*16+8))
  run('down+use')
  run('',260)
  assert.ok(w.found.has('on:mines/hatch'))
})

test('Wind the far voice of the work song, meet that wave on the trestle and strike twice',()=>{
  const {cast,to,run,has,thing}=at(76,44,key)
  to(78)
  cast('key')
  to(85)
  run('',365)
  run('use')
  to(89)
  run('use')
  run('',300)
  const {heard} = thing('ear')
  assert.ok(Math.max(...heard)-Math.min(...heard)<0.1)
  assert.ok(!has('heart'))
  run('',230)
  assert.ok(has('heart'))
})

test('The Canon also works with the first voice wound while she walks all the way to the east',()=>{
  const {cast,to,walk,has}=at(8,56,{found:['item:key','on:mines/canon']})
  cast('key')
  to(32)
  walk(':135 use :250')
  assert.ok(has('plug'))
})

test('In the pool she can carry the dry voice into the water and release both below the white line',()=>{
  const {cast,walk,run,thing,has}=at(127,46,fork)
  cast('fork')
  walk('right:59 down+right:19 down:85')
  assert.ok(cast('fork').hit)
  run('',180)
  assert.ok(thing('at/134,52').tide>0)
  assert.ok(has('grate'))
})

test('Join the two horns at a distance, then make the run from the lip above the hoist',()=>{
  const {cast,to,w,thing,h,run,has}=at(147,36,{gear:['cable']})
  cast('cable')
  to(152)
  cast('cable')
  assert.ok(w.gear.tools.cable.far(thing('horn-stump'))===thing('horn-stone'))
  to(128)
  run('use')
  assert.ok(run('right',700,()=>w.target(h)?.it.name==='at/156,35'))
  run('right+use')
  run('',300)
  assert.ok(has('wire'))
})

test('Three answers in wax from the bell on the sill',()=>{
  const {walk,thing,has}=at(125,68)
  walk('use :12 right:124 :20 use :780')
  assert.deepEqual(thing('first-row').dents.map(d=>d.voice),['low','middle','high'])
  assert.ok(has('ledger') && !has('cup'))
})

test('The watch pose on the ledge leaves a pattern for the lower strip',()=>{
  const {cast,land,run}=at(139,14,{found:['tape:nightwatch'],gear:['handheld'],settle:180})
  assert.ok(!land.kept.sawWatch)
  cast('handheld')
  run('',280)
  assert.ok(land.kept.sawWatch)
})

test('Carry felt from its own bed over both gallery breaks, turn back for the bell, climb and ring it',()=>{
  const {to,walk,use,w,thing,has}=at(29,66,{found:['on:mines/ledger']})
  walk('use :12')
  to(42)
  walk('right+jump:70 right:35')
  to(94,600)
  walk('right+jump:70 right:40')
  to(136,600)
  assert.ok(w.carried===thing('cushion'))
  use('cup-low')
  assert.ok(thing('cup-low').has===thing('cushion'))
  to(131)
  walk('left+jump:48 left:27 :36 use :12')
  assert.ok(w.carried===thing('hand-bell'))
  to(136)
  walk('right+jump:49 right:12 :42 right+jump:42 :72 use :780')
  assert.deepEqual(thing('second-row').dents.map(d=>d.voice),['middle','high'])
  assert.ok(has('cup'))
})

test('Even a fall at the first gap has a way up at the ore heap with the cushion still in hand',()=>{
  const {to,walk,use,w,thing,h}=at(29,66)
  walk('use :12 right:890')
  assert.ok(h.y>=def.at[1]+74*16)
  to(114)
  walk('jump:52 :40 jump:52 right:24 :16')
  assert.equal(h.y,def.at[1]+68*16)
  to(136)
  assert.ok(w.carried===thing('cushion'))
  use('cup-low')
  assert.ok(thing('cup-low').has===thing('cushion'))
})

test('Play the shape of the knocks on the boards with a thrown spindle',()=>{
  const {cast,run,has}=at(16,30)
  run('left',2)
  for(const pause of [83,47,83,531]) {
    assert.ok(cast().hit)
    run('',pause)
  }
  assert.ok(has('tuesday'))
})
