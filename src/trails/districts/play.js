import { indexBySpan } from '@hermretro/hermatic-engine/core/stream'
import { floorAt } from '../atlas.js'
import { sites as west } from './west-sites.js'
import { sites as lake } from './lake-sites.js'
import { sites as east } from './east-sites.js'
import { sites as north } from './north-sites.js'
import { sites as paths } from './path-sites.js'

export const sites = [...west, ...lake, ...east, ...north, ...paths]
const nearby = indexBySpan(sites, (site) => [site.x, site.x])

export function restoreErrands(ids) {
  const saved = new Set(Array.isArray(ids) ? ids : [])
  const restored = new Set()
  // Reconstruct in prerequisite order, independently of save order. Retired
  // errands and disconnected results cannot operate a downstream mechanism.
  let changed
  do {
    changed = false
    for (const { id, requires } of sites) {
      if (!saved.has(id) || restored.has(id) || (requires && !restored.has(requires))) continue
      restored.add(id)
      changed = true
    }
  } while (changed)
  return restored
}

export function siteAt(g) {
  const h = g.hero
  if (!h.ground || h.climbing || g.room || g.away) return
  for (const site of nearby(h.x - 23, h.x + 23)) {
    if ((site.trail ?? '') !== g.trail || Math.abs(h.x - site.x) > 23) continue
    if (Math.abs(h.y - floorAt(site.x, g.trail)) <= 32) return site
  }
}

// Only the last few frames of movement are transient. A restored discovery
// always draws in its final pose, without replaying a power-up or reward.
const movement = new WeakMap()
export function ageOf(g, id) {
  const last = movement.get(g)
  if (!last || id !== last.id || g.world.reduced) return Infinity
  return (g.world.ticks - last.tick) / 120
}

export function interact(g, site = siteAt(g), tool = '') {
  if (!site) return
  const completed = g.errands.has(site.id)
  const blocked = site.requires && !g.errands.has(site.requires)
  return {
    site,
    label: completed ? 'Look' : blocked ? 'Inspect' : site.label,
    run() {
      const work = g.wild?.lands?.get('road')?.state.fittings?.get(site.id)
      if (!completed && !blocked && work && !work(g, tool)) {
        g.duration = 0
        return 'operate'
      }
      g.notice = completed ? site.after : blocked ? site.hint : site.notice
      g.duration = 3.6
      if (completed) return 'look'
      if (blocked) return 'locked'
      g.errands.add(site.id)
      movement.set(g, { id: site.id, tick: g.world.ticks })
      g.errandChanged = true
      return site.kind
    },
  }
}
