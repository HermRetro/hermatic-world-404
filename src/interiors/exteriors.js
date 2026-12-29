import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { foundation, Pixels, sampleFooting, trimFooting } from '@hermretro/hermatic-engine/art'
import { floorAt } from '../trails/atlas.js'
import { brush, ink, peach, violet, rose } from '../art/brush.js'
import { east } from '../trails/regions/lantern-hollow.js'
import { arch, stonePassage } from './details.js'
import { hollowPine, stump } from './pine-doors.js'
import { outcrop } from './recess.js'
import { buildMouth } from '../trails/scenery/passage-art.js'

const masonry = { deep: ink, soil: '#37304a', stone: '#70506a' }
const facades = new WeakMap()

// The crypt is a single surviving arch. One low side room supports the
// little stained window. The vanished upper storeys belong to the skyline.
function ruinedHall(b, x, y) {
  const { d, disk, rnd } = b
  const wall='#3f2c43'
  for(let dx=-77;dx<=48;dx++){
    const a=x+dx
    const rise=dx<-37? 51 : dx>36 ? 12 : Math.round(38+Math.sqrt(Math.max(0,37**2-dx**2)))
    const v=y-rise
    d(ink,a,v,1,floorAt(a)-v)
    d(wall,a,v+2,1,rise-2)
    d('#704253',a,v+2,1,3)
    if(dx<20)d('#9e5c58',a,v,1,1)
    if(dx<-38 || dx>34 || dx%7<2){
      const moss=1+Math.round(rnd()*2+Math.sin(dx*0.27)*2)
      d('#36504a',a,v-1,1,moss+1)
      d('#6f7855',a,v-2)
    }
  }
  for(const dy of [0,1,2]){
    const v=y-11-15*dy
    d('#2b233c',x-66,v,35,2)
    d('#2b233c',x-61+11*(dy%2),v-13,2,13)
  }
  // The missing light fits against both jambs.
  d(ink,x-66,y-51,22,26)
  d('#784455',x-65,y-49,20,22)
  d('#965351',x-66,y-27,22,2)
  stonePassage(b,x,y)
  disk(ink,x,y-68,7,8)
  disk('#985855',x,y-68,5,6)
  d('#df9763',x-1,y-72,3,8)
  d(peach,x,y-72,1,4)
  d('#452939',x-31,y-3,63,3)
  d('#af6957',x-29,y-3,59)
}

function millEntry(b, x, y) {
  const { d } = b
  // Lean-to rafters meet the tower already painted into the lake panorama.
  d(ink, x - 52, y - 70, 89, 70)
  for (let i = 0; i < 7; i++) {
    const a = y - 69 + i * 10
    d('#824353', x - 50, a, 84, 9)
    d('#aa5855', x - 50, a, 84, 2)
    d('#603546', x - 50, a + 7, 84, 2)
  }
  for (let i = -54; i < 43; i++) {
    const v = y - 92 + Math.round((i + 54) * 0.17)
    d(ink, x + i, v, 1, y - 65 - v)
    d(i % 12 ? '#964454' : '#602e44', x + i, v + 2, 1, 8)
    d(peach, x + i, v + 2)
    d('#be645b', x + i, v + 10, 1, 2)
  }
  for (const a of [x - 51, x + 29]) {
    d(ink, a, y - 65, 7, 65)
    d('#603546', a + 1, y - 65, 4, 65)
    d(rose, a + 1, y - 65, 1, 65)
  }
  arch(b, x, y)
}

function vestibule(b, x, y) {
  const { d } = b
  // Continue the dome's cornice through the west wing.
  d(ink, x - 41, y - 76, 94, 76)
  d('#454573', x - 39, y - 73, 90, 73)
  for (let j of [-74, -67, -9]) {
    d('#1b1836', x - 43, y + j, 95, 5)
    d('#f9af67', x - 42, y + j, 94, 2)
  }
  for (const i of [-36, 30]) {
    d(violet, x + i, y - 62, 6, 53)
    d('#8882ae', x + i, y - 62, 2, 53)
  }
  arch(b, x, y, true)
}

// Paint below the lowest point, then cut the whole silhouette along the
// collision contour. There is no flat platform between a slope and its rock.
export function buildExterior(gate, active = true) {
  const { outside: x, place, site } = gate
  if (site) {
    const mouth = buildMouth(site, active)
    return { image: mouth.image, left: x + mouth.left, top: site.y + mouth.top }
  }
  const tree = place.id === 'pines'
  const ground = place.kind === 'spring' ? (x) => east.surface(x) : floorAt
  const left = x - (tree ? 133 : 112)
  const right = x + 112
  const profile = sampleFooting(left, right, ground)
  const y = Math.round(ground(x))
  const top = Math.min(profile.top, y) - (tree ? 199 : 151)
  const image = canvas(right - left + 1, profile.bottom - top + 1)
  const ctx = image.getContext('2d')
  ctx.save()
  ctx.translate(-left, -top)
  const b = brush(ctx, x + 5000)
  const base = (a, z, level = y) =>
    foundation(new Pixels(ctx), sampleFooting(x + a, x + z, ground), level, masonry)
  if (tree) {
    // The old campsite has grown over. The lower root reaches the same bank.
    const start = x === place.doors[1].outside ? -132 : -52
    for (let i = start; i <= 52; i++) {
      const v = ground(x + i)
      const h = Math.round(
        10 + 5 * Math.sin(i * 0.09) + 10 * Math.max(0, 1 - Math.abs(i + 98) / 38) + b.rnd() * 4,
      )
      const edge = Math.min(y - 1, Math.max(v - (i - start + 1) * 2, Math.min(y, v) - h))
      b.d('#282d37', x + i, edge, 1, v - edge + 1)
      b.d('#52735a', x + i, edge, 1, 3)
    }
    if (x === place.doors[0].outside) stump(b, x, y)
    else hollowPine(b, x, y)
    for (const side of [-1, 1]) {
      for (const offset of [31, 40, 46]) {
        const end = x + side * (offset + 5)
        b.line('#593044', x + side * offset, y - 7, end, ground(end), 3)
      }
    }
  } else if (place.id === 'mill' && !gate.needs) {
    base(-52, 36)
    millEntry(b, x, y)
  } else if (place.id === 'observatory') {
    base(-41, 52)
    vestibule(b, x, y)
  } else if (place.id === 'ruins') {
    base(-77, 48, y - 4)
    ruinedHall(b, x, y - 4)
  } else if (place.id !== 'cabin' && place.kind !== 'tide') {
    outcrop(b, x, ground, place.kind ?? place.id, active)
    if (gate.needs) stonePassage(b, x, y, active)
  }
  trimFooting(ctx, profile, profile.bottom + 1)
  ctx.restore()
  return { image, left, top }
}

export function exterior(ctx, gate, ox, oy, active = true) {
  let facade = facades.get(gate)
  if (!facade || facade.active !== active) {
    facade = { ...buildExterior(gate, active), active }
    facades.set(gate, facade)
  }
  ctx.drawImage(facade.image, facade.left - ox, facade.top - oy)
}
