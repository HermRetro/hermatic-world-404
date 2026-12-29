import test from 'node:test'
import assert from 'node:assert/strict'
import { brush } from '../../src/art/brush.js'
import { horizon } from '../../src/frontier/art/horizon.js'
import { curtain } from '../../src/frontier/art/polar.js'
import { byId, routes } from '../../src/frontier/routes.js'
import { createPuzzles } from '../../src/frontier/puzzles.js'
import { createTrials } from '../../src/frontier/trials.js'
import { seine,armed } from '../../src/frontier/art/rigging.js'
import { responses } from '../../src/frontier/art/responses.js'

function marks(){
  let offset=0
  const spans=[]
  const ctx={
    save(){},
    translate(x){offset=x},
    restore(){offset=0},
    fillRect(x,y,w,h){
      assert.ok([x,y,w,h].every(Number.isInteger)&&w>0&&h>0)
      spans.push([x+offset,y,w,h,this.fillStyle])
    }
  }
  return {ctx,spans}
}

function distant(id,partner,t,ox,flags){
  const {ctx,spans}=marks()
  const b=brush(ctx)
  const f={id,W:400,t,partner,ox,lights:flags,night:false}
  curtain(b,f)
  horizon(b,f)
  return spans
}
test('Each opposite repair leaves a trace beyond the path. The quarter-speed scenery stays behind the player',()=>{
  for(const {id} of routes){
    const lights=[true,true,true]
    const before=distant(id,false,0,0,lights)
    const after=distant(id,true,0,0,lights)
    assert.notDeepEqual(before,after,id)
    assert.deepEqual(after,distant(id,true,0,0,lights),id)
    assert.notDeepEqual(after,distant(id,true,1.25,0,lights),id)
    if(['frost','drowned'].includes(id))continue
    const next=distant(id,true,0,4,lights)
    assert.deepEqual(next,after.map(([x,...rest])=>[x-1,...rest]),id)
  }
})

test('From a narrow view at the middle cap, both cut roots show the state of their far end',()=>{
  function frame(root){
    const p=createPuzzles({version:2,root})
    const {ctx,spans}=marks()
    p.paint(ctx,{id:'root',W:120,ox:660,t:0,reduced:true,ground:byId.get('root').ground})
    return spans.filter(([x])=>x>=0&&x<120)
  }
  const start=frame([0,1,2])
  for(const [i,root] of [[0,[1,1,2]],[2,[0,1,3]]]){
    const after=frame(root)
    const west=([x])=>x<30, east=([x])=>x>90
    assert.notDeepEqual(after.filter(i?east:west),start.filter(i?east:west))
    assert.deepEqual(after.filter(i?west:east),start.filter(i?west:east))
  }
})

test('A traveller can see the loaded hull, the armed whistle and a spent post with motion switched off',()=>{
  for(const id of ['coast','rail']){
    const ride=byId.get(id).ride
    const away={zone:byId.get(id),ride,hero:{x:id==='coast'?546:492,y:229,dir:1}}
    const trial=createTrials()
    const frame=()=>{
      const {ctx,spans}=marks()
      const f={id,away,ox:370,W:256,t:0,reduced:true,lights:trial.lights(id)}
      trial.paint(ctx,f)
      const b=brush(ctx)
      if(id==='coast')seine(b,f,{boatX:546,boatY:233,dir:1})
      else if(away.ready)armed(b,away.hero.x-f.ox,away.hero.y,1,0)
      responses(b,f)
      return spans
    }
    const start=frame()
    if(id==='rail'){
      away.ready=true
      assert.notDeepEqual(start,frame())
      away.ready=false
    }
    assert.ok(trial.collect(away,true))
    const after=frame()
    assert.notDeepEqual(start,after,id)
    assert.deepEqual(after,frame(),id)
    assert.equal(trial.save()[id],1)
  }
})
