import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { foundation, Pixels, sampleFooting, trimFooting } from '@hermretro/hermatic-engine/art'
import { floorAt } from '../atlas.js'
import { brush, ink, peach, violet } from '../brush.js'
import { east } from '../regions/lantern-hollow.js'
import { arch, star, tent } from './details.js'
import { hollow } from './rooms/trail-art.js'

const masonry = { deep: ink, soil: '#37304a', stone: '#70506a' }
const earth = { deep: ink, soil: '#3c2838', stone: '#693942' }
const facades = new WeakMap()

// One small transparent layer per visited entrance. The floor cuts through
// the uphill side, while the downhill side exposes courses of masonry.
export function buildExterior(gate) {
  const { outside, place } = gate
  const tree = place.id === 'pines'
  const ground = place.kind === 'spring' ? (x) => east.surface(x) : floorAt
  const left = outside - (tree ? 133 : 56)
  const right = outside + (tree ? 108 : 56)
  const profile = sampleFooting(left, right, ground)
  const y = Math.round(ground(outside))
  const top = Math.min(profile.top, y) - (tree ? 199 : 96)
  const image = canvas(right - left + 1, profile.bottom - top + 1)
  const ctx = image.getContext('2d')
  ctx.save()
  ctx.translate(-left, -top)
  const b = brush(ctx, outside + 5000)
  const { d, rock, hanging, line } = b
  const p = new Pixels(ctx)
  function base(x, level, a, z, colors = masonry) {
    const foot = sampleFooting(x + a, x + z, ground)
    // Bed the irregular lower edges of rocks and roots against the sill and the uphill bank.
    for (const run of foot.runs) {
      d(colors.deep, run.x, Math.min(level, run.y) - 2, run.width, 2)
    }
    foundation(p, foot, level, colors)
    for (let i = x + a + 4; i < x + z; i += 12) {
      for (let j = level; j < foot.bottom; j += 6) {
        const seam = i + ((j - level) % 12 ? 5 : 0)
        if (seam < x + z) d(ink, seam, j, 1, 6)
      }
    }
  }
  const x = outside
  switch (place.id) {
    case 'pines':
      base(x, y, -52, 52, earth)
      hollow(b, x, y, 149)
      for (const side of [-1, 1]) {
        for (const offset of [31, 40, 46]) {
          const end = x + side * (offset + 5)
          line('#593044', x + side * offset, y - 7, end, ground(end), 3)
        }
      }
      if (x === -1100) {
        const u = x - 98
        base(u, ground(u), -27, 59, earth)
        tent(b, u, ground(u))
      }
      break
    case 'mill':
      if (gate.needs) {
        base(x, y, -49, 49)
        for (let i = -2; i <= 2; i++) rock(x + i * 14, y + 2, 21, 70 - i * i * 9)
        arch(b, x, y, true)
      } else {
        base(x, y, -42, 33)
        d(ink, x - 42, y - 47, 14, 47)
        d('#864551', x - 41, y - 44, 10, 44)
        d(ink, x - 35, y - 65, 69, 65)
        d('#824353', x - 32, y - 61, 62, 61)
        for (let i = 0; i < 6; i++) d('#603546', x - 32, y - 60 + i * 10, 62, 2)
        for (let i = 0; i < 11; i++)
          d(i % 3 === 0 ? '#ad5960' : '#592e45', x - 34 - i, y - 76 + i, 60 + i * 2)
        line(peach, x - 44, y - 66, x + 35, y - 66, 2)
        arch(b, x, y)
      }
      break
    case 'ruins': {
      const sill = y - 4
      base(x, sill, -43, 43)
      for (const dir of [-1, 1]) {
        const a = x + dir * 32
        for (let j = 0; j < 7; j++) rock(a, sill - j * 11, 11, 14)
        hanging(a, sill - 82, 35)
        d(ink, a - 11, sill - 2, 23, 5)
        d('#65465c', a - 10, sill - 1, 18, 2)
        d('#b5776c', a - 10, sill - 1, 9)
      }
      arch(b, x, sill, true)
      star(b, x, sill - 50, 4)
      // Worn steps run out into the low bank, behind the walkable path.
      for (let i = 0; i < 3; i++) {
        const u = x - 23 - i * 3,
          v = sill + i * 4
        d(ink, u, v, 46, 4)
        d('#78576b', u + 1, v, 44, 3)
        d('#d79878', u + 1, v, 24)
        d('#3a304a', u + 6 + i * 5, v, 1, 3)
      }
      break
    }
    case 'caverns':
      base(x, y, -52, 52)
      for (let i = -2; i <= 2; i++) rock(x + i * 15, y, 22, 83 - i * i * 9)
      b.disk(ink, x, y - 34, 23, 32)
      d(ink, x - 22, y - 34, 45, 34)
      break
    case 'observatory':
      base(x, y, -33, 34)
      d(ink, x - 33, y - 69, 68, 69)
      d(violet, x - 31, y - 67, 63, 67)
      for (let j of [-67, -61, -8]) d(peach, x - 33, y + j, 67, 2)
      arch(b, x, y, true)
      break
    default:
      base(x, y, -25, 25)
      arch(b, x, y, true)
  }
  trimFooting(ctx, profile, profile.bottom + 1)
  ctx.restore()
  return { image, left, top }
}

export function exterior(ctx, gate, ox, oy) {
  let facade = facades.get(gate)
  if (!facade) {
    facade = buildExterior(gate)
    facades.set(gate, facade)
  }
  ctx.drawImage(facade.image, facade.left - ox, facade.top - oy)
}
