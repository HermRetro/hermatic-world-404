import { ink, plum, violet } from '../art/brush.js'

const strata = {
  den: [ink, '#394665', '#7789aa', '#cdeaff'],
  glade: [ink, '#263b41', '#3e6355', '#749562'],
  spring: [ink, '#21324a', '#305264', '#548384'],
  dial: [ink, '#472f46', '#794555', '#bc7260'],
  orbit: [ink, '#28264a', '#53537a', '#9886ae'],
  prism: [ink, '#28254a', '#544e81', '#9385bd'],
  caverns: [ink, '#222944', '#374575', '#7688b2'],
  mill: [ink, '#242644', plum, violet],
}

// Heights along each bank, sampled at 16-pixel intervals from left to right.
const ridges = {
  den: [1, 19, 30, 48, 57, 61, 60, 52, 45, 30, 21, 9, 1],
  spring: [1, 7, 26, 33, 64, 71, 66, 64, 66, 54, 29, 22, 1],
  orbit: [1, 27, 41, 106, 114, 72, 67, 58, 42, 44, 17, 9, 1],
  prism: [1, 14, 29, 20, 59, 84, 70, 102, 119, 54, 58, 26, 1],
  caverns: [1, 11, 53, 84, 89, 102, 100, 96, 74, 69, 32, 21, 1],
  mill: [1, 7, 26, 42, 68, 82, 84, 82, 75, 51, 33, 19, 1],
}

// A fissure in the rock widens to a walkable throat. The edge of the
// overhang catches light from the ground, even in the lower caverns.
export function cleft(b, x, y, kind, open = true) {
  const { d } = b
  const [, shade, face, light] = strata[kind] ?? strata.mill
  const height = kind === 'den' ? 43 : kind === 'caverns' ? 65 : 53
  for (let i = 1; i <= height; i++) {
    const a = i / height
    const width = Math.round(
      kind === 'den' ? 28 * Math.sqrt(1 - a * a) : 22 - 6 * a - 16 * Math.max(0, (a - 0.7) / 0.3),
    )
    const lean = kind === 'orbit' || kind === 'spring' ? -8 : 6
    const u = x + Math.round(lean * a + 2 * Math.sin(i * 0.19))
    if (!open) {
      d(ink, u, y - i, 2)
      if (i % 17 > 5) d(face, u + 2, y - i, 1)
      continue
    }
    const left = u - width
    d(shade, left - 6, y - i, 2 * width + 11)
    d(face, left - 5, y - i, 4)
    if (i > 16 && i % 13 > 2) d(light, left - 5, y - i, 1)
    d('#0a1025', left, y - i, 2 * width + 1)
    if (i < height - 7) d(ink, u + width - 4, y - i, 4)
  }
  if (!open) return
  for (let j = 0; j < 4; j++) {
    const w = 5 + j * 3
    d(j === 3 ? face : shade, x - w, y - 12 + 3 * j, w * 2, 2)
    d(j === 3 ? light : face, x - w, y - 12 + 3 * j, w)
  }
}

// At dusk the fireflies reveal a split in a mossy bank. The same
// silhouette holds in daylight so she can find her way back.
function grove(b, x, ground, active) {
  const y=ground(x)
  const {d, disk, rnd}=b
  for (let i=-45;i<=45;i++){
    const foot=ground(x+i)
    const high=1-(Math.abs(i)/46)**1.6
    const fringe=2+3*Math.sin(i*0.4)+rnd()*3
    const height=Math.max(2,Math.round(65*high**0.65+fringe))
    const crest=Math.min(y-1, foot-height)
    d(ink,x+i,crest,1,foot-crest)
    d('#1f3442',x+i,crest+1,1,height*0.85)
    d('#2b4647',x+i,crest+1,1,height*0.42)
    d('#3d6253',x+i,crest+1,1,4+rnd()*4)
    if(i%3===0)d('#749562',x+i,crest,2)
  }
  for (const i of [-32,-26,29,32]){
    const foot=ground(x+i)
    const h=6+(i&7)
    d('#789665',x+i,foot-h,1,h)
    disk(active?'#a9d984':'#51775c',x+i,foot-h,3,1)
    if(active)d('#fcffc1',x+i,foot-h)
  }
  if (active) cleft(b, x, y, 'glade', true)
  else for(let i=2;i<22;i++) d(ink, x+Math.round(2*Math.sin(i*0.32)),y-i,2)
}

// The sun falls on the face of a half-buried wheel. Only the moving
// shadow in its centre is a way in. Keep both sides clear of the bells.
function sunCourt(b,x,ground,active) {
  const {d}=b
  const y=ground(x)
  for(let i=-46;i<=33;i++){
    const h=Math.round(Math.sqrt(Math.max(0,1-(i/35)**2))*48)
    const v=y-Math.max(i<-14?45:10,h)
    const foot=ground(x+i)
    d(ink,x+i,v,1,foot-v+1)
    d('#32283e',x+i,v+2,1,foot-v-2)
    d('#684053',x+i,v+1,1,3)
    d('#a96359',x+i,v)
    if(i<-29)d('#553547',x+i,v+28,1,13)
  }
  if(active) {
    for(let j=0;j<38;j++){
      const half= Math.round(18*Math.sqrt(1-(j/38)**2))
      d('#110f26',x-half,y-j,2*half+1)
      d('#905350',x-half-2,y-j,2)
    }
    for(let j=0;j<3;j++) {
      const dx=7+3*j
      d('#65374c',x-dx,y-11+j*4,2*dx,3)
      d('#dc8856',x-dx,y-11+j*4,dx,1)
    }
  } else {
    d('#251d35',x,y-38,1,37)
    for(let j=-2;j<=2;j++)d('#83515a',x+j*4,y-33+Math.abs(j),2,2)
  }
}

export function outcrop(b, x, ground, kind, active) {
  if(kind==='glade') return grove(b,x,ground,active)
  if(kind==='dial') return sunCourt(b,x,ground,active)
  const { rock, d, rnd } = b
  const y = Math.round(ground(x))
  const colors = strata[kind]
  const ridge = ridges[kind]
  const snowy = kind === 'den'
  // Keep the ridge and scree fixed when a passage is discovered. Each
  // section extends down the slope, including both sides of the millrace.
  for (let i = -96; i <= 96; i++) {
    const j = Math.min(11, Math.floor((i + 96) / 16))
    const h = ridge[j] + (ridge[j + 1] - ridge[j]) * ((i + 96 - j * 16) / 16)
    const u = x + i
    const foot = Math.round(ground(u))
    const v = Math.round(foot - h - rnd() * (snowy ? 1 : 3))
    const seam = Math.sin(i * 0.12) * 4 + Math.sin(i * 0.4) * 1.5
    d(ink, u, v, 1, foot - v)
    d(colors[1], u, v + 1, 1, Math.round(h * 0.83))
    d(colors[2], u, v + 1, 1, Math.max(1, h * 0.3 + seam))
    d(colors[3], u, v + 1, 1, snowy ? 7 + seam * 0.6 : 1 + rnd() * 2)
    if (h > 26) {
      d(colors[2], u, v + h * 0.57 + seam, 1, 3)
      d(ink, u, v + h * 0.67 + seam, 1, 1 + rnd() * 2)
    }
  }
  if (kind !== 'mill') cleft(b, x, y, kind, active)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const u = x + side * (35 + j * 10)
      const v = Math.round(ground(u))
      const h = Math.round(6 + rnd() * (24 - j * 3))
      rock(u, v + 3, 7 + rnd() * 6, h + 3, colors)
      if (snowy) b.disk('#dbedff', u, v - h, 7, 3)
    }
  }
}
