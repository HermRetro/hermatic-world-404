import { floorAt } from '../../trails/atlas.js'
import { interact, sites } from '../../trails/districts/play.js'
import { showWork } from './handwork-art.js'

// These are the moving parts of the discoveries already drawn into the old road.
// A hand still works at the original spot. A line can reach it from the other end.
const reach = (it, w, h, tool) => interact(w.game, it.site, tool).run()
const actions = {
  'pine-hart': ['flag', 'umbrella'],
  'lake-reeds': ['bobbin'],
  'lake-skiff': ['bobbin'],
  'lake-launch': ['umbrella', 'flag'],
  'race-spring': ['umbrella'],
  'race-chain': ['bobbin', 'key'],
  'race-weight': ['bobbin'],
  'race-gate': ['bobbin', 'key'],
  'race-open': ['umbrella','bobbin'],
  'prism-vein': ['fork'],
  'prism-lens': ['lens'],
  'prism-mirror': ['lens', 'bobbin'],
  'path-winch': ['bobbin', 'key'],
  'path-mirror': ['lens', 'bobbin'],
  'path-signal': ['flag','fork'],
}

const ready = (it,w) => !it.site.requires || w.game.errands.has(it.site.requires)
const active = (w,it) => w.game && !w.game.land && (it.site.trail ?? '') === w.game.trail &&
  !w.game.errands.has(it.site.id)

function step(it,w,dt) {
  const h = w.hero
  const dx = h.x-it.x
  if(!ready(it,w) || Math.abs(dx)>125 || Math.abs(h.y-it.y)>130 || h.ride || h.climbing) return
  const near = h.ground && Math.abs(h.y-it.y)<37
  const on = near && Math.abs(dx)<24
  const landed = it.falling && on
  it.falling = !h.ground && h.vy>0 && Math.abs(dx)<39
  const was = it.set
  switch(it.site.id){
    case 'pine-hart':
    case 'prism-vein':
      if(landed) it.set = true
      break
    case 'lake-skiff':
      // Bind both posts of the cradle by crossing the loose end back over itself.
      if(near && Math.abs(dx) >= 7 && Math.abs(dx) <= 22) it.ends |= dx > 0 ? 2 : 1
      it.set = it.ends === 3
      break
    case 'lake-launch':
      if(on && h.vx > 135) it.set = true
      break
    case 'race-spring':
      // It sits at an elbow. Pressure backs up beneath her feet.
      if(on && !h.vx) it.fill = Math.min(1,it.fill+dt*1.5)
      it.set = it.fill >= 1
      break
    case 'race-weight':
      if(on && (landed || w.carried) || w.gear.tools.pocket.print &&
        Math.abs(w.gear.tools.pocket.print.x-it.x)<24 && Math.abs(w.gear.tools.pocket.print.y-it.y)<30)
        it.set = true
      break
    case 'race-open':
      if(near && Math.abs(dx)<32) it.fill = Math.min(1,it.fill+Math.abs(h.vx)*dt/91)
      it.set = it.fill >= 1
      break
    case 'path-winch':
      // First slacken the net where it catches on a nail, then turn the wheel.
      if(near && Math.abs(dx-52) < 19 && !h.vx) it.set = true
      break
    case 'path-mirror':
      if(near && dx > 31 && dx < 66) it.set = true
      break
    case 'path-signal':
      if(near && dx<-24 && dx>-64) it.ends |= 1
      if(near && dx>24 && dx<64) it.ends |= 2
      it.set = it.ends===3
      break
  }
  if(it.set && !was) w.noise('plate',it.x,it.y)
}

function attempt(it, g, tool) {
  const id = it.site.id
  const dx = g.hero.x - it.x
  if (it.set || (tool && !['race-weight','race-gate','prism-mirror','path-mirror'].includes(id))) return true
  switch(id){
    case 'lake-reeds':
    case 'race-chain':
      return true
    case 'race-gate':
      // The brake lifts from the uphill side.
      if(dx < -4) return true
      break
    case 'race-weight':
      if (tool && dx > 25) return true
      break
    case 'prism-lens':
      if (g.hero.dir > 0) return true
      break
    case 'prism-mirror':
      if(tool === 'lens') return true
      // Each side turns the reflector in its own direction.
      it.angle = (it.angle + (dx > 0 ? 2 : 1)) % 4
      if (it.angle === 3) return true
      break
    case 'path-mirror':
      if(tool === 'lens' || (tool && dx > 31)) return true
      break
  }
  it.tried = g.world.ticks
  return false
}

const fitting = {
  layer: 3,
  start(it) {
    const fittings = it.land.state.fittings ??= new Map()
    fittings.set(it.site.id, (g,tool) => attempt(it,g,tool))
    Object.assign(it,{ends:0, set:false, fill:0, tried:-500, falling:false, angle:0})
  },
  step,
  paint: showWork,
}

export const handwork = sites.filter(({id})=>actions[id]).map(site=>({
  kind:fitting, id:'fitting-'+site.id, site, only:active,
  x:site.x, y:Math.round(floorAt(site.x,site.trail)), h:38,
  touchedBy:Object.fromEntries(actions[site.id].map(name=>[name,reach])),
}))
