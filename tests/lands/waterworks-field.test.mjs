import assert from 'node:assert/strict'
import test from 'node:test'
import { field } from '../helpers/field.mjs'
import def from '../../src/lands/waterworks/index.js'

test('Pull the tap from the dry tub. Stand still and come up under the page',()=>{
  const {run,h,cast,thing,use}=field(def,30,16)
  run('left',1)
  run('',25)
  assert.ok(cast().hit)
  assert.equal(thing('tubs').goal,1)
  run('jump',38)
  assert.ok(run('',600,()=>h.y<def.at[1]+8*16))
  assert.ok(run('',260,()=>!!h.ground))
  assert.ok(h.y <= def.at[1]+8*16)
  use('page:kit-1')
})

test('The bath displaces water with a pair of ink prints or a real visitor reaching with the thread',()=>{
  for(const print of [false,true]){
    const {w,h,run,cast,thing,to,use,has}=field(def,75,36,{found:print?['item:ink']:[]})
    if(print) {
      cast('ink')
      to(79)
    }
    run(print?'':'down',210)
    assert.ok(thing('footbath').level>0.9)
    if(print) use()
    else assert.ok(cast().hit)
    assert.ok(has('cup'))
    assert.ok(!w.carried && h.ground)
  }
})

test('The catch stays in the plate until all the water arrives, including after another jump',()=>{
  const {w,run,thing,land,h}=field(def,172,56,{gear:['cable'],calm:true})
  const plate=thing('pump')
  assert.ok(!w.target(h))
  run('jump',40)
  assert.ok(run('',160,()=>plate.locked))
  run('',145)
  run('jump',40)
  run('',100)
  assert.equal(plate.how,'waits')
  assert.ok(plate.locked)
  assert.ok(run('',900,()=>!plate.locked))
  assert.equal(land.kept.b,1)
})

test('The eel will fall asleep to the fork from the step. Test the bulb on the way to the pump',()=>{
  const {cast,thing,to,run,land,w,h}=field(def,163,52,{gear:['cable'],found:['item:fork']})
  assert.ok(cast('fork').hit)
  assert.ok(run('',250,()=>land.kept.asleep))
  assert.ok(cast('cable').hit)
  const cable=w.gear.tools.cable
  const pot=thing('pot-pump')
  assert.ok(cable.holds(pot))
  to(169)
  assert.ok(run('',120,()=>!!h.ground))
  assert.ok(cast('cable').hit)
  run('',60)
  assert.ok(cable.far(pot)===thing('puddle-clamp'))
  assert.ok(thing('puddle').fed)
})

test('A sealed jar or a bare wire can never take a plug',()=>{
  const {cast,thing,w}=field(def,184,56,{gear:['cable'],found:['waterworks/jar-table']})
  assert.ok(!cast('cable').hit)
  assert.ok(!w.gear.tools.cable.holds(thing('puddle')))
})

test('The otter sits with her footprints if she gives it room',()=>{
  const {cast,run,to,thing,use,w}=field(def,177,74,{found:['item:ink'],kept:{w:0,b:1,otter:'w'}})
  const otter=thing('otter')
  cast('ink')
  to(173)
  assert.ok(run('',720,()=>!!otter.offered))
  to(178)
  use('gear:cable')
  assert.ok(w.gear.has('cable'))
})

test('Wind the up button, leave the hooked car, walk straight into the unplugged drain',()=>{
  const {cast,to,use,run,thing,has,w,h} = field(def,93,74,{
    kept:{b:2,n:0,w:1,t:3},
    found:['on:waterworks/lift','waterworks/lift','waterworks/jar-of-lift','item:key'],
  })
  use('call-74')
  const car=thing('lift')
  assert.ok(run('',2400,()=>car.y===def.at[1]+74*16&&!car.pace))
  to(97)
  use('hook')
  assert.ok(car.hooked)
  to(88)
  assert.ok(cast('key').hit)
  to(100)
  assert.ok(run('',2200,()=>has('drain')))
  assert.ok(!car.hooked && !car.strain)
  to(110)
  run('down+jump',2)
  assert.ok(run('',110,()=>h.y>def.at[1]+76*16))
})

test('A fork can pick the correct pipes out of a missed verse but cannot open the pipe',()=>{
  const {cast,run,thing,has} = field(def,119,36,{gear:['umbrella'],found:['item:fork']})
  assert.ok(cast('umbrella').hit)
  const organ=thing('organ')
  assert.ok(run('',920,()=>!!organ.heard))
  assert.deepEqual(organ.heard,[true,false,false,true])
  assert.ok(cast('fork').hit)
  assert.ok(organ.listen>0)
  assert.ok(!has('verse-1'))
})

test('The pine emerges on a distant strike and the square waits for a visit',()=>{
  const {cast,to,run,has,w}=field(def,167,15,{found:['item:fork']})
  assert.ok(cast('fork').hit)
  assert.ok(run('',330,()=>has('garden')))
  to(170)
  assert.ok(run('down',960,()=>w.found.has('square:waterworks-3')))
})

test('Draw a boat from the waterline, then reel it in',()=>{
  const {cast,run,thing,h}=field(def,92,46,{kept:{n:2},found:['item:ink']})
  run('up',240)
  assert.ok(cast('ink').hit)
  run('',360)
  const boat=thing('boat')
  assert.ok(!boat.gone && !boat.dry && !boat.over)
  const gap=Math.abs(h.x-boat.x)
  assert.ok(cast().hit)
  run('',36)
  assert.ok(Math.abs(h.x-boat.x)<gap)
})

test('A lens focuses the message in warm steam and leaves cold glass blank',()=>{
  for(const warm of [false,true]){
    const {cast,run,thing,w}=field(def,50,36,{found:['item:lens',...(warm?['on:clockwork/heat']:[])]})
    const mirror=thing('steam-writing')
    cast('lens','up')
    assert.equal(mirror.focus>0,warm)
    run('',420)
    assert.equal(w.kept(mirror),warm)
  }
})
