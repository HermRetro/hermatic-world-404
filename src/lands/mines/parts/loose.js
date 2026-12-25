import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { drift, speck } from '../../kit/paint/raster.js'

// Loose rock: solid until the low voice shakes it down. A crack in a zigzag, and dust that keeps trickling.
const R = Math.round

function draw(b, left, top, w, h) {
  const { d } = b
  for (let u = 0; u < w; u += 2)
    for (let v = 0; v < h; v += 2) {
      const n = drift((left + u) * 0.07, (top + v) * 0.09, 31)
      const edge = Math.min(v, h - 2 - v)
      d(
        v < 2 ? '#a9a2c0' : v < 6 ? '#605878' : edge < 4 ? '#262a4c' : n > 0.55 ? '#2d2c4e' : '#1f2344',
        left + u,
        top + v,
        2,
        2,
      )
    }
  // Its blocks no longer sit tight.
  const long = w > h
  const most = long ? w : h
  for (let n = 0; n < most; n++) {
    const zig = Math.abs((n % 22) - 11) - 5
    const at = R((long ? h : w) / 2 + zig * 0.9)
    if (long) {
      d(ink, left + n, top + at, 1, 3)
      d('#605878', left + n, top + at + 3, 1, 1)
    } else {
      d(ink, left + at, top + n, 3, 1)
      d('#605878', left + at + 3, top + n, 1, 1)
    }
  }
  for (let n = 26; n < most - 8; n += 30 + 8 * speck(n, 1, 3)) {
    const at = R(n)
    if (long) b.line(ink, left + at, top, left + at + 5, top + h, 2)
    else b.line(ink, left, top + at, left + w, top + at + 6, 2)
  }
}

// The one slab in the floor that has no crack, no dust and no scratch.
const layers = ['#a9a2c0', '#605878', '#3a3656', '#262a4c', '#1a2140', '#11172f']
const depths = [0, 2, 5, 9, 16, 24]
function smooth({ d }, left, top, w, h) {
  d(ink, left, top, w, h)
  for (const [n, from] of depths.entries()) d(layers[n], left + 1, top + from, w - 2, h - from)
}

const kind = {
  start(it, w) {
    it.gone = w.meets(it) ? 1 : 0
  },
  box: (it) =>
    it.gone ? null : { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y },
  mark: (it) => (it.gone ? null : 'left'),
  step(it, w) {
    if (it.gone) return
    if (w.meets(it)) {
      it.gone = 1
      w.call('crack', it.x, it.y - it.h / 2, it, 260)
      w.puff({
        x: it.x,
        y: it.y - it.h / 2,
        wide: it.w / 2,
        tall: it.h / 2,
        count: 34,
        spread: 60,
        gravity: 320,
        size: 3,
        colors: ['#605878', '#3a3656', '#262a4c'],
      })
    } else if (!it.clean && w.ticks % 150 === 0)
      w.puff({ x: it.x, y: it.y, wide: it.w / 2, count: 1, vy: 12, gravity: 160, colors: ['#a9a2c0'] })
  },
  paint(it, b) {
    if (!it.gone) (it.clean ? smooth : draw)(b, R(it.x - it.w / 2), it.y - it.h, it.w, it.h)
  },
}

/**
 * `wide`, `tall` squares; its square is the lowest one in the middle, or left of the middle. The squares are
 * open in the map. `when` is the signal with which it lies below for good.
 * `clean` is for the slab nobody has ever stepped on.
 */
export const loose = ({ when, wide, tall, ...more }) => ({
  kind,
  when,
  w: wide * size,
  h: tall * size,
  dx: wide % 2 ? 0 : size / 2,
  era: 'now',
  free: true,
  ...more,
})
