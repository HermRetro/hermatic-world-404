
import assert from 'node:assert/strict'
import test from 'node:test'
import { field } from '../helpers/field.mjs'
import burrows from '../../src/lands/burrows/index.js'

const at=(col,row,options={})=>field(burrows,col,row,options)
test('Mole End. Wait for the mouse to come back with company, without having to chase it',()=>{
  const {run,h,has,thing}=at(147,15)
  const x=h.x
  assert.ok(run('down',2400,()=>thing('guide').leads),'sniff')
  assert.ok(run('down',1500,()=>thing('guide').shown>0),'shown')
  assert.ok(run('down',1800,()=>has('square:burrows-1')),'company')
  assert.equal(x,h.x)
})

test('The clod can be drawn from the shovel onto the booth before going below to reclaim it',()=>{
  const {cast,run,thing,has}=at(37,44)
  assert.ok(cast().hit)
  assert.ok(run('',420,()=>has('bar')),String(thing('clod').x-thing('booth').x))
  assert.ok(run('',300,()=>thing('loan').has===thing('clod')))
})

test('Step onto the brass footboard, pull the switch from inside the bucket and stay on as the belt reverses',()=>{
  const {run,w,h,cast,thing,has}=at(136,36)
  assert.equal(w.target(h)?.label,'Climb in')
  run('use')
  run('',60)
  assert.equal(h.ground?.name,'lunch')
  assert.ok(cast().hit)
  assert.ok(has('round'))
  assert.ok(run('',1600,()=>has('earth')))
  assert.ok(run('',900,()=>!h.ride && thing('lunch').s>120))
  assert.ok(h.y<burrows.at[1]+28*16)
})

test('Knock before sending a parcel. Two roots emerge on opposite sides of the sleeper',()=>{
  for(const [col,name,far] of [[70,'short-root',45],[75,'pale-root',36]]){
    const {cast,run,w,thing}=at(col,10)
    assert.ok(cast().hit)
    const root=thing(name)
    assert.ok(root.echo)
    assert.equal(w.gaze?.x,burrows.at[0]+16*far+8)
    assert.ok(run('',480,()=>!root.echo))
    assert.ok(root.mouths[1].puffed>1)
    assert.equal(root.inside,null)
  }
})

test('A tug at the tub lofts water into the boot while it is still hanging',()=>{
  const {cast,thing,use,run,w}=at(19,30)
  const boot=thing('boot')
  assert.equal(boot.water,0)
  assert.ok(cast().hit)
  assert.ok(boot.water>0.9)
  run('right',90,()=>w.target(w.hero)?.it===boot)
  use('boot')
  assert.ok(w.carried===boot && boot.water>0.8)
})

test('A footprint can take her place on the plinth. The handheld is hers without the lift below',()=>{
 const {run,w,h,cast,use,thing,land}=at(8,53,{found:['item:ink','on:burrows/bar']})
 cast('ink')
 assert.ok(w.gear.tools.pocket.print)
 use('gear:handheld')
 assert.ok(run('',600,()=>thing('bell').had))
 assert.ok(w.gear.has('handheld'))
 assert.equal(land.kept.swap,'ink')
 assert.ok(!h.ride && !thing('bell').phase)
})

test('The moths follow a glint down the boards to the bright lamp with the lantern still on the bench',()=>{
 const {run,cast,thing,has,w}=at(130,52,{found:['item:lens']})
 run('left',2)
 cast('lens')
 run('',120)
 const moths=thing('moths')
 assert.ok(moths.goal,'wake them')
 run('right',2)
 cast('lens')
 assert.ok(run('',1200,()=>has('moths')),'settled at '+[moths.x,moths.y])
 assert.equal(w.carried,null)
 assert.ok(thing('spare-lantern'))
})

test('The small copper pot rests on the mayor. Lift it cleanly off his head',()=>{
 const {run,w,h,use,thing}=at(94,57,{settle:180})
 const hat=thing('pot-5'),mayor=thing('mayor')
 assert.ok(Math.abs(hat.y-mayor.y+20)<3,'hat '+[hat.x,hat.y,mayor.x,mayor.y])
 run('left',60,()=>w.target(h)?.it===hat)
 use('pot-5')
 assert.ok(w.carried===hat)
})

test('A wound brake holds the stone long enough for her to get into the old cage',()=>{
 const {cast,run,h,has,to,thing,use}=at(124,72,{found:['item:key','gear:handheld']})
 assert.ok(cast('key').hit)
 const tub=thing('tub-11')
 assert.ok(tub.brake>5)
 to(128.6)
 run("right",20)
 use('doorstop')
 to(124)
 use('tub-11')
 assert.equal(tub.has?.name,'doorstop')
 to(128)
 assert.equal(tub.part,0)
 run('use',1400,()=>tub.part===1)
 run('use',20)
 assert.ok(h.old && h.y<burrows.at[1]+66*16)
 run('',50)
 to(122)
 assert.ok(run('',120,()=>has('pantry')))
})

test('Thread catches the next drawer up without closing her foothold',()=>{
 const {thing,cast}=at(10,32)
 const box=thing('cabinet')
 const before=box.open.slice()
 const next=box.aim-8
 assert.ok(next>0)
 assert.ok(cast('bobbin','up').hit)
 before[next]=!before[next]
 assert.deepEqual(box.open,before)
})

test('All five voices from their own rooms. Down through the root, twice across the dam for the nurse’s pot',()=>{
 const {run,walk,to,use,has,land,w}=at(94,57,{settle:120})
 const order=()=>land.kept.pots.map(id=>id.slice(-1)||'_').join('')
 const upToSill=()=>walk('left+jump:60 :40 left+jump:54 left:130 :25 left+jump:27 :95')
 const leave=(col)=>{
   if(col)to(col)
   walk('down+use:3 :60')
   assert.equal(w.carried,null)
 }
 // The smallest voice comes off the mayor's head.
 walk('left:12')
 use('pot-5')
 walk(':20')
 to(76)
 walk('down:3 :130 left:165')
 upToSill()
 leave(47)
 for(const [from,n,col] of [[43,1,41.75],[47,5,43],[45,2,47],[49,3,45]]){
   to(from)
   use('pot-'+n)
   leave(col)
 }
 assert.equal(order(),'1532_')
 assert.ok(!has('kitchen'))
 // Up the east bank to Blanket and back over the bath.
 walk('right:95 right+jump:50 right:40 right+jump:42 right:90 right+jump:65 :40 right+jump:60 right:35 right+jump:65 right:50 right+jump:46 right:60 :25 right+jump:60 right:62')
 to(89.8)
 use('pot-4')
 walk(':10')
 to(73.5)
 walk('left:155')
 upToSill()
 leave()
 assert.equal(order(),'15324')
 to(46.2)
 assert.ok(run('',2400,()=>has('kitchen')))
})

test('An ajar drawer, two deliveries and a roof. Only the unused nine squares emerge',()=>{
 const {walk,run,to,cast,use,thing,w,land}=at(6.5,32,{settle:90})
 walk('use :15 right:115 right+jump:60 :40')
 assert.equal(w.carried?.sort,'bean')
 to(37)
 use()
 to(22.6)
 assert.equal(land.kept.beds[2],'b')
 cast()
 use('boot')
 to(37)
 assert.ok(w.carried.water>0.6)
 use()
 const bed=thing('bed-3')
 assert.ok(run('',1600,()=>bed.tail===9))
 assert.equal(bed.len,5)
 assert.equal(land.kept.beds[2],'B')
})

test('The fold of the umbrella can send a feather from Blanket into the sleeping root',()=>{
 const {use,walk,w,cast,run,thing,has,to}=at(98.5,72,{gear:['umbrella'],settle:90})
 use('feather')
 walk(':10')
 to(73.5)
 walk('left:155 left+jump:60 :40 left+jump:54 left:130 :25')
 to(53.9)
 walk('left:2 down:30')
 cast('umbrella','down')
 assert.equal(w.carried,null)
 assert.ok(run('',400,()=>thing('grey-root').inside?.load.what==='feather'))
 assert.ok(run('',2000,()=>has('sneeze')))
 assert.ok(run('',2400,()=>has('giant')))
})
