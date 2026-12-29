import { shoulders, reach } from './shoulders.js'
import { lodge } from './lodge.js'
import { mill } from './mill.js'
import { office } from './office.js'

const scenes = { lodge, cellar: lodge, mill, office }

// The front wall is open. Draw the ground storey behind the road and
// the sunken rooms in the tunnel cut through it. Both share the camera
// and the very same collision surfaces as the outside approaches.
export function facades(ctx, g, ox, oy, W, below = false) {
  for (const site of g.site.path.sites) {
    if (site.right < ox || site.left > ox + W) continue
    for (const hall of site.buildings) {
      const base = hall.floors[0]
      if (!!base.below !== below || hall.right < ox - reach || hall.left > ox + W + reach) continue
      const paint = hall.paint ?? scenes[hall.id]
      ctx.save()
      ctx.translate(hall.left - ox, Math.round(hall.y) - oy)
      if (below) {
        const floor = Math.round(base.surface(hall.left) - hall.y)
        const top = hall.id === 'cellar' ? 264 : 0
        ctx.beginPath()
        ctx.rect(0, top, hall.right - hall.left, floor - top)
        ctx.clip()
      } else shoulders(ctx, hall, g.night)
      paint(ctx, g)
      ctx.restore()
    }
  }
}
