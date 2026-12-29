import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { block, gap, ground } from './block.js'
import { places } from './places.js'

// The brambles. Whoever comes from the lake hears birds in there, and they stop at once. On the other side
// stands somebody who has nothing against thorns at all, see `goat.js`.
const { left, right } = places.brambles
const R = Math.round
const S = Math.sin
const middle = (left + right) / 2
const lasts = 9
const [west, east] = [left - 9, right + 9]
const wide = east - west
const low = Math.max(ground(west), ground(east)) + 4
const [night, dark, green, leaf, lit] = ['#18253a', '#203446', '#28504c', '#3f6951', '#709459']
const [cane, bright, thorn] = ['#543045', '#884250', '#cd8d76']

// ---- the thicket

const share = (x) => (x - west) / wide
const high = (x) => {
  const round = Math.max(0, 1 - Math.abs(2 * share(x) - 1) ** 4.5) ** 0.45
  return round * (113 + S(x * 0.077) * 6 - (x-middle) * 0.11)
}
const tall = 150
const top = low - tall

function draw() {
  const image = canvas(wide, tall)
  const { ctx, d, disk, line } = brush(image.getContext('2d'))
  ctx.translate(-west, -top)
  // The oldest stems root in the bank beyond the narrow gap under the
  // hedge. Leave that slot dark enough to see a parcel slide through.
  const stem = (x, dx) => {
    const y = ground(x)
    line(ink, x-4, y-8, x+dx-4, y-42, 8)
    line('#412539', x-2, y-5, x+dx-2, y-42, 5)
    line(cane, x, y-3, x+dx, y-42, 2)
    line('#472b3b', x+dx/2, y-21, x-dx, y-32, 3)
  }
  for(const [dx,lean] of [[-43,7],[-8,-10],[25,13],[42,-5]]) stem(middle+dx,lean)
  // One mass of dark leaves, with three ledges of new growth in the light.
  for(let x = west+2; x < east-2; x++){
    const y = ground(x)
    const crest = R(y-high(x))+6
    const depth = y-gap-crest
    if(depth < 1) continue
    d(ink,x,crest,1,depth)
    d(night,x,crest+1,1,depth*0.85)
    d(dark,x,crest+1,1,depth*0.54)
  }
  for(let i=-44;i<=44;i+=7){
    const x=middle+i
    const y=ground(x)-23-R(speck(i,4)*13)
    disk(night,x,y-7,10,11)
    disk(dark,x,y-11,11,8)
    disk(night,x-4,y-13,6,4)
  }
  for(const [n,x] of [-43,-27,0,25,42].entries()){
    const at=middle+x
    const crown=R(ground(at)-high(at))+12
    for(let j=2; j>=0; j--){
      const y=crown+j*21
      const a=at+R(3*S(n+j))
      const color=[green,dark,night][j]
      disk(color,a,y+3,15,11)
      disk(color,a-9,y+1,8,8)
      disk(color,a+8,y-1,8,7)
      disk(j===0?leaf:green,a-3,y-6,10,5)
      if(j) continue
      for(let m=0;m<8;m++){
        const u=a-11+R(21*speck(n,2,m))
        const v=y-10+R(5*speck(n,3,m))
        d(lit,u,v,2)
        d(leaf,u-2,v-1,2)
      }
    }
  }
  // A few broad briars cross the leaves. The pale barb points out of
  // the bend, so even a still glimpse tells her this is a thorn bush.
  function briar(start, end, rise) {
    const points=Array.from({length:51},(_,i)=>{
      const u=i/50
      const x=middle+R(start+(end-start)*u)
      return [x,ground(x)-gap-R(4*rise*u*(1-u))]
    })
    const stroke=(color,size)=>{
      const offset = -Math.floor(size/2)
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i], [u,v]=points[i-1]
        line(color,u+offset,v+offset,x+offset,y+offset,size)
      }
    }
    stroke(ink,7)
    stroke(cane,5)
    stroke(bright,2)
    for (let i=5; i<50; i+=9){
      const [x,y]=points[i]
      const side=i<25?-1:1
      line(ink,x+side-1,y-1,x+side*7-1,y-5,3)
      line(thorn,x+side,y,x+side*7,y-4)
      d(bright,x+side-1,y-1,3,2)
    }
  }
  briar(-54, 19, 72)
  briar(-23, 52, 54)
  for(const [dx,rise] of [[-36,69],[16,56]]){
    const x=middle+dx, y=ground(x)-rise
    for(const side of [-1,1]){
      disk(night,x+side*6,y-2,8,6)
      disk(green,x+side*6,y-4,8,5)
      line(leaf,x,y-1,x+side*12,y-6)
    }
    for(const [a,b] of [[-2,0],[3,1],[0,5]]){
      disk(ink,x+a,y+b,3)
      disk('#a83e55',x+a,y+b,2)
      d('#f9a27c',x+a-1,y+b-1)
    }
  }
  return image
}
let image = null

// How far the goat has got. What is left has the marks of its teeth.
const eaten = (u) => (u ? 12 + u * (wide + 6) : 0)
/** Where it stands for that: always with its nose in what is next. */
export const front = (u) => west + eaten(u)

// ---- what comes after

const bloom = still(130, 26, ({ ctx, d }) => {
  ctx.translate(65 - R(middle), 26 - low)
  for (let n = 0; n < 11; n++) {
    const x = R(left + (n + speck(n, 31)) * 9)
    const y = ground(x) + 1
    const h = 4 + R(speck(n, 32) * 9)
    d(ink, x - 1, y - h, 3, h)
    d(green, x, y - h, 1, h)
    d(leaf, x + 1, y - R(h * 0.5), 2, 1)
    d(leaf, x - 2, y - R(h * 0.3), 2, 1)
    const tone = ['#ffffff', '#ffcc87', '#f0776a', '#c9a6ff'][n % 4]
    d(ink, x - 2, y - h - 2, 5, 4)
    d(tone, x - 1, y - h - 2, 3, 3)
    d(tone, x - 2, y - h - 1, 5, 1)
    d(n % 4 === 1 ? '#a45658' : '#ffcc87', x, y - h - 1)
  }
  // Two stumps it had no more room for.
  for (const x of [left + 21, right - 26]) {
    d(ink, x - 1, ground(x) - 7, 5, 8)
    d(cane, x, ground(x) - 6, 3, 7)
    d(bright, x, ground(x) - 6, 3)
  }
})

// ---- the birds

const birds = [
  [-1226, 0],
  [-1196, 1],
]
function bird({ d }, x, y, way, sings) {
  d(ink, x - 3, y - 5, 7, 6)
  d(ink, x + way * 2 - 2, y - 7, 5, 4)
  d('#bf7161', x - 2, y - 4, 5, 4)
  d('#ffcc87', x - 1, y - 2, 3, 2)
  d('#bf7161', x + way * 2 - 1, y - 6, 3, 3)
  d(ink, x + way * 2 + (way > 0 ? 0 : 0), y - 5)
  d('#ffdd87', x + way * (sings ? 5 : 4), y - 5, sings ? 2 : 1, 1)
  d(ink, x - way * 5, y - 3, 3, 2)
}

export const brambles = block({
  id: 'brambles',
  tall: 114,
  lasts,
  start(it) {
    it.still = false
    it.sung = 0
  },
  step(it, w) {
    if (it.since !== null) return
    // They sing for whoever does not come too near.
    it.still = Math.abs(w.hero.x - middle) < 150
    if (it.still || w.ticks % 130 || w.hour?.() > 21) return
    it.sung = w.time
    w.noise('bird', middle, it.y - 100)
  },
  opens(it, w) {
    if (w.ticks % 8) return
    const x = front(it.since / lasts)
    w.puff({
      x,
      y: ground(x) - 14 - (w.ticks % 5) * 14,
      vy: -14,
      spread: 24,
      count: 3,
      colors: [green, leaf, cane],
    })
  },
  paint(it, b, w, t, u) {
    const { ctx } = b
    if (it.since === Infinity) return bloom(ctx, middle, low)
    if (u > 0.4) {
      const open = R(u * 130)
      ctx.save()
      ctx.beginPath()
      ctx.rect(west, top, open - 12, tall)
      ctx.clip()
      bloom(ctx, middle, low)
      ctx.restore()
    }
    image ??= draw()
    if (!u) ctx.drawImage(image, west, top)
    else
      for (let v = 0; v < tall; v += 5) {
        // Goats eat as high as they can reach, and what hangs above comes down by itself a little later.
        const bite = R(eaten(u) + speck(v, R(u * 14)) * 7 - Math.max(0, tall - 40 - v) * 0.13)
        if (bite >= wide) continue
        const from = Math.max(0, bite)
        ctx.drawImage(image, from, v, wide - from, 5, west + from, top + v, wide - from, 5)
      }
    if (u) return
    for (const [x, n] of birds) {
      const sings = !it.still && (w.time - it.sung + n * 0.3) % 2 < 0.5
      const hop = sings && !w.reduced ? 1 : 0
      bird(
        b,
        x,
        R(ground(x) - high(x) + 7) - hop,
        it.still ? Math.sign(w.hero.x - x) || 1 : n % 2 ? 1 : -1,
        sings,
      )
    }
  },
})
