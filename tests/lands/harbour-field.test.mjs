import assert from 'node:assert/strict'
import test from 'node:test'
import {field} from '../helpers/field.mjs'
import def from '../../src/lands/harbour/index.js'
import {words} from '../../src/lands/harbour/look/flags.js'
import {flown} from '../../src/lands/harbour/parts/flags/grammar.js'

const [left, top] = def.at
const col = (it) => (it.x-left-8)/16
const row = (it) => (it.y-top)/16

function harbour(c,r,options={}) {
  const game=field(def,c,r,options)
  const {run,w,h,thing}=game
  const press = key => {
    run(key, 2)
    run('', 4)
  }
  function write(mast,message,hoist=true) {
    const line=thing('line-'+mast)
    assert.equal(w.target(h)?.it?.name,line.name)
    press('use')
    const available=[null,...words,...(line.more?.(game.land,w)??[])]
    const text=message.split(' ').filter(Boolean)
    for(let i=0;i<4;i++){
      const n=line.hand.clip
      const turns=available.indexOf(text[n]??null)-available.indexOf(line.clips[n])
      for(let j=0;j<Math.abs(turns);j++)press(turns>0?'right':'left')
      press('down')
    }
    assert.deepEqual(line.clips.filter(Boolean),text)
    press(hoist?'up':'jump')
    assert.equal(!!line.up,hoist)
    if(hoist)assert.ok(run('',120,()=>line.rise===1))
    return line
  }
  return {...game,press,write}
}

test('Reel in the first string from the apron, clear the ledge and tie it straight to the deck',()=>{
  const {cast,walk,w,h,thing,use,run}=harbour(68.75,56,{settle:95})
  const pan=thing('pan')
  assert.equal(w.target(h),null)
  assert.ok(cast().hit)
  assert.equal(h.weight(),0)
  walk(':5 jump:50 jump+right:80 :80')
  assert.ok(h.ground===pan)
  use('pan')
  assert.equal(pan.tied.length,1)
  assert.ok(!w.carried)
  run('',100)
  assert.ok(pan.goal===0)
})

test('A turn on the rope takes up six squares of slack, then the brass stops close',()=>{
  const {cast,walk,thing,has,h}=harbour(11,56,{found:['item:key']})
  assert.ok(cast('key').hit)
  const rope=thing('stretch')
  walk(':5 use :10 right:425')
  assert.ok(!rope.taut)
  walk('right:46')
  assert.ok(rope.taut && col(h)<36)
  walk('jump:20 :130 right:50 :160')
  assert.ok(has('flung') && row(h)<36)
  assert.equal(rope.wound,0)
})

test('Seven temporary stitches make a way back from the tin with full weight',()=>{
  const {cast,to,h,thing,run}=harbour(161.6,31)
  for(let i=1;i<=7;i++){
    assert.ok(cast().hit)
    const slice=thing('biscuit-'+i)
    to(col(slice))
    assert.ok(h.ground===slice)
  }
  to(187)
  run('',460)
  assert.ok(h.ground && row(h)===31 && !thing('biscuit-7').stitch)
})

test('Empty the deck, fan the second ring and ride it up to Puffin Row',()=>{
  const {cast,walk,to,thing,h,w}=harbour(74,49,{gear:['umbrella']})
  walk('use :5')
  to(72.3)
  walk('left:2 use right:14 :16')
  const pan=thing('pan')
  assert.ok(pan.goal===0 && !w.carried)
  assert.ok(cast('umbrella').hit)
  walk(':500 left:61 :20')
  assert.ok(w.kept(pan) && h.ground && col(h)<69 && row(h)===37)
})

test('Leave a sentence down and raise it from the far side of the field with the flag',()=>{
  const {cast,write,to,walk,land,thing}=harbour(227,34,{found:['item:flag']})
  write('field','she up',false)
  to(232)
  walk('left:2')
  assert.ok(!flown(land,'field'))
  assert.ok(cast('flag').hit)
  walk(':480')
  assert.equal(flown(land,'field').read.act,'up')
  assert.equal(thing('chair-field').wish,1)
  cast('flag')
  walk(':4')
  assert.ok(!flown(land,'field'))
})

test('The slack flags above the cargo can borrow wind until the bobbin catches the ring',()=>{
  const {write,walk,cast,thing,to,has}=harbour(170,40,{gear:['umbrella']})
  const line=write('hall','not she up')
  walk(':40')
  assert.equal(thing('crew-hall').mood,'limp')
  assert.ok(cast('umbrella').hit)
  walk(':900')
  to(172)
  assert.ok(!has('loading') && !has('hatch'))
  assert.ok(cast().hit)
  walk(':520')
  assert.ok(!line.draft && has('hatch') && thing('lid-ring').pulled)
})

for (const calm of [true,false]) test('A high paper kite gives the customs goose something else to inspect, calm '+calm,()=>{
  const {walk,has,thing,h}=harbour(235.75,33,{calm})
  walk('use :10 right:55')
  assert.ok(thing('customs').inspecting)
  walk('right:180 :50')
  assert.ok(has('goose') && !thing('small-kite-9').led && col(h)>259)
})

test('The wound key sends the kettle down to the stud while the traveller is away from the line',()=>{
  const {write,cast,walk,thing,has,to,h}=harbour(90,56,{found:['item:key']})
  const line=write('lee','kettle not up',false)
  assert.ok(cast('key').hit)
  to(99)
  assert.ok(!line.up && col(h)>98)
  walk(':2100')
  assert.ok(line.up && has('bellrock'))
  assert.ok(thing('house-flap').open)
})

test('A print at the fourth rope keeps the links removed in one look until the next',()=>{
  const {has,w,h,thing,write,walk,cast,to}=harbour(236,52,{gear:['handheld'],found:['item:ink']})
  write('dock','ship not hold')
  walk(':790')
  assert.ok(has('untied'))
  write('dock','ship up')
  walk(':1080 right:66 :90')
  to(244)
  walk(':35')
  assert.equal(thing('ship').rise,16)
  cast('ink')
  walk(':7')
  cast('handheld','',146)
  walk(':60')
  assert.ok(w.gear.tools.pocket.print && !h.old && thing('ship').seen>0 && !has('ship'))
  cast('handheld','',151)
  walk(':85')
  assert.ok(has('ship') && thing('ship').rise>16)
})

test('In rain the fork needs the line on the ring and both horns',()=>{
  const {has,thing,write,walk,cast,to,use}=harbour(218,12,{sky:'rain',found:['item:fork','on:road/home-thumbnail']})
  write('crown','kite up')
  walk(':900')
  to(220)
  use('line-end')
  to(206)
  assert.ok(!cast('fork').hit)
  walk(':12')
  use('line-end')
  to(208)
  walk('left:2')
  assert.ok(cast('fork').hit)
  walk(':40')
  assert.ok(thing('horns').heard && !has('lid'))
  to(204)
  walk('right:2')
  assert.ok(cast('fork').hit)
  walk(':100')
  assert.ok(has('lid'))
})

test('A silent pair of feet at the bench persuades Tibb to lay his planks',()=>{
  const {cast,walk,to,write,thing,has}=harbour(20.1,33,{found:['item:ink']})
  cast('ink')
  walk(':10')
  to(24)
  write('west','')
  walk(':780')
  assert.equal(thing('tibb').does,'go')
  walk(':3100')
  assert.ok(has('planks') && !has('inked'))
})

test('The traveller answers a glint from the passing window and boards at the Crown',()=>{
  const {has,cast,walk,to,thing,h,use}=harbour(205,12,{found:['item:lens']})
  walk('left:3')
  assert.ok(!cast('lens').hit)
  walk(':1630')
  assert.ok(thing('swimmer').pass)
  assert.ok(cast('lens').hit)
  walk(':2200')
  assert.ok(has('gathered'))
  to(198)
  use('window-chair')
  assert.ok(h.ride && has('whale'))
})

test('Keep a place at the quay, hear the first half of the arrival, then go back for the hat',()=>{
  const {write,to,cast,walk,thing,has,land}=harbour(236,52,{gear:['handheld'],found:['item:ink']})
  write('dock','ship')
  to(227)
  cast('ink')
  walk(':7')
  cast('handheld','',318)
  walk(':90')
  assert.ok(thing('waiting').age>2 && !has('arrival'))
  cast('handheld','',351)
  walk(':60')
  assert.ok(has('arrival') && land.kept.arrived===1)
})

test('The lens projects the word from a filled frame, leaving the verb to the traveller',()=>{
  const {w,thing,write,to,cast,walk,has,use}=harbour(211,12,{found:['sky:rain','item:lens']})
  use('frame-rain')
  assert.ok(cast('lens').hit)
  walk(':22')
  assert.deepEqual(thing('line-crown').clips,['rain',null,null,null])
  assert.ok(!has('weather'))
  to(218)
  write('crown','rain come')
  walk(':500')
  assert.ok(has('weather') && w.weather()==='rain')
})

test('Reverse the vote on the key, climb the sock ledges and cross the gulf inside the house',()=>{
  const {write,walk,cast,to,thing,h,w}=harbour(90,56,{found:['item:key']})
  const house=thing('house')
  write('lee','kettle come')
  walk(':1550')
  assert.equal(house.off,-288)
  const line=write('lee','kettle not come',false)
  assert.ok(cast('key').hit)
  walk(':10')
  to(92)
  walk('right+jump:23 :55 right+jump:19 :59 jump:60 :18')
  assert.ok(!line.up && row(h)===47)
  walk('jump:60 :18 left+jump:19 :61 right+jump:20 :45 right:75 :27')
  assert.ok(line.up && row(h)===42)
  to(109)
  assert.ok(h.ground===house && house.off===-288)
  walk(':1750')
  assert.ok(h.ground===house && house.off===288 && w.kept(house))
  to(157)
  assert.ok(h.ground!==house && row(h)===42)
})
