import { ageOf } from './play.js'
import { sampleFooting, trimFooting } from '@hermretro/hermatic-engine/art'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { floorAt, span } from '../atlas.js'
import { brush } from '../../art/brush.js'
import { pack } from '../../stream/library.js'
import { districts } from '../../stream/regions.js'

// A slab contains only the masonry and vegetation above its walkable contour.
// The moving parts and changes caused by the player never rebuild the slab.
function slab(paint, left, right, night) {
  const foot = sampleFooting(left, right - 1, floorAt)
  const top = foot.top - 320
  const page = canvas(right - left, foot.bottom - top + 1)
  const ctx = page.getContext('2d')
  ctx.translate(-left, -top)
  paint(brush(ctx), {
    layer: 'land',
    left,
    right,
    top,
    bottom: foot.bottom,
    t: 0,
    night,
    hour: night ? 23 : 12,
    ground: floorAt,
    done: () => false,
  })
  trimFooting(ctx, foot, foot.bottom + 1)
  return { page, top, left, right }
}

export function settlements() {
  const dayPages = new Map()
  const nightPages = new Map()
  function prune(cache, left, right, discard = false) {
    for (const [key, p] of cache) {
      if (discard || p.left > right + span || p.right < left - span) {
        cache.delete(key)
        p.page.dispose?.()
      }
    }
  }
  return (ctx, g, t, left, top, width, height) => {
    const right = left + width,
      bottom = top + height
    // Every zone shares the solar clock, even when the weather fronts differ.
    const { hour, night: light } = g.world.zones[1]
    const night = light > 0.5
    const pages = night ? nightPages : dayPages
    const alternate = night ? dayPages : nightPages
    prune(pages, left, right)
    const twilight = Math.abs(light - 0.5) < 0.035
    prune(alternate, left, right, !twilight)
    let painted = false
    let warm
    for (const { id, start, end } of districts) {
      if (right <= start || left >= end) continue
      const module = pack(id)
      if (!module) continue
      const first = Math.max(0, Math.floor((left - start) / span))
      for (let x = start + first * span; x < Math.min(right, end); x += span) {
        let p = pages.get(x)
        if (!p) {
          p = slab(module.paint, x, Math.min(x + span, end), night)
          pages.set(x, p)
          painted = true
        }
        ctx.drawImage(p.page, x - left, p.top - top)
        if (twilight && !warm && !alternate.has(x)) {
          warm = () => alternate.set(x, slab(module.paint, x, p.right, !night))
        }
      }
      // Prepare the neighbouring slab before crossing its edge. Choose at
      // most one optional paint per frame, prioritizing the solar transition.
      if (!warm && g.hero.vx) {
        const edge = g.hero.vx > 0 ? right + 90 : left - 90
        const x = start + Math.floor((edge - start) / span) * span
        if (x >= start && x < end && !pages.has(x))
          warm = () => pages.set(x, slab(module.paint, x, Math.min(x + span, end), night))
      }
      ctx.save()
      ctx.translate(-left, -top)
      module.paint(brush(ctx), {
        layer: 'live',
        left,
        right,
        top,
        bottom,
        t,
        night,
        hour,
        ground: floorAt,
        done: (id) => g.errands.has(id),
        age: (id) => ageOf(g, id),
      })
      ctx.restore()
    }
    if (!painted && warm) warm()
  }
}
