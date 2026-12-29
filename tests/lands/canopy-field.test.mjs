import test from 'node:test'
import assert from 'node:assert/strict'
import def from '../../src/lands/canopy/index.js'
import {field} from '../helpers/field.mjs'

const at=(...args)=>field(def,...args)
const flag={found:['item:flag']}

test('The old boot flies when the ink leaves the bough, and lands on the nail',()=>{
  const {to,run,w,thing,cast}=at(181,50,{upon:'boot-bough',found:['item:ink']})
  to(178.7)
  run('',95)
  cast('ink')
  run('',40)
  const bough=thing('boot-bough')
  const print=w.gear.tools.pocket.print
  assert.equal(print.floor,bough)
  assert.ok(Math.abs(print.y-bough.kind.floor(bough,print.x))<1.1)
  assert.ok(!w.kept(thing('nail')))
  cast('ink')
  run('',180)
  assert.ok(w.kept(thing('nail')))
})

test('Reel the stone instead and steer onto the worn heel above the moss',()=>{
  const {to,walk,cast,has,h}=at(151,57)
  to(147)
  walk(':16 jump:70 :20 jump:90')
  to(153.3)
  walk(':60')
  assert.ok(cast('bobbin','down').hit)
  walk('right:80 :60')
  assert.ok(has('ledge') && h.ground)
})

for (const [bough,x,y,end,ticks,way,place,found] of [
  ['bench',182,29,174.7,630,'left:85','balcony',[]],
  ['eye',66,31,70,670,'right:81','shelf',['on:canopy/bees']],
]) {
  test('Whistle at the '+bough+' and wait for eight before starting towards the '+place,()=>{
    const {to,cast,run,walk,thing,has}=at(x,y,{upon:bough,found:['item:flag',...found]})
    to(end)
    run('',40)
    cast('flag')
    run('',ticks)
    assert.equal(thing(bough).sitting,8)
    walk(way+' :50')
    assert.ok(has(place))
  })
}

test('Calling from the Eye before the wind is sheltered brings no passengers',()=>{
  const {to,cast,run,thing,has}=at(66,31,{upon:'eye',...flag})
  to(70)
  cast('flag')
  run('',680)
  assert.equal(thing('eye').sitting,0)
  assert.ok(!has('shelf'))
})

for(const [x,y,perch] of [[80,73,'high-perch'],[22,72,'low-perch']]){
  test('A short whistle under the red thread goes to the '+perch,()=>{
    const {cast,run,h,w,thing}=at(x,y,flag)
    run('down',73)
    cast('flag','down')
    run('down',42)
    assert.notEqual(thing('pair').mode,'rest')
    run('down',710)
    run('',48)
    assert.ok(w.kept(thing(perch)))
    assert.equal(h.ground,thing(perch))
  })
}

test('Hob smokes the bees long enough to reach the inn, leaving the next crossing exposed',()=>{
  const {to,run,use,walk,thing,land,w,has}=at(129,36)
  to(119)
  use('smoker')
  run('',5)
  to(130)
  use('queen')
  run('',10)
  to(117.4)
  walk('left+jump:90')
  to(103.4)
  run('',100)
  assert.equal(w.carried,thing('queen'))
  use()
  run('',910)
  assert.ok(land.kept.queen && w.time>land.state.smoke)
  assert.ok(!has('bees'))
})

for(const meal of [true,false]){
  test('From the picnic all the way to the umbrella with '+(meal?'a loaf':'two whistles'),()=>{
    const {to,cast,run,walk,use,thing,w,h}=at(99,12,flag)
    if (meal) {
      use('loaf')
      walk(':40 right:22 jump:60 :20 jump:60 :20 right:20 right+jump:20 right:42 :40 down+use:2 :90 left:40 :780')
    } else {
      walk('right:25 jump:70 :15 jump:70 :20 right:21 right+jump:60 :40')
      cast('flag')
      walk(':110 left:32 :450')
    }
    assert.equal(thing('goat').under,thing('apple'))
    walk('right+jump:85 :90')
    to(116)
    walk(':12 right:14 right+jump:33 :60')
    to(121)
    assert.equal(h.ground,thing('great'))
    cast('flag')
    run('',680)
    assert.equal(thing('great').sitting,8)
    walk('right:116 :60')
    to(132)
    use('umbrella')
    run('',620)
    assert.ok(w.gear.has('umbrella'))
    if (!meal) assert.equal(thing('goat').spot,0)
  })
}

test('From one end of the cloth to the other, clear all three pieces without leaving the bough',()=>{
  const {walk,use,has,thing,land}=at(38,10,{upon:'curtain'})
  walk(':85')
  for(const [piece,step] of [['stone','left:17 :15'],['crate','left:27 :15'],['anvil','left:1 :8']]){
    assert.ok(!has('curtain'))
    walk(step)
    use('pile-'+piece)
    walk(':50 left:8 left+use :170')
  }
  walk(':70 left:50 :460')
  assert.ok(land.kept.pile.every(Boolean))
  assert.equal(thing('wind-door').open,1)
  assert.ok(has('curtain'))
})

test('Call the regular guest and match its weight to walk through the flap',()=>{
  const {cast,walk,has,thing,h}=at(89,36,{...flag,gear:['umbrella']})
  const gate=thing('finches')
  cast('flag')
  walk(':270')
  assert.ok(gate.guest>2 && Math.abs(gate.hand-0.25)<0.08 && !has('flap'))
  walk(':130 right+up:69 up:100')
  assert.ok(has('flap') && gate.lying===0.25)
  walk('right:14 :200')
  assert.ok(h.ground && h.y-def.at[1]>=42*16)
})

test('Read the ladder stack and ring the street on foot, with a thread across the first bell',()=>{
  const {to,use,cast,has,walk,thing,land,w}=at(89,36)
  const cross=()=>{to(111.6);walk('right+jump:90')}
  const back=()=>{to(117.4,800);walk('left+jump:90')}
  const ring=(letter,c)=>{
    to(c,800)
    use('bell-'+letter)
    walk(':50')
  }
  assert.ok(cast().hit)
  walk(':75')
  assert.equal(land.kept.bells,'b')
  cross()
  ring('f',157.2)
  ring('e',150.4)
  back()
  ring('c',110.4)
  cross()
  ring('d',121.4)
  ring('g',163.4)
  back()
  to(79.2,600)
  walk('left+jump:90')
  to(54.6)
  walk('left+jump:80 :20')
  ring('a',40.4)
  walk(':400')
  assert.ok(has('homes'))
  assert.equal(w.carried,thing('bed-ladder'))
})

test('Turn the spring under the wing even one short step past it. The Hill gets up',()=>{
  const {cast,run,has,thing}=at(182,9,{found:['item:key']})
  assert.ok(cast('key').hit)
  run('',130)
  assert.equal(thing('lark-key').wound,1)
  run('',3200)
  assert.ok(has('flown'))
})

for(const [x,y,signal,target,tape] of [
  [84,12,'wing','wing-ear','lullaby'],
  [52,42,'moths','moths','ember'],
  [104,12,'flower','flower','evergreen']
]){
  test('A tuning fork gets a question from the '+target+' and only the whole tape opens it',()=>{
    const {cast,run,has,thing}=at(x,y,{found:['item:fork','tape:'+tape],gear:['handheld']})
    cast('fork')
    run('',65)
    const ear=thing(target)
    assert.ok(ear.stirred>0 || ear.up>0 || ear.sung>0)
    assert.ok(!has(signal))
    cast('handheld')
    run('',1400)
    assert.ok(has(signal))
  })
}
