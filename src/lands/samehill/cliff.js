import { bank } from './bank.js'
import { grass } from './look/colours.js'
import { mist } from './mist.js'

// West of the standing stone there is no more hill. The rock falls away into the fog, and that is how far
// everybody sees who climbs up to look over it.
const top = -316 + 15 * 16
const tones = [grass[1], '#1a2143', grass[0]]
const reach = 132

/** The height of the rock `u` pixels past the end of the land. */
const height = (u) => top + 12 + 3 * Math.floor(u / 7) + (u / 11) ** 2.45 * 1.4 + 3 * Math.sin(u * 0.4)

function cliff(ctx, { ox, oy, H, land }) {
  if (ox >= land.left) return
  for (let u = 0; u < reach; u += 2) {
    const y = Math.round(height(u) / 2) * 2
    const x = land.left - u - 2
    if (y >= oy + H) return
    for (const [n, tone] of tones.entries()) {
      const from = y + [0, 9, 26][n] + (n && Math.round(3 * Math.sin(u * 0.7 + n)))
      ctx.fillStyle = tone
      ctx.fillRect(x, from, 2, oy + H - from)
    }
    ctx.fillStyle = grass[3]
    ctx.fillRect(x, y, 2, 2)
  }
}

/** The land with its west end, both faces of the fog and the mist of the marsh painted behind it. */
export function withEnd(land) {
  const { backdrop } = land.look
  land.look.backdrop = (ctx, scene) => {
    backdrop(ctx, scene)
    bank(ctx, scene)
    mist(ctx, scene)
    cliff(ctx, scene)
  }
  return land
}
