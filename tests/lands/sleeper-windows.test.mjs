import assert from 'node:assert/strict'
import test from 'node:test'
import { field } from '../helpers/field.mjs'
import def from '../../src/lands/sleeper/index.js'

const train=(...args)=>field(def,...args)

test('All ten red handles and the pulls on the blinds have a clear approach under their picture',()=>{
  const spots=[30,77,86,151,181,205,263.3,303,354,365].map((x,n)=>[x,n===0?28:34,'cord-'+n])
  for (const [x,y,name] of [...spots,[60,28,'rack-hat'],[66,34,'blind-65-33'],[258,34,'blind-255-33'],[330,34,'blind-325-33'],[269,34,'cone']]) {
    const {w,h}=train(x,y,{settle:10})
    assert.equal(w.target(h)?.it?.name,name,'from column '+x)
  }
})

test('An extra hat rolls off the rack to uncover its passenger',()=>{
  const {w,has,cast,run,to}=train(61,28)
  run('left',2)
  cast()
  run('',100)
  to(60)
  run('',90)
  assert.ok(has('hat-rack') && w.found.has('square:sleeper-1'))
})

test('The walking case waits for a flag. Get round it and meet it from the front',()=>{
  const {h,thing,run,cast,walk,has,use}=train(206,34,{found:['item:flag']})
  const bag=thing('suitcase')
  assert.ok(run('right',740,()=>bag.x-h.x<148))
  const stop=bag.x
  assert.ok(cast('flag').hit)
  run('',27)
  assert.ok(!has('case-open'))
  assert.ok(run('right',140,()=>h.x>bag.x+14))
  walk('left:4 :16')
  assert.equal(bag.x,stop)
  use('suitcase')
  assert.ok(has('case-open'))
})

test('The listener is clear of the wall and her bed. Let it hear the tape, then sleep',()=>{
  const {land,cast,run,to,use,has}=train(272,28,{gear:['handheld'],found:['item:fork','tape:nightwatch']})
  assert.ok(cast('fork').hit)
  run('',46)
  assert.ok(!has('quiet'))
  cast('handheld')
  run('',441)
  assert.ok(has('quiet'))
  to(273)
  use('staff-bed')
  run('',350)
  assert.ok(land.state.dreams>0)
})

test('From the step in the gap catch the travelling brim and wait for the cow',()=>{
  const {h,w,thing,cast,run,walk,use,has}=train(163.5,34)
  walk('left:42 :33')
  assert.equal(h.ground?.kind,'boards')
  const hat=thing('bowler')
  assert.ok(run('',9000,()=>hat.x>h.x && hat.x-h.x<67))
  run('right',2)
  assert.ok(cast('bobbin','down').hit)
  run('',20)
  assert.ok(has('hat-caught') && w.carried===hat)
  assert.ok(run('',9000,()=>w.target(h)?.it?.name==='cow'))
  use('cow')
  assert.ok(has('cow-hat') && !w.carried)
  assert.ok(!has('clue-1'))
  assert.ok(run('',9000,()=>has('clue-1')))
})
