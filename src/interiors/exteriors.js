import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { foundation, Pixels, sampleFooting, trimFooting } from '@hermretro/hermatic-engine/art'
import { floorAt } from '../trails/atlas.js'
import { brush, ink, peach, violet, rose } from '../art/brush.js'
import { east } from '../trails/regions/lantern-hollow.js'
import { arch, stonePassage } from './details.js'
import { hollow } from './rooms/trail-art.js'
import { outcrop } from './recess.js'
import { buildMouth } from '../trails/scenery/passage-art.js'

const masonry = { deep: ink, soil: '#37304a', stone: '#70506a' }
const facades = new WeakMap()

function ruinedHall(b, x, y) {
  const { d, rock, hanging, rnd } = b
  // The surviving lintel carries a broken wall, with the remains of two
  // window bays on its longer, east side.
  for (let i = -4; i <= 5; i++) {
    const u = x + i * 18 - 9
    const rows = [2, 4, 7, 8, 8, 9, 9, 6, 4, 2][i + 4]
    for (let j = 0; j < rows; j++) {
      const v = y - 12 * (j + 1)
      const a = u - (j % 2) * 5
      d(ink, a, v, 19, 13)
      d(rnd() > 0.5 ? '#684057' : '#784559', a + 1, v + 1, 17, 10)
      d('#ad6862', a + 1, v + 1, 15, 2)
      d('#492f46', a + 2, v + 9, 16, 2)
      if (j === rows - 1) {
        d('#466053', a, v - 2, 16, 4)
        d('#93975b', a + 1, v - 2, 11)
      }
    }
  }
  for (const [dx, h] of [
    [-49, 24],
    [40, 37],
    [59, 24],
  ]) {
    const a = x + dx
    d(ink, a - 6, y - 18 - h, 13, h)
    b.disk(ink, a, y - 18 - h, 6)
    d('#412b43', a + 3, y - 18 - h, 2, h)
    d('#bc7469', a - 8, y - 19, 17, 3)
  }
  for (const [dx, top] of [
    [-34, 84],
    [29, 108],
    [68, 48],
  ])
    hanging(x + dx, y - top, 18 + rnd() * 29)
  stonePassage(b, x, y)
  for (let i = 0; i < 3; i++) {
    const u = x - 23 - i * 3,
      v = y + i * 2
    d(ink, u, v, 46 + 6 * i, 3)
    d('#78576b', u + 1, v, 44 + 6 * i, 2)
    d('#d79878', u + 1, v, 24)
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const a = x + side * (36 + i * 10)
      rock(a, floorAt(a) + 3, 8 + rnd() * 5, 9 + rnd() * 12)
    }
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
      const edge = Math.max(v - (i - start + 1) * 2, Math.min(y, v) - h)
      b.d('#282d37', x + i, edge, 1, v - edge + 1)
      b.d('#52735a', x + i, edge, 1, 3)
    }
    hollow(b, x, y, 149)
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
    base(-81, 99, y - 4)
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
