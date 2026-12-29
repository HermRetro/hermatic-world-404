import assert from 'node:assert/strict'
import test from 'node:test'
import { flown } from '../../src/lands/harbour/parts/flags/grammar.js'
import { setTime } from '../../src/nature/simulation.js'
import { lands } from '../../src/lands/places.js'
import { open } from '../helpers/land.mjs'

for(const reduced of [false,true]) {
  const motion = reduced ? 'reduced motion' : 'full motion'
  for(const first of ['upper','lower']) for(const cable of [true,false]){
    test(`Ink Room, ${first} first, ${cable?'with':'without'} cable, ${motion}`,()=>{
      const upper = first==='upper'
      const {g,w,h,thing,run} = open('unfinished',{x:upper?14588:14611,y:-316,gear:cable?['cable']:[]})
      g.world.reduced = reduced
      run('',60)
      const a=thing('at/67,53')
      const b=thing('at/67,53/1')
      function press(it){
        assert.ok(h.ground)
        assert.ok(w.target(h)?.it===it,it.name)
        run('use')
        run('',40)
      }
      for(let n=0;n<4;n++){
        const atUpper = (n%2===0)===upper
        press(atUpper?a:b)
        assert.equal((atUpper?a:b).open,n<2)
        assert.equal((atUpper?b:a).open,n===1 || n===2)
        if(n<3){
          run(atUpper?'right':'left',14)
          run('',26)
        }
      }
      if (cable){
        run('right',upper?16:30)
        run('',26)
        const lamp=thing('lamp-mains')
        press(lamp)
        assert.ok(w.gear.tools.cable.holds(lamp))
      }
    })
  }
  test(`Let go of the kite, run up the message and pass customs, ${motion}`,()=>{
    const {g,h,w,land,run,thing}=open('harbour',{x:5512,y:-1372})
    setTime(g.world,{hour:17.5,weather:'clear'})
    g.world.reduced=reduced
    run('',60)
    const kite=thing('small-kite-4')
    const line=thing('line-field')
    assert.deepEqual(land.things.filter(t=>t.name.startsWith('small-kite-')).map(t=>t.x),[5368,5512,5620])
    run('use')
    assert.ok(kite.led)
    run('left',38)
    assert.ok(w.target(h)?.it===kite)
    run('use')
    run('',10)
    assert.ok(!kite.led&&!h.hold)
    assert.ok(w.target(h)?.it===line)
    const press=key=>{run(key,3);run('',4)}
    press('use')
    for(let n=0;n<4;n++){
      const {clip}=line.hand
      const word=['she','not','where',''][clip]
      for(let turns=0;(line.clips[clip]??'')!==word;turns++){
        assert.ok(turns<12,word)
        press('right')
      }
      press('down')
    }
    press('up')
    assert.ok(run('',200,()=>flown(land,'field')))
    run('',600)
    run('down',30)
    assert.ok(run('down+right',1080,()=>w.on(land,'goose')))
    assert.ok(w.kept(thing('customs')))
  })
}
for(const [place,name,x,y] of [['burrows','knot',-1912,1092],['seam','thirteen',5093,3492]]) {
  test(`Stand to one side of ${name} and work it facing either way`,()=>{
    const {w,h,thing,run}=open(place,{x,y})
    run('',60)
    assert.ok(h.ground)
    for (const dir of [-1,1]){
      h.dir=dir
      assert.ok(w.target(h)?.it===thing(name))
    }
    run('use')
    assert.ok(w.handled?.it===thing(name))
  })
}

test('All poses fit their own boxes even when the name and painter are shared by several sizes',()=>{
 let count=0
 for(const id of ['road',...lands.map(l=>l.id)]){
   const {land}=open(id,{})
   for (const it of land.things){
     if(!Array.isArray(it.kind.shapes)) continue
     // In the Seam a book can already be swimming. Its cover is the dry shape.
     const size=it.kind.dry??[it.w,it.kind.tall]
     for(const shape of it.kind.shapes) {
       assert.deepEqual([shape.w,shape.h],size,it.id)
       count++
     }
   }
 }
 assert.ok(count>150)
})
