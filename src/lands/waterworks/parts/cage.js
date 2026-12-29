import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { named } from './house.js'
import { held, pulse } from './pulse.js'

// The lamps of the house: a bulb in a cage on a bracket of brass, screwed to the wall. They burn on the same
// current as everything else. As long as water runs somewhere they sink, one a little later than the other, and
// while the great wheel strains they nearly go out.
const [wide, tall] = [22, 24]
const at = -10
const radius = 66

const drawing = still(wide, tall, ({ d, disk }, w, h) => {
  const x = w / 2
  d(ink, x - 6, 0, 12, 6)
  d('#a85c50', x - 5, 1, 10, 4)
  d('#ffcc87', x - 5, 1, 10, 1)
  disk(ink, x, 13, 8, 9)
  disk('#ed965b', x, 13, 7, 8)
  disk('#ffcc87', x, 13, 5, 6)
  disk('#fff3bb', x, 13, 3, 4)
  for (const u of [-4, 0, 4]) d('#6d3945', x + u, 5, 1, 16)
  for (const v of [9, 16]) d('#6d3945', x - 7, v, 15, 1)
  d(ink, x - 3, h - 3, 6, 3)
  d('#a85c50', x - 2, h - 3, 4, 2)
})
// The thread alone, for as long as it is starved.
const faint = still(wide, tall, ({ d, disk }, w) => {
  const x = w / 2
  disk('#7a4348', x, 13, 7, 8)
  disk('#a85c50', x, 13, 4, 5)
  d('#ffcc87', x - 2, 12, 5, 2)
  for (const u of [-4, 0, 4]) d('#54303f', x + u, 5, 1, 16)
  for (const v of [9, 16]) d('#54303f', x - 7, v, 15, 1)
})

/** What is left of its light, 0 to 1. */
export const glows = (it, w) =>
  1 - Math.max(0.62 * pulse(it.land, w, it.late), 0.92 * held(named(it.land, 'rod')))

const kind = {
  layer: -3,
  start(it, w) {
    // Those far from the great wheel feel it later.
    it.late = Math.min(1.6, Math.abs(it.homeX - (it.land.left + 142 * 16)) / 1400)
  },
  light: (it) => ({ x: it.x, y: it.y + at, radius }),
  paint(it, b, w) {
    // Let a dark wall plate carry the cage, even over a stretch of open arch.
    const x= Math.round(it.x), y=Math.round(it.y)-tall
    b.d(ink,x-6,y-7,12,9)
    b.d('#533741',x-5,y-6,10,7)
    for (const side of [-1,1]) b.d('#c27852',x+side*3-1,y-5,2,2)
    b.d(ink,x-2,y-4,5,8)
    b.d('#a85c50',x-1,y-3,3,7)
    drawing(b.ctx, it.x, it.y)
    const left = glows(it, w)
    if (left < 0.97) {
      const { globalAlpha } = b.ctx
      b.ctx.globalAlpha = globalAlpha * Math.min(1, (1 - left) * 1.3)
      faint(b.ctx, it.x, it.y)
      b.ctx.globalAlpha = globalAlpha
    }
    emit(b.ctx, it.x, it.y + at, radius * (0.7 + 0.3 * left), 0xffb46a, 0.85 * left)
  },
}

/** Its square is a place on the wall, two or three rows above the lowest open one. */
export const cage = (more = {}) => ({ kind, w: wide, h: tall, free: true, ...more })
