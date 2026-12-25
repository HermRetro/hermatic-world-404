import { speck } from '../../kit/paint/raster.js'
import { gustIn } from '../parts/wind.js'
import { clumps } from './leaves.js'

// The leaves on the limbs are painted once and hold still. What a gust does to them lies on top: as it passes, one
// crown after the other turns the pale side of its leaves up, so that one sees it come along the whole Street.
const R = Math.round
const [pale, turned] = ['#5a7d4c', '#a3b466']
// Over this row the wind goes east, under it back west.
const crowns = 14 * 16

/** The lane that blows at the height of `y`, or null as long as nothing stands there. */
export function laneOf(land, y) {
  const name = y - land.top < crowns ? 'roof-wind' : 'street-wind'
  return land.things.find((one) => one.name === name && one.time !== undefined) ?? null
}

/** Goes into `look.life`. */
export function breeze(ctx, { ox, oy, W, H, land }) {
  const lanes = [laneOf(land, land.top), laneOf(land, land.bottom)]
  if (!lanes[0] || !lanes[1]) return
  for (const { c, x, y, wide, high } of clumps) {
    if (x + wide < ox || x - wide > ox + W || y + high < oy || y - high > oy + H) continue
    const lane = lanes[y - land.top < crowns ? 0 : 1]
    const many = R((wide * high) / 40)
    for (let n = 0; n < many; n++) {
      const u = speck(n, c, 111) * 1.8 - 0.9
      const v = (speck(n, c, 112) * 1.3 - 0.95) * Math.sqrt(1 - u * u)
      const at = x + u * wide * 0.92
      const gust = gustIn(lane, at)
      if (gust < 0.12 || speck(n, c, 113) > gust * 1.3) continue
      ctx.fillStyle = v < -0.15 && gust > 0.45 ? turned : pale
      const long = 2 + R(speck(n, c, 114) * 4)
      ctx.fillRect(R(at + lane.dir * gust * 3), R(y + v * high * 0.72 + u * u * high * 0.8) - 1, long, 1)
    }
  }
}
