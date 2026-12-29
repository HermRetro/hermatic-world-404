import assert from 'node:assert/strict'
import { equip } from '../../src/game/inventory.js'
import { open } from './land.mjs'

// Start on a marked square, as in a land's plan. From there every reach,
// throw, handoff and pause goes through the game input loop.
export function field(def, col, row, options={}) {
  const game=open(def, {x:def.at[0]+16*col+8, y:def.at[1]+16*row,...options})
  const {g,h,w,run}=game
  if (options.over) {
    h.x=def.at[0]+16*col+8
    w.turn(h, true, {y:def.at[1]+16*row})
  }
  g.world.reduced=!!options.calm
  if (options.sky) w.sky.setWeather(options.sky,9999)
  if (options.hour !== undefined) w.sky.setHour(options.hour)
  run('',options.settle??30)
  const to=(column,limit=360)=>{
    const x=def.at[0]+16*column+8
    const side=Math.sign(x-h.x)
    if(!side)return
    assert.ok(run(side>0?'right':'left',limit,()=>side*(h.x-x)>=-3),'walk to '+column+' at '+h.x+','+h.y)
    run('',12)
  }
  function cast(tool='bobbin',keys='',ticks=1){
    assert.ok(equip(w,tool),'owns '+tool)
    run(keys?'tool+'+keys:'tool',ticks)
    return w.gear.tools.pocket.last
  }
  const use=(name)=>{
    if(name)assert.equal(w.target(h)?.it?.name,name)
    run('use')
    run('',10)
  }
  // Same key:frames notation as the studio. An empty key lets go.
  function walk(steps) {
    for(const part of steps.trim().split(/\s+/)){
      const [keys,ticks='1']=part.split(':')
      run(keys,Number(ticks))
    }
  }
  return {...game,cast,to,use,walk,has:(id)=>w.on(game.land,id)}
}
