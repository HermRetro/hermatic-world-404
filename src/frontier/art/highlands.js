import { brush } from '../../art/brush.js'
import { rail } from './highlands/rail.js'
import { frost } from './highlands/frost.js'
import { cloud } from './highlands/cloud.js'
import { glass } from './highlands/glass.js'

const regions = { rail, frost, cloud, glass }

// The renderer scrolls the distant panorama separately from the landscape.
// Only moving details are repainted over the cached art at camera speed.
export function highlands(ctx, frame) {
  const paint = regions[frame.id]?.[frame.layer]
  if (!paint) return
  ctx.save()
  try {
    ctx.translate(-Math.round(frame.ox * (frame.layer === 'back' ? 0.25 : 1)), 0)
    paint(brush(ctx, 2519), frame)
  } finally {
    ctx.restore()
  }
}
