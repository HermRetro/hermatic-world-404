import assert from 'node:assert/strict'
import test from 'node:test'
import { field } from '../helpers/field.mjs'
import def from '../../src/lands/sleeper/index.js'
import { around, hookOf, lineOf, printed, stepLine, wide } from '../../src/lands/sleeper/line.js'
import { deckOf, doubt } from '../../src/lands/sleeper/parts/wanting.js'

const train=(...args)=>field(def,...args)
const col=it=>(it.x-def.at[0]-8)/16
const umbrella=['umbrella']

// Begin with a particular window view, as if the player arrived here a
// little earlier or later. All subsequent changes go through play.
function view(game,letter,column,still=false) {
  const {land,run}=game
  const line=lineOf(land)
  line.phi=wide*hookOf(land,letter)+6400-column*16
  if (still) Object.assign(line,{rest:line.phi,speed:0})
  run('',2)
}

test('The bobbin reaches the red handle over the desk. The key leaves time to walk away',()=>{
  for (const tool of ['bobbin','key']) {
    const {land,has,cast,run}=train(tool==='bobbin'?26:29,28,{found:['item:key']})
    assert.ok(cast(tool,'up').hit)
    if (tool==='key') {
      run('',346)
      assert.equal(lineOf(land).rest,null)
    }
    run('',220)
    assert.ok(has('barrier'))
  }
})

test('Three passengers get their hats on the way over the bass',()=>{
  const {thing,cast,walk,to,run,has}=train(53,28,{gear:umbrella})
  cast('umbrella')
  assert.equal(thing('hat-of-burl').phase,'tips')
  walk(':145 left:2')
  cast()
  assert.equal(thing('hat-of-sheep').phase,'tips')
  walk(':140 right+jump:3')
  to(64)
  run('right+jump',60)
  to(71)
  cast()
  assert.equal(thing('hat-of-pipkin').phase,'tips')
  run('',150)
  assert.ok(has('hats'))
})

test('A jam cannot be reeled apart from the wrong side',()=>{
  const {cast,has}=train(278,34)
  cast()
  assert.ok(!has('gangway'))
})

test('Hail the moving bench from the roof, board it, ride below the train and open the cab',()=>{
  const game=train(51,20,{found:['item:flag']})
  const {land,h,cast,has,run,walk,to,use}=game
  view(game,'h',37)
  run('',10)
  assert.ok(cast('flag','up').hit)
  walk(':15 right+jump:16 jump:18 :51')
  assert.equal(lineOf(land).speed,42)
  assert.equal(h.ground?.name,'halt-deck')
  use('halt-bench')
  assert.ok(run('',2600,()=>!!land.state.round))
  assert.ok(run('',3700,()=>!land.state.round))
  assert.ok(col(h)>390)
  assert.ok(run('',500,()=>col(h)<381.5))
  walk('use :12 down+jump:4 :60')
  assert.ok(run('left+down',600,()=>col(h)<365.5))
  walk(':30 down+jump:4 :60')
  to(363.2)
  use('cab')
  assert.ok(has('cab'))
})

test('A gust shifts drops, but only a closed tap lets the sheets dry. The box waits for the crossing',()=>{
  for (const dry of [false,true]) {
    const game=train(188,34,{kept:{dry},gear:umbrella})
    const {cast,has,run,to}=game
    for (let n=0;n<3;n++) {
      cast('umbrella','up')
      run('',30)
    }
    run('',260)
    assert.equal(!!has('aired'),dry)
    to(192)
    cast()
    run('',120)
    assert.equal(!!has('pole'),dry)
    assert.ok(!has('lane'))
    view(game,'c',173)
    run('',240)
    assert.equal(!!has('lane'),dry)
  }
})

test('Fan the spray into a step, climb to the ledge, then ring the ice free',()=>{
  const game=train(96,34,{gear:umbrella,found:['item:fork']})
  const {land,cast,run,to,walk,w,has}=game
  view(game,'a',80,true)
  run('',120)
  for (let n=0;n<4;n++){
    cast('umbrella')
    run('',90)
  }
  assert.equal(land.state.ice.high,96)
  to(105)
  walk('right+jump:40 right:5')
  assert.ok(cast('fork').hit)
  run('',100)
  to(110)
  run('',450)
  assert.ok(has('cold') && w.found.has('square:sleeper-2'))
})

test('Walk away halfway through a thaw and come back. The block is still usable',()=>{
  const {walk,has,use}=train(110,26)
  walk('use :20 left:39 :20 right:39 :20')
  use('ice-block')
  walk(':211')
  assert.ok(has('cold'))
})

test('Bring the case through the crawl. Keep the Tunnel after it passes and trade it for a visit to the corridor',()=>{
  const game=train(291,28,{found:['item:ink'],kept:{cases:'wnbcd'}})
  const {land,w,thing,cast,walk,run,to,use,has}=game
  walk('use :10 right:105 :140 down:32 down+left:420')
  assert.equal(w.carried,thing('loose-case'))
  cast()
  walk(':363 down+left:400 :22')
  assert.ok(has('gangway'))
  to(257.1)
  view(game,'t',224)
  cast('ink','up')
  assert.equal(land.state.card,'t')
  run('',520)
  to(247)
  walk('right:5 :12 jump:90 jump:90 :60 left:3')
  const bag=thing('case-delve')
  assert.ok(!bag.turned)
  cast('ink')
  run('',490)
  assert.ok(bag.turned)
  use('case-delve')
  assert.equal(land.kept.cases,'wndcb')
  assert.ok(!has('case-delve'))
  run('',1680)
  assert.ok(has('case-delve'))
  assert.equal(w.carried,thing('loose-case'))
})

test('A postcard sends the right passenger to the window. An unrelated one only turns the tag over',()=>{
  for (const [col,row,who] of [[258,28,'amble'],[54,34,'burl'],[95,34,'hodge']]) {
    const game=train(col,row,{found:['item:ink']})
    const {land,run,cast,thing}=game
    view(game,'g',col-12,true)
    run('',470)
    const bag=thing('case-'+who)
    land.state.card='s'
    cast('ink')
    run('',220)
    assert.ok(!bag.turned,who)
    land.state.card=bag.view
    cast('ink')
    run('',620)
    assert.ok(bag.turned,who)
    run('',1500)
    assert.ok(!bag.turned,who)
  }
})

test('The dead lamp needs real moonlight and the whistle cannot summon a station on its own',()=>{
  const game=train(22,28,{found:['item:lens','item:flag']})
  const {has,cast,to,land,run}=game
  view(game,'s',0)
  cast('lens','up')
  run('',90)
  assert.ok(!has('nap'))
  to(27)
  cast('bobbin','up')
  run('',300)
  cast('flag','up')
  run('',40)
  assert.ok(!land.state.outing && !has('arrival'))
})

test('Catch moonlight, wait for a real alignment, pull the brake, call the party and see the photograph',()=>{
  const game=train(22,28,{kept:{order:'gswpmhcfaorxt'},found:['item:lens','item:flag','on:sleeper/case-amble','on:sleeper/barrier']})
  const {cast,thing,run,land,to,has}=game
  view(game,'m',8)
  cast('lens','up')
  run('',120)
  to(27)
  assert.ok(has('nap'))
  assert.ok(run('',8200,()=>deckOf(land)===218))
  cast('bobbin','up')
  run('',310)
  assert.equal(deckOf(land),208)
  assert.equal(doubt(land),null)
  const left=thing('desk-light').travel
  assert.ok(left>0 && left<around)
  cast('flag','up')
  run('',30)
  assert.ok(land.state.outing)
  run('',4450)
  assert.ok(has('arrival') && has('photograph'))
  assert.equal(thing('desk-light').travel,left)
  assert.ok(run('',5000,()=>!has('nap')))
  assert.ok(!land.state.outing)
})

test('The case is out of reach behind a shut panel. The cone, the original tape and a wave on the hill',()=>{
  const g=train(266,34,{gear:['handheld'],found:['tape:homeward','item:fork','item:flag','on:sleeper/whistle']})
  const {w,thing,cast,run,walk,use,has,h}=g
  const shelf=thing('rack')
  assert.equal(shelf.kind.wants(shelf,w,thing('loose-case')),null)
  cast('fork')
  run('',70)
  assert.ok(!has('four'))
  cast('handheld')
  walk(':520 jump:90 jump:85 :26')
  assert.ok(has('four') && shelf.kind.wants(shelf,w,thing('loose-case')))
  use('compartment')
  assert.equal(h.hold?.kind,'bed')
  cast('flag')
  assert.ok(!has('answered'))
  run('',6950)
  cast('flag')
  assert.ok(has('answered') && !has('waved'))
  run('',620)
  assert.ok(has('waved') && w.found.has('on:sleeper/answered'))
})

test('The old whistle can be reached with thread through the handheld, only inside its glass',()=>{
  for (const x of [360,363]) {
    const {walk,cast,h,has}=train(x,34,{gear:['handheld']})
    if (x===363) walk('use :66')
    walk('use:100')
    assert.ok(h.old)
    cast('bobbin','use+up')
    assert.equal(!!has('whistle'),x===363)
  }
})

test('Copy a picture, test the fit and ring the reset bell from the end of the chain',()=>{
  const {land,thing,cast,run,use,to,w}=train(332.5,28,{found:['item:ink','item:lens']})
  cast('ink','up')
  assert.equal(land.state.card,'t')
  run('',46)
  cast('lens','up')
  run('',72)
  use('board')
  to(335.5)
  assert.ok(thing('board').trace>w.time)
  assert.equal(land.kept.order,printed)
  use('board')
  assert.notEqual(land.kept.order,printed)
  run('',120)
  to(344)
  cast()
  run('',62)
  assert.equal(land.kept.order,printed)
})

test('The ring cannot paint a second solid hill or rehang a passenger while it is underneath',()=>{
  const {land}=train(332.5,28)
  const line=lineOf(land)
  const hook=hookOf(land,'h')
  land.kept.order='gomhcspwtarfx'
  land.state.round={part:{hook}}
  for(let lap=0;lap<4;lap++){
    if(lap===2)land.state.round=null
    for(let n=0;n<around;n+=10) {
      stepLine(land,10/120)
      const seen=line.hooks.filter(Boolean)
      assert.equal(new Set(seen).size,seen.length)
      if(lap<2)assert.equal(line.hooks[hook],'h')
    }
  }
  assert.equal(line.hooks.join(''),land.kept.order)
})


test('All seven bellows, from the engine to the tail in one minute, with no cuts',()=>{
  const open=['sleeper/gangway','on:sleeper/gangway','sleeper/frozen','sleeper/latch','sleeper/cab']
  const {to,walk,cast,w,run,thing,has}=train(360,34,{found:open,gear:umbrella})
  const start=w.time
  const play=n=>{
    assert.ok(cast('umbrella','up').hit)
    run('',5)
    assert.equal(thing('scale').got,n%7)
  }
  run('left',4)
  play(1)
  to(319.7,560)
  play(2)
  to(315.5)
  walk('left+jump:76 :22 left+jump:57 left:105 :62 down+left:608 :25')
  play(3)
  to(239.66,520)
  play(4)
  to(202.25,520)
  walk('left+jump:70 :30 left:318 :42 left+jump:70 :38 left+jump:75 :30 left+jump:68 :40 left:340 :30')
  walk('jump:85 left+jump:85 :20')
  to(119.66)
  play(5)
  to(79.6,520)
  play(6)
  to(71)
  walk('jump:76 jump:85 left+jump:56')
  to(57)
  run('left+jump',56)
  to(47)
  walk(':32 down+jump:5 :78 down+jump:5 :75')
  to(39.65)
  play(7)
  assert.ok(has('scale') && w.time-start<60)
})
