import { indexBySpan } from '@hermretro/hermatic-engine/core/stream'
import { floorAt } from '../atlas.js'
import { sites as west } from './west-sites.js'
import { sites as lake } from './lake-sites.js'
import { sites as east } from './east-sites.js'
import { sites as north } from './north-sites.js'
import { sites as paths } from './path-sites.js'

export const sites = [...west, ...lake, ...east, ...north, ...paths]
const known = new Set(sites.map((site) => site.id))
const nearby = indexBySpan(sites, (site) => [site.x, site.x])

export function restoreErrands(ids) {
  return new Set(Array.isArray(ids) ? ids.filter((id) => known.has(id)) : [])
}

export function siteAt(g) {
  const h = g.hero
  if (!h.ground || h.climbing || g.room || g.away) return
  for (const site of nearby(h.x - 23, h.x + 23)) {
    if ((site.trail ?? '') !== g.trail || Math.abs(h.x - site.x) > 23) continue
    if (Math.abs(h.y - floorAt(site.x, g.trail)) <= 32) return site
  }
}

export function interact(g) {
  const site = siteAt(g)
  if (!site) return
  const completed = g.errands.has(site.id)
  const blocked = site.requires && !g.errands.has(site.requires)
  return {
    label: completed ? (site.kind === 'talk' ? 'Talk' : 'Look') : blocked ? 'Inspect' : site.label,
    run() {
      g.notice = completed ? site.after : blocked ? site.hint : site.notice
      g.duration = 3.6
      if (completed || blocked) return 'talk'
      g.errands.add(site.id)
      g.errandChanged = true
      return site.kind
    },
  }
}

// Keep active markers tied to the same footprint and path as input.
export function signals(g, b, left, right, top, bottom, t, marker) {
  if (!g.started || g.room || g.away) return
  const target = siteAt(g)
  for (const site of nearby(left - 12, right + 12)) {
    const x = site.x
    if (x < left - 12 || x > right + 12 || (site.trail ?? '') !== g.trail) continue
    const y = floorAt(x, g.trail) - 54
    if (y < top - 16 || y > bottom + 16) continue
    if (target === site) marker(b, x, y, t, true)
    else if (!g.errands.has(site.id)) {
      const color = site.requires && !g.errands.has(site.requires) ? '#baa5a9' : '#ffdc9b'
      const v = y + Math.round(Math.sin(t * 2 + x))
      b.d('#171832', x - 3, v - 1, 7, 3)
      b.d('#171832', x - 1, v - 3, 3, 7)
      b.d(color, x - 2, v, 5)
      b.d(color, x, v - 2, 1, 5)
    }
  }
}
