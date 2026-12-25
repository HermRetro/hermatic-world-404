// Now and then a loose leaf comes down close before the eye, and turns over as it falls: it has a white side
// and a black one, like everything here. It tells nothing. With reduced motion none falls.
import { brush } from '../../../../art/brush.js'
import { speck } from '../../../kit/paint/raster.js'

/** One in so many seconds, and so long it is in the picture. */
const [every, falls] = [84, 6.5]
const first = 40
const [wide, tall] = [44, 30]
const white = { face: '#f4efdf', edge: '#11172f', fold: '#d3cdc2' }
const black = { face: '#11172f', edge: '#5b5b66', fold: '#3a3656' }

/** Where it is on the picture, or null while none falls. `u` runs from 0 to 1. */
export function leafAt(time, W, H) {
  const since = time - first
  if (since < 0) return null
  const turn = Math.floor(since / every)
  const u = (since - turn * every) / falls
  if (u >= 1) return null
  // It comes down at the side, never where she stands.
  const side = speck(turn, 4, 19) < 0.5 ? 0.16 : 0.8
  const sway = Math.sin(u * Math.PI * 5)
  return { u, x: side * W + 46 * sway, y: u * (H + 2 * tall) - tall, lean: Math.cos(u * Math.PI * 5) }
}

/** Paints it before everything else. */
export function paintFalling(ctx, { ox, oy, W, H, w }) {
  const leaf = w.reduced ? null : leafAt(w.time, W, H)
  if (!leaf) return
  const x = Math.round(ox + leaf.x)
  const y = Math.round(oy + leaf.y)
  const { face, edge, fold } = leaf.lean > 0 ? white : black
  const { d } = brush(ctx)
  // Seen from ever another side, in slices of two pixels.
  const thick = Math.max(4, Math.round(tall * (0.2 + 0.8 * Math.abs(leaf.lean))))
  for (let u = 0; u < wide; u += 2) {
    const drop = Math.round((u - wide / 2) * 0.45 * leaf.lean - 4 * Math.sin((u / wide) * Math.PI))
    const outer = u === 0 || u === wide - 2
    d(edge, x + u - wide / 2, y + drop, 2, thick)
    if (outer) continue
    d(face, x + u - wide / 2, y + drop + 1, 2, thick - 2)
    d(fold, x + u - wide / 2, y + drop + Math.round(thick * 0.58), 2, 1)
  }
}
