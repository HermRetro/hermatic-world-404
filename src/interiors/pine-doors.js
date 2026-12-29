import { ink } from '../art/brush.js'

// The west threshold is the stump where the sequoia came down. At the other
// end of the gallery the same hollow is still inside a living tree.
export function stump({ d, disk, line }, x, y) {
  for (let i = 0; i < 91; i++) {
    const root = Math.max(0, 1 - i / 42)
    const wide = 33 + Math.round(18 * root * root + Math.sin(i * 0.078))
    const left = x - wide
    d(ink, left - 1, y - i, wide * 2 + 3)
    d('#422739', left + 1, y - i, wide * 2 - 1)
    for (const n of [-3, -2, -1, 1, 2, 3]) {
      const a = x + n * wide * 0.29 + 1.8 * Math.sin(n + i * 0.08)
      d(n < 0 ? '#674052' : '#513449', a - 3, y - i, 5)
      if (n !== 3) d(n < 0 ? '#8d5154' : '#714355', a - 3, y - i)
    }
  }
  disk(ink, x, y - 90, 35, 7)
  disk('#a56054', x, y - 90, 33, 5)
  disk('#77404a', x, y - 90, 26, 3)
  disk('#945554', x, y - 90, 19, 2)
  // A sapling has started in the old cut.
  const shoot = x + 14
  line(ink, shoot, y - 90, shoot - 3, y - 110, 3)
  line('#55956e', shoot, y - 92, shoot - 3, y - 110)
  for (const side of [-1, 1]) {
    const v = y - 105 - side * 5
    for (let i = 0; i < 11; i++) {
      const a = shoot - 2 + side * i
      const h = Math.round(4 * Math.sin(Math.PI * i / 11))
      d('#265354', a, v - h - i / 2, 1, 2 * h + 1)
      d('#6b996b', a, v - h - i / 2, 1, h + 1)
    }
  }
  for (let i = -35; i < 34; i++) {
    if (i > -6 && i < 12) continue
    const h = 4 + Math.round(3 * Math.cos(i * 0.38) + 1.7 * Math.sin(i))
    const top = y - 91 - Math.round(2 * Math.cos(i * 0.26))
    d('#22434a', x + i, top, 1, h + 5)
    d('#376053', x + i, top, 1, h + 2)
    d('#639165', x + i, top, 1, 2)
  }
  for (let i = 0; i < 56; i++) {
    const w = Math.round(19 * Math.sqrt(1 - (i / 56) ** 2)) + 2
    d('#21192f', x - w - 4, y - i, 2 * w + 9)
    d('#915353', x - w - 3, y - i, 2, 1)
    d('#0e1228', x - w, y - i, 2 * w + 1)
    d('#222037', x + w - 2, y - i, 3)
  }
  for (const side of [-1, 1]) {
    const start = x + side * 24
    line(ink, start, y - 23, x + side * 44, y, 4)
    line('#5a3040', start + 1, y - 23, x + side * 44 + 1, y, 2)
  }
}

// The eastern tree grew toward the open platform, leaving a strip of sky
// between its crown and the thicket. A snapped limb holds the pecker.
export function hollowPine({d,line,disk,rnd},x,y){
  for(let up=0;up<129;up++){
    const bend=Math.round(17*(up/129)**2)
    const width=Math.round(22*(1-up/150)+13*Math.max(0,1-up/43)**1.4)
    const at=x+bend
    d(ink,at-width-2,y-up,2*width+5)
    d('#39263a',at-width,y-up,2*width+1)
    for(let i=-2;i<=2;i++){
      const u=at+Math.round(width*(i*0.4+Math.sin(up/13+4*i)*0.08))
      d(i<0?'#69404a':'#503044',u-1,y-up,Math.max(2,width/5))
      if(up<58||i===-2)d(i===-2?'#915154':'#6b3947',u-1,y-up)
    }
  }
  for(let up=0;up<=49;up++){
    const width=Math.round(16*Math.sqrt(1-(up/50)**2))
    const sway=Math.round(2*Math.sin(up/13))
    d('#44253b',x+sway-width-5,y-up,2*width+10)
    d('#975057',x+sway-width-3,y-up,2,1)
    d('#0c1127',x+sway-width,y-up,2*width+1)
    d('#1c2039',x+sway+width-2,y-up,3)
  }
  line(ink,x+9,y-48,x+24,y-64,8)
  line('#6a3843',x+10,y-47,x+25,y-63,5)
  d(ink,x+14,y-63,30,4)
  d('#8d4f49',x+14,y-62,28,2)
  for (const [dx,h,r] of [[-16,89,18],[34,98,24],[4,105,26],[28,119,20],[13,129,14]]) {
    const a=x+dx,v=y-h
    line(ink,x+9,v+17,a,v,6)
    line('#4d3242',x+10,v+16,a+1,v,3)
    disk('#112337',a,v,r+2,12)
    disk('#1c3642',a,v-3,r,11)
    disk('#2b534d',a-3,v-8,r-3,7)
    disk('#42705a',a-3,v-11,r-5,4)
    for(let j=0;j<r;j+=3){
      const u=a-r+2*j
      const edge=v+Math.round((1-Math.abs(j-r/2)*2/r)*9)
      d('#152939',u,edge-5,2,5+rnd()*7)
      if(rnd()>0.55)d('#719266',a-r*0.6+j,v-12-rnd()*3,3)
    }
  }
  disk('#203e40',x+9,y-91,13,5)
  disk('#376354',x+7,y-94,12,3)
}
