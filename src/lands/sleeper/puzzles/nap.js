import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { lantern } from '../../kit/parts/loads/lantern.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { around, lineOf, pieceAt } from '../line.js'

// An owl sleeps in the light. Hang a lantern, run a wire from the stove,
// or catch the one thing bright enough to shine through the dead glass.
// A loan from the Moon lasts for one turn, however many stops it takes.
const moon = (it) => pieceAt(it.land, it.x)?.letter==='m'
const burns = (it) => it.land.things.some((one) => one.name === 'desk-hook' && one.has?.lit)
const wired = (w,it) => !!w.on(it.land,'desk-wired')
const glass = lamp({ id:'desk-light', look: 'lantern', cord: 12, hang: true, free: true,
  when:(w,it)=>wired(w,it) || it.travel>0, radius:110 })
const base = glass.kind
const centre = it => ({ x:it.x+it.sway, y:it.y+it.cord+it.h-10 })

const light = {
  ...base,
  always: true,
  fast: true,
  start(it,w) {
    it.shone = false
    it.travel = 0
    base.start(it,w)
  },
  toolPoint:centre,
  touchedBy: {
    lens(it,w) {
      w.noise('lens-click',it.x,it.y)
      if (it.travel>0) it.travel=0
      else if (moon(it)) {
        it.travel=around
        it.last=lineOf(it.land).phi
        w.noise('bell',it.x,it.y)
      } else {
        it.tried=w.time
        return 'locked'
      }
    },
  },
  step(it, w, dt) {
    const { land } = it
    if (it.travel>0) {
      const {phi}=lineOf(land)
      it.travel=Math.max(0,it.travel-((phi-it.last+around)%around))
      it.last=phi
    }
    base.step(it,w,dt)
    const shines = burns(it) || !!w.meets(it)
    if (shines === it.shone) return
    it.shone = shines
    w.set(land, 'nap', shines)
  },
  paint(it,b,w,t) {
    base.paint(it,b,w,t)
    if (!it.travel && (wired(w,it) || (!moon(it) && !(w.time-it.tried<2)))) return
    const {x,y}=centre(it)
    const lit=it.travel>0
    const tone=lit?'#fffde0':moon(it)?'#bbe8fb':'#928ab2'
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(Math.round(x)-4,y-5,9,10)
    b.ctx.clip()
    b.disk(tone,x,y,4)
    b.disk(lit?'#d78049':'#342c54',x+(lit?1+Math.round(5*it.travel/around):2),y-1,4)
    b.ctx.restore()
    if (lit) b.d('#fffde0',x-2,y+6,5,1)
  },
}

export const nap = [
  at(190, 33, lantern({ id: 'porch-lantern' })),
  at(27, 27, rest({ id: 'desk-hook', takes: 'lantern', sets: 'hung', look: 'hook', dy: -36 })),
  at(24, 22, {...glass,kind:light}),
  at(28, 27, socket({ id: 'desk-socket', look: 'plate', takes: 'power', sets: 'desk-wired', dy: -24 })),
  at(21, 32, socket({ id: 'stove-socket', look: 'plate', gives: 'power', dy: -22 })),
]
