import assert from 'node:assert/strict'
import test from 'node:test'
import {field} from '../helpers/field.mjs'
import def from '../../src/lands/edge/index.js'
import {shoal} from '../../src/lands/edge/look/shoal.js'

const edge = (...args)=>field(def,...args)
const col = (it)=>(it.x-def.at[0]-8)/16
const ink=['item:ink']
const fork=['item:fork']

test('At the rim of the sunken road the fork reaches the triangle without stepping off',()=>{
 const {run,walk,thing,cast,h,w}=edge(49,34,{found:fork})
 walk(':560 right:20')
 assert.equal(h.ground,thing('doormat'))
 assert.ok(cast('fork').hit)
 run('',640)
 assert.equal(thing('doormat').mode,'home')
 assert.ok(w.found.has('edge/called'))
})

test('The fire has the nearer prompt. The spring in the triangle waits for the return jump',()=>{
 const {run,walk,to,w,h,cast,thing}=edge(49,34,{found:['item:key']})
 run('',560)
 to(57)
 assert.equal(w.target(h).it.name,'fire-1')
 assert.ok(cast('key').hit)
 walk('left:25 left+jump:52')
 assert.equal(h.ground,thing('doormat'))
 assert.equal(h.ground.mode,'lies')
 run('',890)
 assert.ok(w.found.has('edge/called'))
})

test('Ink under the left end keeps the falling floor banked left after she steps in',()=>{
 const {to,cast,w,h,walk,thing}=edge(62,45,{found:ink})
 to(64)
 cast('ink')
 walk(':16 right:6 :302')
 const floor=thing('swallows')
 assert.ok(floor.lean<-.78)
 assert.equal(w.gear.tools.pocket.print.floor,floor)
 walk('left+jump:90 :80')
 assert.ok(h.ground && col(h)<49 && w.found.has('edge/ledge'))
})

test('Tap the first ivory from a ledge, catch the second on a jump and run the rest',()=>{
 const {cast,walk,has,thing}=edge(50,65,{found:fork})
 assert.ok(cast('fork').hit)
 walk(':85 right:5 right+jump:47')
 assert.equal(thing('key-0').mode,'lies')
 assert.ok(!has('keys'))
 walk('right:132 :250')
 assert.ok(has('keys'))
 for(let n=0;n<8;n++)assert.equal(thing('key-'+n).mode,'lies')
})

test('Press ink through the slot, chase it down four flights, recall the floor and read Nell’s page',()=>{
 const {cast,run,walk,to,w,h,thing,use}=edge(70,22,{found:[...ink,...fork]})
 run('left',3)
 assert.ok(cast('ink','up').hit)
 assert.equal(w.gear.tools.pocket.print.floor,thing('guest'))
 walk(':40 down:4 :60')
 for(const c of [72,70,72,70]){to(c);walk('down:4 :60')}
 walk('left:26 left+jump:56 :50')
 assert.equal(h.ground,thing('guest'))
 assert.ok(cast('fork').hit)
 run('',750)
 assert.ok(w.found.has('edge/candle'))
 to(65.8)
 use('page:nell-8')
 assert.ok(w.found.has('page:nell-8'))
 assert.equal(col(thing('stone-horn')),63)
})

test('One pair of extra boots balances the post flight, then braces the stuck wedge',()=>{
 const {h,w,cast,walk,thing,to,has,use}=edge(89,56,{found:[...ink,'on:edge/hay']})
 to(92)
 cast('ink')
 walk('right:37 :1290')
 assert.equal(h.ground,thing('porch'))
 assert.ok(col(h)>112)
 to(116)
 cast('ink')
 walk(':4')
 use('wedge')
 assert.ok(!has('chute'),'two pairs in the same place give no purchase')
 to(115)
 use('wedge')
 walk(':190')
 assert.ok(has('chute'))
 to(117)
 assert.equal(w.target(h).label,'Slide')
 walk('use :350')
 use('page:cal-5')
 assert.ok(w.found.has('page:cal-5'))
})

test('Follow the goat to the hay, then whistle her back from the porch on the next visit',()=>{
 const game=edge(89,56,{found:['item:flag']})
 game.to(92)
 game.run('',2020)
 assert.ok(game.has('hay'))
 const {cast,thing,run}=edge(89,56,{found:[...game.w.found]})
 assert.ok(col(thing('wednesday'))>110)
 cast('flag')
 run('',420)
 assert.ok(thing('wednesday').asked && col(thing('wednesday'))<90)
})

test('A whistle when the first swallow alights keeps the whole flight on course',()=>{
 const {cast,thing,run,to,h}=edge(74,12,{found:['item:flag'],calm:true})
 to(81)
 const slab=thing('horn')
 run('',440)
 assert.equal(slab.riders.size,1)
 for(let n=0;n<3;n++){
   cast('flag')
   assert.equal(slab.riders.size,0)
   run('',300)
 }
 assert.ok(h.ground===slab && slab.mode==='lies' && col(h)>150)
})

test('Hand over chalk from the Horn. The plan needs both a model and the stranger’s hat',()=>{
 const game=edge(62,34,{found:ink})
 game.walk('use :10 right:195 :12 use :100 left:54 :1700')
 assert.equal(game.land.kept.hung,'h')
 const {cast,w,land,to,run,has}=edge(61,88,{found:[...game.w.found],kept:structuredClone(game.land.kept)})
 assert.ok(cast('ink').hit)
 assert.ok(has('hat'))
 to(65)
 assert.ok(cast('ink','up').hit)
 run('',80)
 assert.equal(land.state.stones,7)
 assert.ok(!has('bridge'))
 const unready=edge(65,88,{found:[...ink,'on:edge/hat']})
 assert.ok(!unready.cast('ink','up').hit && !unready.w.found.has('edge/plan'))
 const complete=edge(65,88,{found:[...w.found],kept:{hung:'hkpyc'}})
 assert.ok(complete.has('bridge'))
 assert.equal(complete.land.state.stones,11)
})

test('The five lights in the puddle answer glass, the grating answers a fork, and both fall still when she is free',()=>{
 for (const [c,tool] of [[162,'lens'],[164,'fork']]){
   const {cast,w,land,run}=edge(c,43,{found:['item:'+tool]})
   assert.ok(cast(tool).hit)
   assert.equal(land.state.sounded,w.time)
   run('',410)
   const view={ox:11950,oy:-740,W:720,H:390,w,land}
   const spots=[]
   const ctx={save(){},restore(){},globalAlpha:1, fillRect(x,y,width,height){ if(width===5 && height===5)spots.push(x)}}
   shoal(ctx,view)
   assert.equal(spots.length,5)
   w.set(land,'free',true)
   shoal(ctx,view)
   assert.equal(spots.length,5)
 }
})

test('The third old light answers her footsteps and the new page catches her there',()=>{
 const {cast,w,land,run,h,thing}=edge(94,34,{gear:['handheld']})
 cast('handheld','',60)
 assert.ok(run('right+tool',2000,()=>col(h)>183.7))
 assert.ok(h.old && land.state.sounded<=w.time)
 run('',680)
 assert.equal(h.ground,thing('holder'))
})

test('From the lens over the edge, down to Ori with his coat, out to the lamps and home again',()=>{
 const {has,w,cast,h,to,run,thing,use}=edge(85,34,{found:['item:lens','item:coat'],hour:18})
 run('left',3)
 assert.ok(cast('lens').hit)
 run('',480)
 assert.ok(has('strip') && !has('flies'))
 to(97.7)
 run('',180)
 to(121)
 use('ori')
 run('',710)
 assert.ok(has('flies'))
 to(116)
 use('glider')
 assert.ok(h.ride)
 run('',4580)
 assert.equal(thing('glider').at,'landing')
 assert.ok(w.found.has('edge/glider'))
 use('glider')
 run('',2530)
 assert.equal(h.ground,thing('house'))
})

test('A flag at an empty lit strip can call the pilot, but only after he can fly',()=>{
 const found=['item:flag','on:edge/strip']
 const cold=edge(209,26,{found})
 cold.cast('flag')
 assert.equal(cold.thing('glider').at,'house')
 const {cast,thing,run,w}=edge(209,26,{found:[...found,'on:edge/flies']})
 cast('flag')
 run('',3650)
 assert.equal(thing('glider').at,'landing')
 assert.ok(!w.found.has('edge/glider'),'the traveller has yet to make the flight')
})

test('Swing from the porch, come back by basket, sit out on the house and free the one below',()=>{
 const {thing,w,has,to,run,h,cast,walk}=edge(89,56,{gear:['cable'],found:['on:edge/hay']})
 const pin=thing('pin')
 to(95.6)
 run('',216)
 assert.ok(cast('cable','up').hit)
 const {cable}=w.gear.tools
 assert.equal(cable.hanging,pin)
 for(let i=0;i<2400&&cable.hanging===pin&&pin.halves<8;i++)
   run(h.vx > 8 ? 'right' : h.vx < -8 ? 'left' : h.x > pin.x ? 'left' : 'right')
 run('',740)
 assert.ok(h.ground && has('pin'))
 to(81)
 walk('use :720 right+jump:60')
 to(122,630)
 run('down',1800)
 assert.ok(!has('held') && thing('house').mode==='lies')
 walk('left:82 :1200')
 assert.ok(has('held') && has('free') && h.ground===thing('house'))
})
