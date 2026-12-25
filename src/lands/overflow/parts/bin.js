import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { chain } from '../../kit/parts/rides/art.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'

// The basket without a bottom, eight squares across, plaited like a creel, on a chain from the roof.
const ink = '#0e1530'
const R = Math.round
const [wide, tall] = [128, 112]
const iron = { light: '#a9a2c0', face: '#605878', dark: '#3a3656', deep: '#242644' }

// How far its side has come in at a height: it is a little narrower below.
const lean = (v) => R((v / tall) * 9)

let front = null
let back = null
function woven(near) {
  const image = canvas(wide + 16, tall + 16)
  const b = brush(image.getContext('2d'))
  b.ctx.translate(8, 6)
  const [strand, shade] = near ? ['#7d7497', '#4a4264'] : ['#3a3656', '#2a2a4c']
  // The strands go over and under each other, and there are gaps to look through.
  for (let v = 4; v < tall - 5; v += 9)
    for (let u = lean(v) + 14; u < wide - lean(v) - 14; u += 12) {
      const over = (R(v / 9) + R(u / 12)) % 2
      if (near && over) continue
      b.d(ink, u - 1, v - 1, 14, 5)
      b.d(over ? shade : strand, u, v, 12, 3)
      if (near) b.d('#a9a2c0', u, v, 12, 1)
    }
  for (let u = 14; u < wide - 13; u += 12)
    b.line(shade, u, 2, u + (u < wide / 2 ? 1 : -1) * lean(tall) * 0.6, tall - 6, near ? 1 : 2)
  if (!near) return image
  // Its sides are thick enough to stand on.
  for (const side of [0, 1])
    for (let v = 0; v < tall; v++) {
      const u = side ? wide - 14 - lean(v) : lean(v)
      b.d(ink, u - 1, v, 16, 1)
      b.d(v % 9 < 2 ? ink : v % 18 < 9 ? '#605878' : '#7d7497', u, v, 14, 1)
      b.d('#a9a2c0', u, v, 2, 1)
      if (v % 13 === 5) b.d('#9f514b', u + 4, v, 5, 1)
    }
  b.d(ink, -3, -3, wide + 6, 8)
  b.d('#7d7497', -2, -2, wide + 4, 5)
  b.d('#fff3d6', -2, -2, wide + 4, 1)
  b.d('#605878', 14, 1, wide - 28, 2)
  // The bottom broke out long ago. The edge is still sharp.
  for (let u = lean(tall) + 2; u < wide - lean(tall) - 2; u += 7)
    b.d(u % 3 ? '#9f514b' : '#605878', u, tall - 5, 5, 3 + ((u * 5) % 7))
  return image
}

const basket = {
  layer: -4,
  box(it) {
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - tall]
    return [
      { left, right: left + 16, top, bottom: top + tall },
      { left: left + wide - 16, right: left + wide, top, bottom: top + tall },
    ]
  },
  start: (it) => (it.roof = undefined),
  paint(it, b, w) {
    back ??= woven(false)
    front ??= woven(true)
    it.roof ??= surfaceFrom(w, it.x, it.y - tall - 20, 420, -1) ?? it.y - tall - 200
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - tall]
    const knot = top - 46
    chain(b, it.x, it.roof - 3, knot, 0, iron)
    b.d(ink, it.x - 9, it.roof - 4, 18, 9)
    b.d('#605878', it.x - 8, it.roof - 3, 16, 6)
    b.d('#a9a2c0', it.x - 8, it.roof - 3, 16, 1)
    for (const side of [-1, 1]) {
      b.line(ink, it.x - 1, knot - 1, it.x + side * (wide / 2 - 8) - 1, top, 4)
      b.line('#a9a2c0', it.x, knot, it.x + side * (wide / 2 - 8), top, 1)
    }
    b.disk(ink, it.x, knot, 6)
    b.disk('#605878', it.x, knot, 4)
    b.d('#a9a2c0', it.x - 2, knot - 4, 4, 1)
    b.ctx.drawImage(back, left - 8, top - 6)
    // Somebody once threw something away and it caught in the wire.
    b.disk('#6f86ad', left + 98, top + 84, 6)
    b.disk('#e4f0f5', left + 97, top + 83, 5)
    b.d('#a9bfd6', left + 94, top + 84, 6, 1)
    b.ctx.drawImage(front, left - 8, top - 6)
  },
}

/** Stands with the lower edge of its broken bottom where it is put. Its two sides are solid, its mouth is open. */
export const bin = (more = {}) => ({ kind: basket, w: wide, h: tall, free: true, ...more })
