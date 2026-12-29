import { ink, brass, wood } from '../furniture/piece.js'

// Two drawings of the same fish. Water lies on opposite pages of
// the town. A little ink lets it swim on whichever page is wet.
// It carries her only while she swims with it.
const R = Math.round
const fish = {
  layer:-1,
  start(it) {it.wet=0},
  toolPoint:it=>({x:it.x,y:it.y-16}),
  touchedBy:{
    ink(it,w) {
      it.wet=w.time+16
      w.call('bubble',it.x,it.y-12,it,150)
      return 'operate'
    }
  },
  step(it,w,dt) {
    const h=w.hero
    if(w.time>=it.wet || !h.swimming || !!h.old!==it.up) return
    if(Math.abs(h.x-it.x)>21)return
    const side=it.up?-1:1
    const depth=side*(h.y-it.y)
    if(depth< -24 || depth>it.run-15 || side*h.vy<65)return
    h.vy=side*Math.min(190,side*h.vy+dt*2000)
  },
  paint(it,b,w) {
    const live=w.time<it.wet
    const dir=it.up?-1:1
    const x=R(it.x)
    const y=R(it.y-16)
    const {d}=b
    if(!it.up) {
      // The bath tiles have the same fish, head down, in the glaze.
      const c=live?'#c3fff7':'#7f9ab4'
      for(let i=0;i<8;i++) {
        const half=R(3*Math.sin(i*0.44))
        d(c,x-half,y+i,1,2)
        d(c,x+half,y+i,1,2)
      }
      for(let i=0;i<4;i++)d(c,x-i,y-i,i*2+1)
      d(c,x-1,y+5)
    }
    if(!live)return
    // In dry air just the outline fills with blue.
    const moving=it.up===!!w.hero.old
    const far=moving?it.run:8
    const phase=w.reduced?0.35:(w.time*120/far)%1
    const v=y+dir*R(far*phase)
    b.disk('#18283f',x,v,4,7)
    b.disk('#65aec2',x,v,3,6)
    d('#e6fffb',x-2,v+2*dir,2,2)
    for(let n=0;n<4;n++)d('#b7e5ee',x-n,v-dir*(6+n),n*2+1)
    if(moving)for(let i=1;i<=6;i++) {
      const t=R(far*phase)-9-i*6
      if(t>0)d('#94cde8',x+(i%2?4:-5),y+dir*t,2,2)
    }
  },
}
export const chalkFish=({up=false,run,...more})=>({kind:fish,up,run,w:20,h:32,free:true,...more})

// A little fold-out drying rack, three scuffed hinges with only their
// chalk lines left. Unfolded, its top is level with yesterday's balcony.
const rack={
  layer:-1,
  start(it){it.open=false; it.since=-99},
  acceptsTool:it=>!it.open,
  toolPoint:it=>({x:it.x,y:it.y-18}),
  touchedBy:{
    ink(it,w) {
      it.since=w.time
      it.open=true
      w.call('wood',it.x,it.y-42,it,110)
      return 'operate'
    }
  },
  step(it,w) {
    if(it.open && w.time-it.since>16 && !w.rests(w.hero.ground,it))it.open=false
  },
  box(it) {
    if(it.open)return {left:it.x-18,right:it.x+18,top:it.y-48,bottom:it.y-44,ledge:true}
    return null
  },
  paint(it,{d,line}) {
    const x=R(it.x),y=R(it.y)
    if(it.open) {
      for(const s of [-1,1]) {
        line(ink,x+s*14,y-46,x-s*12,y-2,4)
        line(wood[3],x+s*14,y-46,x-s*12,y-2,2)
      }
      d(ink,x-18,y-48,36,5)
      d(wood[3],x-17,y-47,34,2)
      d('#a8d9ec',x-18,y-48,36)
    } else {
      for(let i=-16;i<=12;i+=6)d('#8a90ae',x+i,y-48,4,1)
      for(let i=0;i<6;i++)d('#8992ae',x+10-i*4,y-43+i*7,2,4)
    }
    for(const s of [-1,1]){
      d(ink,x+s*12-3,y-5,7,5)
      d(brass[2],x+s*12-2,y-4,5,3)
      d(brass[4],x+s*12,y-3,2)
    }
  },
}
export const dryingRack=(options)=>({kind:rack,w:36,h:48,free:true,era:'now',...options})
