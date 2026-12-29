import { cream, ink, peach, rose } from '../art/brush.js'
import { star } from '../interiors/details.js'
import { orbitPath } from './trials.js'

const S = Math.sin

function catchRing({ disk }, x, y, on) {
  disk(ink, x, y, 7)
  disk(on ? cream : peach, x, y, 5)
  disk(ink, x, y, 3)
  if (on) disk(cream, x, y, 1)
}

function tide(b, q, y, c) {
  const { d } = b
  const [a,z] = q.points
  d(ink,a,y+5,z-a,5)
  d(c,a,y+7,z-a,1)
  q.points.forEach((x, i) => {
    const high = q.raised === i || q.ready
    const h = high ? 31 : 6
    d(ink,x-4,y-h,9,h+8)
    d(c,x-2,y-h,4,h+8)
    d(ink,x-21,y-4,43,7)
    d(peach,x-19,y-2,39,3)
    catchRing(b,x,y-h-3,high)
    if (high) star(b,x,y-h-16,3,c)
  })
  if (q.raised < 0 && q.charge > 0)
    d(cream,(a+z)/2 - 35*q.charge,y+6,70*q.charge,3)
}

function glade(b, q, y, c, t) {
  const { d, line, disk } = b
  const [x] = q.points
  for (let i = -1; i <= 1; i++) {
    const u = x + i*22
    const v = y - 52 + Math.abs(i)*10
    line(ink,x,y-2,u,v,4)
    line('#85b674',x+1,y-2,u+1,v,2)
    disk(ink,u,v,8,10)
    disk(rose,u,v,6,8)
    disk(ink,u,v-3,5)
    const r = Math.max(0,1 - Math.max(0,3*q.charge-i-1))
    const fx = u + (i*12 + 6*S(t*3+i))*r
    const fy = v - 3 - r*(25 + 8*S(t*2+i*2))
    disk(r ? '#466443' : c,fx,fy,4)
    d(cream,fx-1,fy-2,3,4)
    if(r) for(const side of [-1,1]) d(c,fx + side*4-1,fy-3,3,2)
    if (!r) star(b,u,v-3,5)
  }
  if (q.lamp) star(b,x,y-76,6,c)
}

function spring(b, q, y, c, t) {
  const { d, line } = b
  q.points.forEach((x,i) => {
    const side = i ? 1 : -1
    const inward = q.parts[i]
    const end = inward ? 307 + side*6 : x + side*25
    const spout = x + (inward ? -19 : 12)*side
    line(ink,307,y-77,x,y-56,6)
    line(c,307,y-77,x,y-56,3)
    line(ink,2*x-spout,y-63,spout,y-47,6)
    line(rose,2*x-spout,y-62,spout,y-46,4)
    line(peach,2*x-spout,y-62,spout,y-46)
    line(ink,x,y-54,x,y-23,3)
    line(peach,x+1,y-54,x+1,y-23)
    catchRing(b,x,y-23,inward)
    for(let j=0;j<18;j++){
      const p = ((t*1.6+j/18)%1)
      d(j%4 ? c : cream,spout+(end-spout)*p,y-46+44*p*p,2,3)
    }
    d(c,end-6,y-3,13,3)
  })
}

function dial(b, q, y, c) {
  const { d, line, disk } = b
  const [x] = q.points
  disk(ink,x,y-7,17,7)
  disk(c,x,y-7,15,5)
  disk(ink,x,y-7,12,3)
  if(q.shadow !== null && q.shadow > 216){
    line(ink,q.shadow,y-7,q.shadow+62,y-4,5)
    disk(ink,q.shadow,y-7,5)
    d(peach,q.shadow-1,y-13,2,7)
  }
  if(q.charge > 0){
    d(cream,x-12,y-8,q.charge*24,3)
    if(q.ready) star(b,x,y-20,5)
  }
}

function prism(b, q, y, c) {
  const { d, line, disk } = b
  const [a,z] = q.points
  const v = y-46
  for (const dy of [-2,2]) d(ink,a,y-24+dy,z-a,2)
  d(cream,z,v,48,2)
  for (const i of [1,0]) {
    const x = q.points[i], n = q.parts[i]
    const through = n === (i ? 1 : 2)
    const lit = i || q.parts[1] === 1
    const h = through ? 0 : n === 0 ? -31 : 25
    const u = x - (through ? (i ? z-a : 58) : 44)
    line(ink,x,v,u,v+h,4)
    line(lit ? c : '#735784',x,v,u,v+h,2)
    disk(ink,x,v,13)
    line(lit ? cream : c,x-7,v-7*(n-1),x+7,v+7*(n-1),3)
    catchRing(b,x,y-23,lit && through)
  }
}

function den(b, q, y, c) {
  const { d, line, disk } = b
  q.points.forEach((x,i)=>{
    if (q.parts[i]) {
      for(const j of [-1,1]) d(ink,x+6*j,y-3,5,3)
      return
    }
    disk(ink,x,y-4,23,8)
    disk(c,x,y-6,21,7)
    for(const j of [-1,1]) line(ink,x+10*j,y-8,x+3*j,y-2,2)
    d(ink,x-2,y-8,4,10)
    // A pair of heels and toe prints above the fracture.
    for(const j of [-1,1]){
      disk(ink,x+7*j,y-19,4,6)
      disk(c,x+7*j,y-19,2,4)
      d(ink,x+7*j-2,y-29,4,3)
    }
  })
}

function orbit(b, q, y, c) {
  const v = y-24
  const [start,middle,end] = orbitPath.map((i)=> q.points[i])
  // A single comet track, from the great star to the smallest.
  for(const [x,dy,z,dz] of [[start,0,middle,-29],[middle,-29,end,10]]){
    b.line(ink,x,v+dy,z,v+dz,4)
    b.line(c,x,v+dy,z,v+dz)
  }
  orbitPath.forEach((i,n)=>{
    const x = q.points[i]
    const h = v + [0,-29,10][n]
    const r = 10-3*n
    b.disk(ink,x,h,r+4)
    star(b,x,h,r,q.parts[i] ? cream : c)
    if(q.parts[i]) b.disk(cream,x,h,r-1)
  })
}

const draw = { tide, glade, spring, dial, prism, den, orbit }

export function experiment(b, room, t) {
  const { place: { kind, color, devices }, trial: q } = room
  if (!q) return
  const { x, floor: { y } } = devices[0]
  draw[kind](b,q,y,color,t)
  if (q.ready || q.pulse > 0) {
    const length = q.points[0] - x - 18
    b.d(ink,x+18,y-16,length,5)
    b.d(color,x+18,y-15,length,2)
    if(q.ready) star(b,x,y-46,9)
    else b.disk(cream,x+18+(t ? 1-q.pulse : 1)*length,y-14,3)
  }
}
