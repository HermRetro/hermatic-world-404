import { size } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { breathOf, listen } from './breath.js'

const R = Math.round
// How long his side is before it is as high as the middle.
const soft = 5 * size

const swelling = {
  layer: -1,
  hear: listen,
  floorAt: { kind: 'moss' },
  steps: 'grass',
  floor: (it, x, w) => {
    if (!w.meets(it)) return null
    const gap = it.w / 2 - Math.abs(x - it.x)
    const side = Math.min(1, Math.max(0, gap) / Math.min(soft, it.w / 2))
    const bow = (1 - Math.cos(side * Math.PI)) / 2
    return it.homeY - R(it.rise * size * bow * (breathOf(w)?.level ?? 0))
  },
  paint(it, b, w) {
    if (!w.meets(it)) return
    const left = R(it.x - it.w / 2)
    for (let x = left; x < it.x + it.w / 2; x++) {
      const y = swelling.floor(it, x, w)
      if (y >= it.homeY) continue
      // The seams move with him, the way a blanket does.
      const wave = R(2 * Math.sin(x * 0.11) + 1.4 * Math.sin(x * 0.31))
      const deep = R(it.homeY + 30 + 4 * Math.sin(x * 0.07) + 5 * speck(x, 1, 8) - y)
      const tuft = speck(x >> 1, 0, 7) < 0.4 ? 2 : 0
      b.d('#2b2f45', x, y, 1, deep)
      b.d('#3d4a50', x, y, 1, Math.min(deep, 30 + 2 * wave))
      b.d('#56685a', x, y, 1, Math.min(deep, 19 + wave))
      b.d('#7d8a63', x, y, 1, Math.min(deep, 11 + wave))
      b.d('#b3ab70', x, y - tuft, 1, 5 + tuft + (wave > 1 ? 1 : 0))
      b.d('#dcd58c', x, y - tuft, 1, tuft ? 1 : 2)
    }
    if (w.reduced) b.d('#dcd58c', left - 6, R(swelling.floor(it, it.x, w)), 4, 1)
  },
}

/**
 * Moss that rises and falls with his breath and carries whoever is on it. Its square is the middle one, over
 * the floor it lies on.
 * @param {{ wide: number, rise: number, [more: string]: any }} options `rise` in squares at the middle
 */
export const swell = ({ wide, rise, ...more }) => ({
  kind: swelling,
  rise,
  w: wide * size,
  h: size,
  dx: wide % 2 ? 0 : size / 2,
  ...more,
})

/** How high the moss stands at a place now, or what else there is of a floor. */
export function mossAt(it, w, x) {
  const under = it.land.things.find((one) => one.kind === swelling && Math.abs(one.x - x) < one.w / 2 && Math.abs(one.homeY - it.homeY) < 2 * size) // prettier-ignore
  return under && w.meets(under) ? swelling.floor(under, x, w) : it.homeY
}
