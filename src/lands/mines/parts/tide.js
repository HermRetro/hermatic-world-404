import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { iron, wood } from '../../kit/parts/rides/art.js'
import { still } from '../../kit/paint/decor.js'
import { afterglow, listening } from './passing.js'

// A post in the pool, with the heights of old tides cut into it and one ring painted white. The ring shines for
// a moment as a sound goes by: that is when the slow one is so far that a quick one can still catch it up.
const tall = 220
const white = 118
const post = still(16, tall, (b, w, h) => {
  const { d, rnd } = b
  d(ink, 3, 0, 10, h)
  d(wood.deep, 4, 1, 8, h)
  d('#54404f', 4, 1, 3, h)
  d('#7b6168', 4, 1, 1, h)
  d(ink, 1, 0, 14, 6)
  d(iron.face, 2, 1, 12, 4)
  d(iron.light, 2, 1, 12, 1)
  for (let y = 14; y < h; y += 12) d(rnd() < 0.3 ? '#a9a2c0' : ink, 4, y, y % 36 ? 4 : 8, 1)
  for (let y = 30; y < h; y += 9) if (rnd() < 0.5) d('#2f5550', 9, y, 3, 4)
  d(ink, 1, h - white - 1, 14, 9)
  d('#d6c6d2', 2, h - white, 12, 7)
  d('#fff3e8', 2, h - white, 12, 2)
})

const kind = {
  ...listening,
  layer: -4,
  light: (it) => ({ x: it.x, y: it.y - white, radius: 34 }),
  // After the water, or one would not find the ring.
  over(it, b, w) {
    post(b.ctx, it.x, it.y)
    const glow = afterglow(it, w, 0.9)
    if (glow) b.d('#ffffff', it.x - 7, it.y - white, 14, 7)
    emit(b.ctx, it.x, it.y - white + 4, 44, 0xd8fbff, 0.35 + 0.8 * glow)
  },
  // It is the ring that listens, not the middle of the post.
  hear(it, w, call) {
    if (call.voice || call.name === 'bell') it.reached = w.time
    if (call.voice !== 'high' || call.by?.wet) return
    // A second chalk stripe sits on the very stone she is reaching for.
    const low = it.land.things.find(one=>one.voice === 'low' && one.wet)
    if (low) low.tide = w.time
  },
}
export const tidePost = (options) => ({ kind, w: 14, h: 2 * white, ...options })
