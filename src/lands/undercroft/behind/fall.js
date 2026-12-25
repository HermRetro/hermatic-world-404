import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { smooth } from '../../kit/behind/marks.js'

import { ahead, goOn } from '../../kit/paint/patience.js'
import { speck } from '../../kit/paint/raster.js'
import { behindOf } from '../../kit/behind/stage.js'
import { front, parts } from '../look/house.js'

// Once in a game a house comes down behind the square. It sinks as slowly as a leaf in a well, with its light on
// and its garden still under it, and leans over a little more all the way. Somebody closes a window. It makes no
// sound, and nobody ever mentions it.
const R = Math.round
const house = { wide: 94, tall: 84, n: 12, burning: 0.62 }
const box = 250
const turns = 9
const lasts = 26
const way = 420
const inks = ['#443b69', '#3a3159', '#5b4f82', '#2a2448', '#201c3c', '#ffcc87', '#4a3056', '#38234a']
const soil = ['#2c2346', '#3a2e52', '#5a4866']

function spot(u, v, n) {
  if (v >= 0) {
    const part = front(u, v, house)
    // The one who closes the window is on the first floor, on the right.
    if (part === parts.lit && n > 4 && u > 60 && v > 40 && v < 80) return inks[parts.shade]
    if (part !== parts.none) return inks[part]
    // A tree and a bit of a fence came along.
    if (Math.hypot(u - 112, (v - 34) * 0.8) < 13 + 3 * speck(u >> 2, v >> 2, 7)) return u < 110 ? '#5b4f82' : '#3a3159' // prettier-ignore
    if (u > 110 && u < 114 && v < 26) return inks[parts.line]
    if (u < -4 && u > -34 && (v === 9 || (u % 6 === 0 && v < 13))) return inks[parts.light]
    return null
  }
  // As much of the garden as its roots could hold.
  const deep = 20 * Math.sqrt(Math.max(0, 1 - ((u - 42) / 86) ** 2)) + 5 * speck(u >> 2, 1, 5)
  return -v > deep ? null : soil[v === -1 ? 2 : -v < 6 ? 1 : 0]
}

/** One picture of it, a few rows at a time. */
function* turned(n) {
  const image = canvas(box, box)
  const { d } = brush(image.getContext('2d'))
  const a = ((n / (turns - 1)) * 1.05 - 0.05) * (Math.PI / 2)
  const [c, s] = [Math.cos(a), Math.sin(a)]
  for (let y = 0; y < box; y++) {
    for (let x = 0; x < box; x++) {
      const [dx, dy] = [x - box / 2, y - box / 2]
      const tone = spot(Math.floor(dx * c + dy * s + 47), Math.floor(dx * s - dy * c + 52), n)
      if (tone) d(tone, x, y)
    }
    if (y % 12 === 0) yield
  }
  return image
}
const poses = Array.from({ length: turns }, (_, n) => ({ image: null, job: turned(n) }))

/** `holes` are places in the world behind which it can be seen to fall. */
export const fallingHouse = (options) => ({
  act: {
    name: 'fall',
    large: true,
    lasts,
    fade: 1.2,
    begin(it, w) {
      it.gone = 0
      // Behind the hole in the wall that she is nearest to.
      const far = (one) => Math.hypot(one.x - w.hero.x, one.y - w.hero.y)
      const [hole] = [...it.holes].sort((a, b) => far(a) - far(b))
      it.x = behindOf(it, w, hole).x
    },
    // Without motion: upright, then leaning, then half gone, all three in the hole.
    hold(it) {
      it.gone = [0.36, 0.42, 0.48][Math.min(2, Math.floor((it.age / lasts) * 3))]
    },
    step(it, w, dt) {
      it.gone = Math.min(1, it.gone + dt / lasts)
      if (it.gone === 1) it.over = true
    },
    paint(it, { ctx }, s) {
      const u = it.gone
      const n = Math.min(turns - 1, Math.floor(smooth((u - 0.12) / 0.8) * turns))
      goOn(poses[n])
      const next = poses.find(({ job }) => job)
      if (next) goOn(next, ahead())
      const { image } = poses[n]
      if (!image) return
      const middle = (s.top + s.bottom) / 2
      const y = middle + (u - 0.5) * 2 * way * 0.72
      const x = it.x + 34 * Math.sin(u * 5)
      ctx.drawImage(image, R(x - box / 2), R(y - box / 2))
      s.shine(x, y, 60, '#ffcc87', 0.35)
    },
  },
  ...options,
})
