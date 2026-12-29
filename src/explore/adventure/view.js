import { brush } from '../../art/brush.js'
import { fairground } from './fair.js'
import { windpump, belfry, vent } from './lofts.js'
import { roadside, traces } from './pocket.js'
export { pockets } from './pocket.js'

export function adventure(ctx, g, ox, oy, W, t) {
  const b = brush(ctx)
  for (const site of g.site.path.sites) {
    if (site.right < ox || site.left > ox + W) continue
    if (site.fair) fairground(ctx, g, site, ox, oy, W, t)
    if (!site.platforms) continue
    const left = ox - site.left
    const right = left + W
    ctx.save()
    ctx.translate(-left, -oy)
    if (site.fair) {
      roadside(b, g, site, left, right, t)
      if (left < 4238 && right > 4080) {
        windpump(b, t)
        vent(b, g, site, t)
      }
    }
    if (site.id === 'twilight-ruins' && right > 830 && left < 1300) {
      belfry(b, g, t)
      vent(b, g, site, t)
    }
    ctx.restore()
  }
  if (!g.trip && !g.cable && !g.climb) {
    ctx.save()
    ctx.translate(-ox, -oy)
    traces(b, g, t)
    ctx.restore()
  }
}
