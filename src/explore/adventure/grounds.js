import * as diving from '../living/diving.js'
import { inRiver } from '../journeys/river.js'
import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { clamp } from '@hermretro/hermatic-engine/core/math'

export const fair = 'Lost Fairground'
export const basin = { west: 1960, pool: 2450, quay: 3200, east: 3520, lip: 212, bed: 548 }
export const axle = { x: 2630, y: 365, radius: 140, span: 32, cabins: 8, letter: 6 }
export const gates = [2176, 2410]
export const drainTime = 5
export const bellRadius = 145

// An annex is a group of individual landings, like the balconies in a
// building. All coordinates, even the moving ones, are on the parent road.
function platform(site, trail, id, left, right, y, options = {}) {
  const w = contour(
    [
      [site.left + left, y],
      [site.left + right, y],
    ],
    {
      site,
      trail,
      id,
      support: site.floor,
      ...options,
    },
  )
  site.platforms ??= []
  site.platforms.push(w)
  site.path.geometry.push(w)
  return w
}

export function grounds(districts) {
  const lake = districts.get('sunset-lake')
  const { west, pool, quay, east, lip, bed } = basin
  // At the west end the broken pipe elbows turn back on themselves.
  // The steps beside the carousel can also be climbed against the wheel.
  const pier = (id, a, z, h) =>
    platform(lake, fair, id, a, z, h, { below: true, needs: h > lip ? 'sluices' : undefined })
  lake.fair = {
    landing: pier('sluice', west, pool, lip),
    quay: pier('conduit', quay, east, lip),
    floor: pier('midway', pool, quay, bed),
  }
  for (const [id, a, z, y] of [
    ['elbow', 1991, 2053, 163],
    ['flange', 2071, 2126, 114],
    ['spout', 2145, 2201, 64],
    ['awning', 2807, 2900, 313],
    ['lantern', 2920, 3010, 266],
    ['awning-east', 3028, 3100, 312],
    ['pier-head', 3125, 3182, 262],
    ['pier-cap', 3118, 3178, 359],
    ['ticket-roof', 3028, 3096, 406],
    ['ticket-sill', 3110, 3173, 454],
    ['counter', 3021, 3086, 502],
  ])
    pier(id, a, z, y)
  // A continuous service tunnel joins the downstream Millrace. Keep its
  // old name and its map coordinates for returning travellers.
  lake.fair.race = lake.walks.find((w) => w.trail === 'Millrace')
  lake.fair.race.west = lake.fair.quay
  lake.fair.quay.east = lake.fair.race
  const ruins = districts.get('twilight-ruins')
  platform(lake, 'Air Post', 'post-deck', 6092, 6431, -458, { needs: 'signal', secret: 'signal' })
  platform(lake, 'Windpump', 'mill-sail', 4124, 4188, -251)
  platform(ruins, 'Bell Lantern', 'lantern-deck', 1112, 1240, -312)
}

export function restoredPlatform(site, save, x) {
  return site?.platforms?.find(
    (w) =>
      w.id === save.foot &&
      w.trail === save.trail &&
      x >= w.left &&
      x <= w.right &&
      (!w.needs || (Array.isArray(save.finds) && save.finds.includes(w.needs))),
  )
}

export function hatch(g) {
  const h = g.hero
  return !!g.site.fair && h.ground === g.site.floor && h.x >= 2226 && h.x <= 2365
}

export function fairBounds(g, gallery) {
  const room = g.site.fair
  if (!room) return
  if (g.trail === fair || gallery === room.race) {
    const w = room.race
    return { left: basin.west + 13, right: (w.east ?? w).right - 12 }
  }
}

export function waterline(g) {
  if (!g.finds.has('sluices')) return basin.lip + 4
  if (g.reduced || g.foundAt.sluices === undefined) return basin.bed + 24
  const t = clamp((g.time - g.foundAt.sluices) / drainTime, 0, 1)
  return basin.lip + 4 + (basin.bed + 20 - basin.lip) * t * t * (3 - 2 * t)
}

// The submerged stage is a single free-swimming space. The wooden
// surfaces support weight as they emerge. Never collide with an invisible
// cabin roof below the water or constrain the player at the surface.
export function flood(g) {
  if (!g.site.fair || g.trail !== fair) return
  const top = waterline(g)
  if (top >= basin.bed) return
  return { top }
}

export function afloat(g) {
  if (g.site.nursery) return diving.water(g)
  const pool = inRiver(g)
  if (pool) return pool
  const water = flood(g)
  return water && g.hero.y >= water.top ? water : null
}

export function inPool(g) {
  if (g.site.nursery) return diving.swim(g)
  const h = g.hero
  if (g.trail !== fair || h.y <= basin.lip + 0.01) return
  h.x = clamp(h.x, basin.pool + 8, basin.quay - 8)
  if (h.y > basin.bed - 4 && afloat(g)) {
    h.y = h.lastFloor = basin.bed - 4
    h.vy = 0
  }
}

export function gondola(site, time, index) {
  const { x, y, radius, span, cabins } = axle
  const a = time * 0.32 + (index * Math.PI * 2) / cabins
  const u = x + radius * Math.cos(a)
  const top = y + radius * Math.sin(a)
  return {
    site,
    trail: fair,
    id: 'gondola',
    index,
    time,
    x: u,
    left: u - span,
    right: u + span,
    top,
    surface: () => top,
  }
}
