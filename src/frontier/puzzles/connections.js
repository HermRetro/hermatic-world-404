import { cream, ink, peach, plum } from '../../art/brush.js'
import { conduits } from './conduits.js'
import { tether } from '../art/responses.js'
import { brass, bronze, glint } from './details.js'

export const rayOffset = (aim) => (aim * 2 - 3) * 10

// Carry the same beam through the receiver and into the next prism. The
// etched guide stays visible in the dark, even on the far side of a gap.
function relay({ line, d }, a, b, t) {
  const x = b.x + rayOffset(b.target),
    y = b.y - 92
  if (b.on) {
    line('#ff7696', x - 1, y - 1, a.x - 1, a.y - 49, 3)
    line(cream, x, y, a.x, a.y - 48)
  }
  const span = x - a.x
  for (let u = (t * 34) % 12; u < span; u += 12) {
    const v = y + ((a.y - 48 - y) * u) / span
    d(b.on ? glint : '#ffebbd99', x - u, v, 3, 2)
  }
}

function drive({ line, disk, d }, a, b, belt, motion, age) {
  const y = a.y - 64,
    end = b.y - 64
  const mid = (a.x + b.x) / 2,
    cy = (y + end) / 2
  const span = b.x - a.x
  const engaged = motion && motion.index <= a.index && b.previous !== b.value
  const travel = engaged ? (age - 0.24 * (a.index - motion.index)) / 0.24 : -1
  const moving = travel >= 0 && travel <= 1
  const sag = belt && !a.on ? 17 : 0
  const tension = engaged && belt && a.on && a.value !== a.previous ? 17 * Math.max(0, 1 - travel) : sag
  for (const side of [-1, 1]) {
    let u = a.x,
      v = y + side * 8
    for (let j = 1; j <= 14; j++) {
      const p = j / 14
      const x = a.x + p * span
      const h = y + (end - y) * p + side * 8 + (side > 0 ? 4 * p * (1 - p) * tension : 0)
      line(ink, u - 1, v - 1, x - 1, h - 1, 3)
      line(belt ? bronze : brass, u, v, x, h)
      if (j % 2 === 0) d(moving && Math.abs(p - travel) < 0.13 ? glint : peach, x, h - 1, 2, 3)
      u = x
      v = h
    }
  }
  if (belt) {
    const h = cy + 8 + tension
    line(ink, mid - 1, h, mid - 1, h + 7, 3)
    d(peach, mid, h, 1, 6)
    disk(ink, mid, h + 9, 5)
    disk(a.on ? glint : brass, mid, h + 9, 3)
  } else {
    // The teeth are punched into a single bar. Light travels along it
    // only as far as the hand that actually turns.
    line(ink, a.x - 2, y - 2, b.x - 2, end - 2, 5)
    line('#855361', a.x - 1, y - 1, b.x - 1, end - 1, 3)
    for (let j = 2; j <= 9; j++) {
      const x = a.x + (j * span) / 11,
        v = y + ((end - y) * j) / 11
      const color = moving && Math.abs(travel - j / 11) < 0.15 ? glint : brass
      for (let k = 0; k < 4; k++) {
        d(ink, x + k, v - 4 + k, 3, 9 - 2 * k)
        d(color, x + k, v - 3 + k, 1, 7 - 2 * k)
      }
    }
    if (moving) {
      disk('#cafaff58', a.x + span * travel, y + (end - y) * travel, 8)
      disk(cream, a.x + span * travel, y + (end - y) * travel, 3)
    }
  }
}

function mycelium({ d }, a, b, f) {
  const ox = Math.round(f.ox)
  const pulse = f.away?.reaction
  const source = pulse?.index === a.index ? a : pulse?.index === b.index ? b : null
  const root=x=>f.ground(x+ox)-6+2*Math.sin((x+ox)/6)
  for (let x = a.x; x < b.x; x += 2) {
    const y = root(x)
    const live = x < (a.x + b.x) / 2 ? a.on : b.on
    const feeding =
      source &&
      !f.reduced &&
      pulse.tool !== 'cable' &&
      Math.abs(Math.abs(x - source.x) - pulse.age * 440) < 14
    d(ink, x, y - 1, 3, 5)
    d(feeding ? cream : live ? '#38c0ae' : plum, x, y, 2, 3)
    d(live ? glint : '#b394b9', x, y, 2)
  }
  // A bud on a cut-off root repeats the nodes of the unseen cap. A
  // narrow screen still shows which neighbours a tap has fed.
  for(const end of [a,b]){
    if(end.x>=19 && end.x<f.W-19)continue
    const side=end===a?-1:1
    const x=(end===a?b:a).x+side*40
    if(x<6||x>=f.W-6)continue
    const h=root(x)
    d(ink,x-2,h-11,5,12)
    d('#70bdb4',x,h-10,1,11)
    for(let j=0;j<3;j++){
      const u=x+(j-1)*5, v=h-10-Math.min(j,2-j)*2
      d(ink,u-2,v-2,5,6)
      d(j<end.value?glint:'#87577b',u-1,v-1,3,3)
    }
  }
}

export function connections(b, f, sockets, complete, motion, age) {
  if (f.id === 'shore' || f.id === 'frost') return conduits(b, f, sockets, complete, motion, age)
  if (f.id === 'glass') {
    const last = sockets[2],
      x = last.x,
      y = last.y - 48
    // The collector takes sunlight from the east. This ray is always
    // present even if all three housings have been turned into the dark.
    for (let i = 0; i < 108; i++) {
      const h = Math.round(i * 0.58)
      b.d('#ffe7842d', x + i, y - h - 2 - i * 0.07, 1, 5 + i * 0.14)
      b.d(i < 68 ? '#ffd37e' : '#ffecbe8d', x + i, y - h, 1, 2)
      if ((i + Math.floor(f.t * 38)) % 15 < 3) b.d('#fff6cd', x + i, y - h - 1, 1, 3)
    }
    b.disk('#fffdb040', x, y, 23)
  }
  if (f.id === 'root' && motion?.tool === 'cable' && age < 0.66 && sockets[motion.other]) {
    const a = sockets[motion.other],
      next = sockets[motion.index]
    tether(b, f, a.x, next.x, a.y - 15, next.y - 15, age)
  }
  for (let i = 0; i < sockets.length - 1; i++) {
    const a = sockets[i],
      next = sockets[i + 1]
    if (next.x < -40 || a.x > f.W + 40) continue
    switch (f.id) {
      case 'amber':
      case 'silent':
        drive(b, a, next, f.id === 'amber', motion, age)
        break
      case 'glass':
        relay(b, a, next, f.t)
        break
      case 'root':
        mycelium(b, a, next, f)
        break
    }
  }
}
