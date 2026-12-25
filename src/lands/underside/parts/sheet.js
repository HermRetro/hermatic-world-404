import { emit } from '../../../lighting/lights.js'
import { openings } from '../../kit/paint/openings.js'
import { seen } from '../../kit/paint/flood.js'
import { vessel } from '../../kit/parts/water/vessel.js'
import { peach } from '../look.js'

// Water with an upper and a lower side, and the light in it: it comes in through both skins, so the middle is
// the darkest part and there is no bottom anywhere. The kit does what it does to her; here is how it glows.
const R = Math.round
const tones = ['#ffcc87', '#f3a672', '#dd8160', '#c3695c', '#a9545a', '#8c4556']
const depths = [3, 9, 18, 31, 48]
const tint = 0xffb07a

const glow = {
  always: true,
  layer: 4,
  start(it) {
    it.of = it.land.things.find((one) => one.name === it.water)
    const { left, right, top, bottom } = it.of.frame
    Object.assign(it, { x: (left + right) / 2, y: bottom, w: right - left, h: bottom - top })
  },
  paint(it, b, w) {
    const view = seen(b)
    const { frame, pools } = it.of
    if (frame.right < view.left || frame.left > view.right) return
    if (frame.bottom < view.top || frame.top > view.bottom) return
    const [top, bottom] = [frame.top + 3, frame.bottom - 3]
    for (const pool of pools) {
      const area = {
        left: Math.max(pool.left, view.left),
        right: Math.min(pool.right, view.right),
        top: Math.max(pool.top, view.top),
        bottom: Math.min(pool.bottom, view.bottom),
      }
      if (area.left < area.right && area.top < area.bottom)
        openings(w, area, (left, y0, right, y1) => bands(b, left, right, y0, y1, top, bottom))
    }
    for (let x = frame.left + 24; x < frame.right; x += 64) {
      emit(b.ctx, Math.min(x, frame.right - 8), top, 44, tint, 0.36)
      emit(b.ctx, Math.min(x, frame.right - 8), bottom, 44, tint, 0.36)
    }
  },
}

// Darker from both skins to the middle.
function bands(b, left, right, y0, y1, top, bottom) {
  const middle = R((top + bottom) / 2)
  const fill = (tone, from, to) => {
    const [a, z] = [Math.max(from, y0), Math.min(to, y1)]
    if (a < z) b.d(tone, left, a, right - left, z - a)
  }
  let last = 0
  for (const [n, tone] of tones.entries()) {
    const next = depths[n] ?? Infinity
    fill(tone, top + last, Math.min(middle, top + next))
    fill(tone, Math.max(middle, bottom - next), bottom - last)
    last = next
  }
}

/** `parts` as for the kit's `vessel`: `[first column, first row, last column, last row]`. */
export function sheet({ id, parts, ...more }) {
  const water = vessel({ id, parts, two: true, tone: peach, era: 'now', ...more })
  return [water, { id: id + '-glow', water: id, kind: glow, x: 0, y: 0, era: 'now' }]
}
