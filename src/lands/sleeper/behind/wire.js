import { edges, from, mountains, skyline } from '../country/ground.js'
import { meet } from '../fits.js'
import { below, leftOf, lineOf, wide } from '../line.js'

// The mountains on the two sides of the cut are painted. The little people who
// get the night mail across them are real. They keep working when the belt stops.
// Like the sleepers in the glass they belong to the country actually going by,
// which can be almost a lap behind what is on the hooks in the Works.
const R = Math.round
const post = 84
const iron = '#20223e'
const glow = '#ffe39a'

function signal({d, disk, ctx}, x, y, lit) {
  d(iron, x - 1, y - 8, 3, 10)
  d(iron, x - 2, y - 11, 5, 6)
  d(lit ? glow : '#995f64', x - 1, y - 10, 3, 3)
  if (!lit) return
  const alpha = ctx.globalAlpha
  ctx.globalAlpha *= 0.16
  disk(glow, x, y - 9, 8)
  ctx.globalAlpha = alpha
}

function summit({d, line}, x, y, hill, way) {
  line(iron, x, y, x - 5, hill + 4, 2)
  line(iron, x, y, x + 5, hill + 4, 2)
  d(iron, x - 3, y - 2, 7, 4)
  d('#977788', x - 2, y - 2, 5, 1)
  for (let v = y + 10; v < hill; v += 8) d(iron, x - 3, v, 7, 1)
  const house = x + way * 9
  // Both feet and the station sit on the same outcrop, even on the
  // steep face of the tunnel where the painted slope is much higher.
  for(let u = -11; u <= 11;u++) {
    const high = R(9*(1-Math.abs(u)/12))
    d('#262940',house+u,hill+6-high,1,high+3)
  }
  line(iron, house, hill + 4, x, hill + 16, 2)
  d(iron, house - 6, hill - 8, 13, 13)
  for(let u = 0; u < 5; u++) d(iron,house - 7 + u,hill - 8 - u,15 - 2*u,1)
  d('#efb382',house - 4, hill - 6, 2, 3)
  d('#bb8c85',house + 1, hill - 6, 3, 3)
}

function mail({d, line},x,y,way,hanging) {
  line(iron, x, y, x+way, y+hanging)
  d(iron, x-2, y-1, 5, 3)
  const left = x+way-7
  const top = y+hanging
  d(iron, left, top, 15, 2)
  d(iron, left+1, top+2, 13, 9)
  d('#944552', left+2, top+6, 11, 4)
  d('#e48a60', left+2, top+6, 11, 1)
  for(const u of [2,6,10])d(u===6?'#e7a875':glow,left+u,top+2,3,3)
  d(iron,left+6+way,top+3,2,3)
  d(glow, left+(way>0?14:0),top+7,1,1)
}

function ropeway(b, x, y, a, z, t) {
  const floor = (letter, dx)=>y + mountains(letter, dx)
  const left = floor(a, wide-post)
  const right = floor(z, post)
  const top = Math.min(left-46,right-46,y+12*16)
  const sag = (u)=>top + R(9 * (1-u*u))
  summit(b,x-post,top,left,-1)
  summit(b,x+post,top,right,1)
  for (let u=-post;u<post;u++) b.d(iron,x+u,sag(u/post),1,1)
  const k = Math.sin(t * 0.46)
  for (const s of [-1,1]) {
    const u = s*k*0.9
    mail(b,x+R(u*post),sag(u),Math.cos(t*0.46)*s<0?-1:1,s===1?6:20)
  }
}

// A pair of dim signals in the windows. When both horizons agree, both
// keepers light their lamps and the cabins can cross above the roofs.
export function wires(b, {land, w, t, ox, W, oy, H}) {
  const {hooks} = lineOf(land)
  const y = land.top + from * 16
  for (let n=0;n<hooks.length;n++) {
    if (below(land,n)) continue
    const at = leftOf(land,n)
    const x = w.reduced ? land.left + R((at-land.left)/wide)*wide : at
    if(x-post-18 > ox+W || x+post+18 < ox || x < land.left+post || x>land.right-post) continue
    const a = hooks[(n+hooks.length-1)%hooks.length], z = hooks[n]
    if (!edges[a] || !edges[z]) continue
    const lit = meet(a,z)
    if(oy+H > land.top+390) {
      signal(b,x-7,y+skyline(a,wide-7),lit)
      signal(b,x+7,y+skyline(z,7),lit)
    }
    if (lit && oy<land.top+380) ropeway(b,x,y,a,z,w.reduced ? 1.4 : t+n*2)
  }
}
