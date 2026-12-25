import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

const R = Math.round
const [dark, body, light] = ['#1f2746', '#6b7ba6', '#dfe3da']

const drop = (it, u) => 4 * it.sag * (u / it.w) * (1 - u / it.w)

// It never moves, and it is longer than two screens: drawn once, and then it is one picture.
function strand(it) {
  const image = canvas(it.w, R(it.sag) + 6)
  const b = brush(image.getContext('2d'), 5)
  for (let u = 0; u < it.w; u += 2) {
    const y = R(drop(it, u)) + 1
    b.d(dark, u, y - 1, 2, 5)
    b.d(body, u, y, 2, 3)
    if (u % 10 < 5) b.d(light, u, y, 2, 1)
  }
  return image
}

const cableKind = {
  layer: -4,
  paint(it, b) {
    const left = R(it.x - it.w / 2)
    it.strand ??= strand(it)
    b.ctx.drawImage(it.strand, left, R(it.y) - 1)
    for (const [x, way] of [
      [left, 1],
      [left + it.w, -1],
    ]) {
      const y = R(it.y)
      b.d(dark, x - (way > 0 ? 4 : 12), y - 9, 16, 21)
      b.d('#2f7f97', x - (way > 0 ? 3 : 11), y - 8, 14, 19)
      b.d('#6fa9bd', x - (way > 0 ? 3 : 11), y - 8, 14, 2)
      for (const v of [-4, 6]) b.d('#dfe3da', x - (way > 0 ? 1 : 9), y + v, 2, 2)
      b.disk(dark, x + way * 13, y + 1, 7, 7)
      b.disk('#c57351', x + way * 13, y + 1, 5, 5)
      b.disk('#ffcc87', x + way * 13, y, 2, 2)
    }
  },
}

/** A steel cable from rock to rock, with a plate and a wheel at each end. Its square is under its left end. */
export const cable = ({ long, sag = 0.7, ...more }) => ({
  kind: cableKind,
  w: long * size,
  h: size,
  dx: ((long - 1) * size) / 2,
  free: true,
  ...more,
  sag: sag * size,
})
