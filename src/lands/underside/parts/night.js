import { seen } from '../../kit/paint/flood.js'
import { openings } from '../../kit/paint/openings.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'
import { nightDepths, nightTones } from '../waters.js'

// The night water has a body of its own. Without it the evening far away would be seen through it, with a
// second horizon under the surface. It is black, and as full of stars as the sky.
const R = Math.round

const kind = {
  always: true,
  layer: -9,
  start(it) {
    it.of = it.land.things.find((one) => one.name === it.water)
  },
  paint(it, b, w) {
    const view = seen(b)
    const top = R(it.of.level ?? it.of.pools[0].top)
    const area = {
      left: Math.max(it.x - it.w / 2, view.left),
      right: Math.min(it.x + it.w / 2, view.right),
      top: Math.max(top, view.top),
      bottom: Math.min(it.y, view.bottom),
    }
    if (area.left >= area.right || area.top >= area.bottom) return
    openings(w, area, (left, y0, right, y1) => {
      let from = top
      for (const [n, tone] of nightTones.entries()) {
        const to = top + nightDepths[n]
        const [a, z] = [Math.max(from, y0), Math.min(to, y1)]
        if (a < z) b.d(tone, left, a, right - left, z - a)
        from = to
      }
      for (let u = Math.ceil(left / 16); u * 16 < right; u++)
        for (let v = Math.ceil((y0 - top) / 16); v * 16 < y1 - top; v++)
          star(b, u, v, top, [left, right, y0, y1])
    })
  },
}

// Long dashes near the skin, where the sky lies on it, and further down points of light.
function star(b, u, v, top, [left, right, y0, y1]) {
  const lot = speck(u, v, 17)
  if (lot > 0.2) return
  const x = u * 16 + R(speck(u, v, 3) * 12)
  const y = top + v * 16 + R(speck(u, v, 4) * 12)
  if (x < left || x + 2 > right || y < y0 || y >= y1) return
  if (v < 2 && drift(u * 0.1, v, 6) > 0.4) b.d('#3c4a7c', x, y, Math.min(right - x, 7), 1)
  else b.d(lot > 0.17 ? '#fff3bb' : lot > 0.09 ? '#7fb3c4' : '#3f5f86', x, y, 1, 1)
}

/** The body of the vessel `water`, between two columns of the land and down to row `bed`. */
export const night = ({ land, water, from, to, bed }) => ({
  id: water + '-body',
  water,
  kind,
  x: land.at[0] + ((from + to + 1) / 2) * size,
  y: land.at[1] + bed * size,
  w: (to - from + 1) * size,
  h: size,
  era: 'now',
})
