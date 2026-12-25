import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink } from '../../art/brush.js'
import { colorOf } from '../kit/tunes.js'
import { staves } from './staves.js'
import { slowRings } from './slowrings.js'

const lasts = 1.3
const amber = '#ffcc87'

// Six short arcs with a dark edge, so it can be read on rock and on sky.
function arcs(b, x, y, radius, color) {
  const dots = Math.round(radius * 5.4)
  for (const [away, tone] of [
    [1, ink],
    [0, color],
  ])
    for (let i = 0; i < dots; i++) {
      if (((i * 12) / dots) % 2 >= 1.4) continue
      const a = (i / dots) * 2 * Math.PI
      b.d(tone, x + (radius + away) * Math.cos(a), y + (radius + away) * Math.sin(a), 1, 1)
    }
}

// What she hears while she sits still, as small rings for the eye. What sounds
// outside the picture shows as half a ring at the edge it comes from.
function quietRings(b, w, view) {
  if (w.quiet < 0.4) return
  const { ctx } = b
  const { ox, oy, W, H } = view
  for (const { name, x, y, at, wave, shown } of w.rings) {
    const age = (w.time - at) / lasts
    // One sound, one ring: some are drawn by whoever called them out.
    if (age > 1 || wave || shown) continue
    const u = clamp(x, ox, ox + W)
    const v = clamp(y, oy, oy + H)
    ctx.globalAlpha = w.quiet * (1 - age ** 2)
    arcs(
      b,
      u,
      v,
      w.reduced ? 11 : 4 + 13 * (1 - (1 - age) ** 2),
      name.startsWith('tune:') ? colorOf(name) : amber,
    )
  }
  ctx.globalAlpha = 1
}

/** Everything that is heard, for the eye: rings that travel, notes at their height, rings of quiet. */
export function heardRings(b, w, view) {
  slowRings(b, w, view)
  quietRings(b, w, view)
  staves(b, w, view)
}
