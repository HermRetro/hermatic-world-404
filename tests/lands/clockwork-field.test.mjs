import test from 'node:test'
import assert from 'node:assert/strict'
import def from '../../src/lands/clockwork/index.js'
import {field} from '../helpers/field.mjs'

const at=(...args)=>field(def,...args)
const ink={found:['item:ink']}

test('One wheel at two doors. Ink drives the gate while she carries its model across the lift well',()=>{
  const {use,to,cast,run,walk,has,thing,w}=at(41,36,ink)
  use('wheel-a')
  to(46)
  cast('ink')
  to(43)
  run('',610)
  assert.ok(has('gate'))
  assert.equal(w.carried,thing('wheel-a'))
  to(57)
  walk('right+jump:52')
  to(68)
  use('bow-1')
  to(69)
  use('pin-b')
  to(69.8)
  use('bow-2')
  to(71)
  use('pin-c')
  to(71.7)
  use('bow-3')
  run('',480)
  assert.ok(has('lift'))
  assert.equal(thing('bow-1').has,thing('wheel-a'))
})

test('At the counter the thread works in both directions. Let the drummer wind down before asking for the key',()=>{
  const {cast,to,use,run,w,thing}=at(191,36)
  assert.ok(cast().hit)
  assert.equal(w.carried,thing('wheel-w'))
  run('',1450)
  to(194)
  assert.ok(cast().hit)
  assert.equal(w.carried,null)
  run('',55)
  to(188)
  use('drummer')
  assert.ok(w.found.has('item:key'))
  assert.ok(cast('key').hit)
  assert.ok(thing('drummer').wound>0)
})

test('A sitting impression from the parlour keeps the shutter turning after she has walked away',()=>{
  const {use,to,cast,run,walk,has,thing}=at(45,52,ink)
  use('pin-k')
  to(36)
  walk('left+jump:77 left:40 :30')
  to(27)
  run('down',175)
  assert.ok(thing('shutter').part>0 && !has('cold'))
  cast('ink','down')
  run('down',30)
  to(25)
  run('',470)
  assert.equal(thing('shutter').part,1)
  assert.ok(has('cold'))
})

test('The ribbon between the pinions is in reach from inside the rim of the treadwheel',()=>{
  const {to,use,run,cast,w,thing,has}=at(104,38)
  cast()
  assert.equal(w.carried,thing('wheel-m'))
  run('',20)
  to(102)
  use('treadwheel')
  run('right',440)
  assert.ok(has('hour'))
})

test('Jack comes out in four turns. Copy the wheel on the first pin and put the real one on the other',()=>{
  const {use,to,cast,run,has,thing,w}=at(45,52,{...ink,calm:true})
  use('pin-k')
  to(44)
  cast('ink')
  run('',14)
  to(46)
  use('low-2')
  to(48)
  assert.equal(thing('low-1').has,null)
  for (const quarter of [0,3,2,1]){
    assert.ok(cast().hit)
    run('',370)
    assert.equal(thing('parlour').quarter,quarter)
  }
  run('',600)
  assert.ok(has('jack') && !thing('jack').caged)
  assert.equal(w.gear.tools.pocket.print,null)
})

test('From the chair there is a grip on the fourth blind. It retires after three pulls',()=>{
  const {cast,run,thing,w,h}=at(198.25,52)
  for(let n=0;n<3;n++) {
    assert.ok(cast().hit)
    run('',45)
  }
  assert.equal(thing('fourth-blind').pulls,3)
  assert.equal(w.target(h)?.it.name,'chair-four')
})

test('Leave a footprint as a sentry, go past the rank and keep the Night Watch playing',()=>{
  const {cast,run,to,has}=at(184,36,{found:['item:ink','tape:nightwatch'],gear:['handheld']})
  cast('ink')
  run('',15)
  to(174)
  run('',40)
  cast('handheld')
  to(186)
  run('',188)
  for(let i=0;i<3;i++) {
    cast('handheld')
    run('',325)
  }
  assert.ok(has('blind'))
})

test('Blow over the refilled mould, once winter has reached the gallery',()=>{
  const {cast,run,walk,to,thing,w}=at(25,56,{found:['on:clockwork/cold'],gear:['umbrella']})
  run('left',2)
  assert.ok(cast().hit)
  assert.equal(w.carried.tone,'ice')
  walk(':15 right:30 use :50')
  to(24)
  walk('left :85')
  assert.ok(thing('tray').hard<0.5)
  cast('umbrella')
  run('',175)
  assert.equal(thing('tray').hard,1)
})

test('A low wet axle frees her hands to record the reverse side of the barrel',()=>{
  const {cast,use,walk,to,run,w}=at(161,76,{...ink,gear:['handheld']})
  use('wheel-n')
  to(168)
  run('down',180)
  cast('ink','down')
  run('down',60)
  to(172)
  walk('use :75')
  to(180.5)
  walk('down:180 down+use:200')
  assert.ok(w.found.has('recorded:tune:clockwork/tune-back'))
})

test('The little door answers the bobbin by showing its hour. A knock admits nobody',()=>{
  const {cast,run,has,thing}=at(131,38)
  assert.ok(cast().hit)
  run('',100)
  assert.ok(thing('green-door').knocked>0)
  assert.equal(thing('green-door').ajar,0)
  assert.ok(!has('four'))
})

test('The box hears the reverse side from the bag. Then a turn of the key sets both dancers free',()=>{
  const {cast,to,run,has}=at(189,30,{gear:['handheld'],found:['recorded:tune:clockwork/tune-back','item:key']})
  cast('handheld')
  run('',700)
  assert.ok(has('played'))
  to(192)
  assert.ok(cast('key').hit)
  run('',1670)
  assert.ok(has('ballroom'))
})

test('Wind the clapper at ten strokes and go. Its three-second fuse adds the thirteenth stroke',()=>{
  const {cast,w,thing,run,has}=at(147,18,{found:['item:key'],calm:true})
  w.sky.setHour(11.98)
  assert.ok(run('',1800,()=>thing('bell').lit===10))
  assert.ok(cast('key','up').hit)
  run('right',23)
  run('',390)
  assert.ok(has('thirteen'))
})

test('The sill has snow even on a clear day. Three gusts can sweep it into the tray',()=>{
  const {cast,run,has}=at(177,18,{gear:['umbrella']})
  for(let n=0;n<3;n++){
    assert.ok(!has('snow-door'))
    cast('umbrella')
    run('',155)
  }
  assert.ok(has('snow-door'))
})

test('Ring downstairs at three to preview the missing fourth voice. The drum stays put until the real hour',()=>{
  const {w,run,land,thing,use}=at(170,52)
  w.sky.setHour(14.98)
  assert.ok(run('',600,()=>w.sky.struck===15))
  run('',430)
  use('bell-push')
  assert.ok(land.state.rehearsal>w.time)
  assert.equal(thing('bird').silent,true)
  assert.equal(thing('cuckoo').quarter,3)
  run('',411)
  assert.ok(land.state.rehearsal<w.time)
  w.sky.setHour(15.98)
  assert.ok(run('',600,()=>w.sky.struck===16))
  run('',400)
  assert.equal(thing('cuckoo').quarter,0)
})
