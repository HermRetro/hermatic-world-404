import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { remember } from '../adventure/tools.js'
import { brush } from '../../art/brush.js'
import { paint } from '../life/craft.js'
import { palette } from '../scenery/palettes.js'
import { folio, city, flight, dryAt } from './papercraft.js'

export const keys = ['concertina', 'fold-nest', 'ink-roof', 'ink-roost', 'paper-flight']

// Distances are measured from the start of the local expedition. The
// low street continues under both books even after the buildings unfold.
const towns = {
  seam: {
    key: 'concertina',
    roost: 'fold-nest',
    vent: 291,
    roofs: [
      ['Paper Row', 602, 744, -334],
      ['Bell Fold', 426, 566, -376],
      ['The Swallow House', 241, 391, -419],
    ],
    wing: ['Endpaper', 38, 203, -461],
  },
  unfinished: {
    key: 'ink-roof',
    roost: 'ink-roost',
    vent: 312,
    roofs: [
      ['Dry Point', 391, 491, -230],
      ['The Blue Belfry', 256, 359, -274],
    ],
    wing: ['Frontispiece', 66, 221, -317],
  },
}
export function build(districts) {
  for (const [id, plan] of Object.entries(towns)) {
    const site = districts.get(id)
    const { left, base, decks } = site.journey
    for (const [trail, a, z, y] of [...plan.roofs, plan.wing]) {
      const w = contour(
        [
          [left + a, base + y],
          [left + z, base + y],
        ],
        {
          id: 'walk-' + trail,
          trail,
          site,
          skin: 'paper',
          living: true,
          support: site.floor,
          fascia: Infinity,
          secret: trail === plan.wing[0] ? 'paper-flight' : plan.key,
          opens: trail === plan.roofs.at(-1)[0] ? plan.roost : null,
        },
      )
      decks.push(w)
      site.path.geometry.push(w)
    }
    // The birds lift the scraps beneath their roost. Follow the scraps
    // back up with the kite, even after leaving the district.
    const x = left + plan.vent
    site.breezes.push({
      id,
      x: x - site.left,
      top: base + plan.roofs.at(-1)[3] - 8,
      bottom: site.floor.surface(x),
      r: 32,
      needs: plan.roost,
    })
  }
}

const unfold = 0.89
export function update(g) {
  if (g.room || !towns[g.site.id]) return
  const { site, hero: h } = g
  if (site.id === 'unfinished' && (g.reduced || g.time % 9 >= dryAt)) {
    remember(g, 'ink-roof')
  } else if (site.id === 'seam' && !g.finds.has('concertina') && g.finds.has('use-loom')) {
    // Walking along the newly stretched hem pulls the spine open. The
    // mechanism can finish even if she falls or jumps back to the loom.
    if (h.ground?.trail === 'Hem' && h.x <= site.journey.left + 995) g.foundAt.pleat ??= g.time
    if (g.foundAt.pleat != null && (g.reduced || g.time - g.foundAt.pleat >= unfold))
      remember(g, 'concertina')
  }
  if (g.finds.has('ink-roost') && g.finds.has('fold-nest')) remember(g, 'paper-flight')
}

// The artist, the pen lines and the architecture share the same origin
// and clock as the original bridge. Only the hand sits behind the walks.
export function sketch(b, c, g, t) {
  folio(b, c, g, t, towns.unfinished)
}
export function draw(ctx, g, site, ox, oy, W, t) {
  const plan = towns[site.id]
  if (!plan || ox > site.journey.left + 850 || ox + W < site.journey.left - 840) return
  const f = g.finds.has('concertina')
    ? 1
    : g.foundAt.pleat == null
      ? 0
      : (g.time - g.foundAt.pleat) / unfold
  ctx.save()
  ctx.translate(site.journey.left - ox, site.journey.base - oy)
  const b = brush(ctx),
    c = paint(palette(site, g.night))
  if (site.id === 'seam') city(b, c, g, t, plan, f)
  if (g.finds.has('paper-flight')) flight(b, c, t, plan)
  ctx.restore()
}
