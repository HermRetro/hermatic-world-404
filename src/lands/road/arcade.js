import {brush, ink} from '../../art/brush.js'
import { still } from '../kit/paint/decor.js'

// The ridge across the valley. The high road here is a long way behind
// the arch she can enter. Once a day the shadows of the market cross it.
const R = Math.round
const S = Math.sin
const centre = 3280
const span = 94
const end = span*2
const street = 9
const stone = '#252239'
const mist = '#43314a'

const ridge = still(820,252,({ctx,d,line,pine,rnd})=>{
  ctx.translate(410,72)
  for(let u=-400;u<400;u++){
    const away=Math.max(0,Math.abs(u)-285)
    const y=R(103+14*S(u/34)+13*S(u/73)+away*0.7)
    if(y>=180)continue
    d(stone,u,y,1,180-y)
    if(rnd()<0.046)pine(u,y+3,R(20+rnd()*37),stone)
  }
  for(let i=-end;i<end;i++){
    const v=((i+end)%span)-span/2
    const side=Math.abs(v)>39
    const arch=47-R(39*Math.sqrt(Math.max(0,1-(v/39)**2)))
    d(stone,i,0,1,side?132:arch)
    d(mist,i,1,1,3)
    if(!side)d(mist,i,arch-4,1,2)
  }
  for(let i=-end;i<=end;i+=span){
    d(mist,i-9,43,18,3)
    d(stone,i-7,41,14,3)
    for(let j=0;j<3;j++)d(stone,i+R(10*rnd()-5),42,1,8+rnd()*17)
  }
  for(const way of [-1,1]){
    const x=way*end
    for(let i=-9;i<76;i++) {
      const v=R(i<16? -33+(i%4) : 25+S(i/8)*9)
      d(stone,x+i*way,v,1,132-v)
    }
    d(stone,x-11,-35,26,5)
    line(stone,x,-35,x,-61,2)
    for(let i=1;i<17;i++){
      d(mist,x+way*i,-58+R(1.5*S(i/4)),1,8-i/3)
    }
  }
})

// A basket on a head, a tall hat, a goose tucked under an arm.
function traders({ctx,d}, age){
  ctx.save()
  ctx.beginPath()
  ctx.rect(-end,-32,end*2,33)
  ctx.clip()
  for(let n=0;n<9;n++){
    const way=n%3?1:-1
    const x=R(way*(age*(15+n%4)-200-n*14))
    const h=10+(n*7)%5
    const stride=Math.floor(age*5+n)%2
    d(ink,x-2,-h,5,h-3)
    d(ink,x-1,-h-4,3,4)
    d(ink,x-2+stride,-3,1,3)
    d(ink,x+1-stride,-3,1,3)
    if(n%4===0)d(ink,x-4,-h-7,9,3)
    if(n%4===1)d(ink,x-4,-h-4,8)
    if(n%4===2){
      d(ink,x+2,-h+4,5,3)
      d(ink,x+5,-h+1,2,4)
    }
    if(n%3===0)d('#ffd289',x+way*4,-6,2,3)
  }
  ctx.restore()
}

export function market(land,w,dt) {
  const open = w.hour()>=18.4 && w.hour()<19.4
  if(!open) land.state.market = 0
  else if(Math.abs(w.hero.x-centre)<425) land.state.market = (land.state.market??0)+dt
}

export function arcade(ctx,{land,w,ox,oy,W,H}) {
  if(ox>4110||ox+W<2650||oy>180||oy+H<-50)return
  const age=land.state.market
  const view=ox+W/2
  ctx.save()
  ctx.translate(centre+R((view-centre)*0.38),street)
  ctx.globalAlpha*=Math.min(0.51,Math.max(0,(880-Math.abs(view-centre))/385))
  ridge(ctx,0,180)
  if(age>0 && age<32)traders(brush(ctx),w.reduced?13:age)
  ctx.restore()
}
