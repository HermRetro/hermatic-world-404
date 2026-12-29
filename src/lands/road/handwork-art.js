import { cream, ink, peach, rose } from '../../art/brush.js'
import { floorAt } from '../../trails/atlas.js'

// No second marker. A moving part carries the clue, including in a still picture.
const wet = '#84e4dd'
const R = Math.round
function hook(b, x, y, c) {
  b.disk(ink,x,y,5)
  b.disk(c,x,y,4)
  b.disk(ink,x,y,2)
}

export function showWork(it, b, w) {
  const g = w.game
  const { x,y,site,set } = it
  if(site.requires && !g.errands.has(site.requires)) return
  const {d,line,disk} = b
  const tug = g.world.ticks-it.tried < 210
  const c = set ? wet : tug ? cream : peach
  const at = (u) => R(floorAt(u,site.trail))
  const side = (u,lit) => {
    const v=at(u)
    d(ink,u-7,v-4,15,5)
    d(lit?wet:c,u-6,v-3,13,2)
    if(lit) d(cream,u-2,v-6,5,3)
  }
  switch(site.id) {
    case 'pine-hart':
      for(const dx of [-15,15]){
        const u=x+dx, v=at(u)
        for(const dy of [-8,-3]) {
          disk(ink,u,v+dy,6,2)
          d(c,u-4,v+dy-1,8,2)
        }
      }
      if(!set || tug) for(let n=-3;n<=3;n++)
        d(c,x+n*5,y-16+n*n,2,2)
      break
    case 'lake-skiff':
      for(const s of [-1,1]){
        const u=x+s*14
        const bound = it.ends & (s<0?1:2)
        hook(b,u,y-23,bound?wet:c)
        if(bound) line(cream,u,y-23,x-s*14,y-12)
      }
      break
    case 'lake-launch':
      d(ink,x+11,y-45,3,27)
      for(let j=0;j<15;j++){
        const v = y-43+(set?R(2*Math.sin(j*.5)):j)
        d(c,x+13+(set?j:R(j*.27)),v,2,6-(j>>2))
      }
      if(!set) for(let j=0;j<3;j++) d(c,x-45+j*9,at(x-45+j*9)-5,3+j,2)
      break
    case 'race-chain':
      hook(b,x+9,y-22,c)
      break
    case 'race-weight':
    case 'prism-vein':
      for(const s of [-1,1]) {
        line(ink,x+s*12,y-17,x,y-7,4)
        line(c,x+s*12,y-17,x,y-7,2)
        if(!set) d(cream,x+s*9-1,y-21,4,3)
      }
      if(set) line(wet,x-13,y-6,x+13,y-6,2)
      break
    case 'race-spring':
      d(ink,x-21,y-38,9,34)
      d(wet,x-19,y-7-R(27*it.fill),5,2+R(27*it.fill))
      d(c,x-19,y-36,5,2)
      break
    case 'race-gate':
      line(ink,x,y-34,x-30,at(x-30)-22,3)
      line(c,x,y-34,x-30,at(x-30)-22)
      hook(b,x-30,at(x-30)-22,c)
      break
    case 'race-open':
      for(let i=0;i<7;i++){
        const u=x+(i-3)*8
        disk(ink,u,at(u)-5,4)
        disk(i<Math.round(it.fill*7)?wet:c,u,at(u)-5,2)
      }
      break
    case 'prism-lens':
      if(g.hero.dir>0) line(cream,x+14,y-43,x+44,y-53)
      else line(rose,x-14,y-43,x-37,y-31)
      break
    case 'prism-mirror': {
      const dy=[-30,21,-13,0][it.angle]
      line(ink,x-11,y-43,x-66,y-43+dy,3)
      line(cream,x-11,y-43,x-66,y-43+dy)
      hook(b,x-66,y-43,wet)
      break
    }
    case 'path-winch':
      if(!set) {
        line(ink,x,y-29,x+52,y-21,3)
        line(peach,x,y-29,x+52,y-21)
        hook(b,x+52,y-21,c)
      } else hook(b,x-8,y-25,c)
      break
    case 'path-mirror':
      side(x+46,set)
      for(let i=0;i<7;i++){
        const u=x+10+i*6
        d(set?cream:wet,u,at(u)-24+(set?i*2:0),3)
      }
      break
    case 'path-signal':
      side(x-42,it.ends&1)
      side(x+42,it.ends&2)
      for(const i of [0,1]) if(it.ends&(1<<i)) disk(wet,x-4+i*8,y-22,2)
  }
}
