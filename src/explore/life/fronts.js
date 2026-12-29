import { bakery, lodge, chalet, apiary, cottageLife } from './cottages.js'
import {
  reedHouse,
  minnow,
  wreck,
  bathhouse,
  pumpHouse,
  lighthouse,
  waterfrontLife,
} from './waterfront.js'
import { glowcap, market, conservatory, greenhouseLife } from './greenhouses.js'
import { terminus, exchange, horologist, stationLife } from './stations.js'
import { archive, organ, monumentLife } from './monuments.js'
import { library, sketchbook, cinema, oddityLife } from './oddities.js'
import { lamp } from './craft.js'
import { halo } from '../scenery/light.js'
import { brace } from './masonry.js'

const homes = {
  kiln: { draw: bakery, animate: cottageLife },
  lodge: { draw: lodge, animate: cottageLife },
  chimney: { draw: chalet, animate: cottageLife },
  garden: { draw: apiary, animate: cottageLife },
  fishtrap: { draw: reedHouse, animate: waterfrontLife },
  pond: { draw: minnow, animate: waterfrontLife },
  keel: { draw: wreck, animate: waterfrontLife },
  steam: { draw: bathhouse, animate: waterfrontLife },
  well: { draw: pumpHouse, animate: waterfrontLife },
  tower: { draw: lighthouse, animate: waterfrontLife },
  terrarium: { draw: conservatory, animate: greenhouseLife },
  mycelium: { draw: glowcap, animate: greenhouseLife },
  bazaar: { draw: market, animate: greenhouseLife },
  sorting: { draw: exchange, animate: stationLife },
  gantry: { draw: terminus, animate: stationLife },
  loft: { draw: horologist, animate: stationLife },
  archive: { draw: archive, animate: monumentLife },
  organ: { draw: organ, animate: monumentLife },
  stacks: { draw: library, animate: oddityLife },
  rubber: { draw: sketchbook, animate: oddityLife },
  negative: { draw: cinema, animate: oddityLife },
}
const { round } = Math

// On a single-storey shop the step is the roof ridge itself.
// Keep its contact line, but finish it in the material below it.
function ridge(b, c, p, a, z, v) {
  const { d } = b
  const wide = z - a + 1
  d(c.ink, a - 1, v, wide + 2, 8)
  d(c.rim, a, v, wide, 2)
  if (p.roof === 'mushroom') {
    d(p.plan === 'bazaar' ? c.red : c.pine, a, v + 2, wide, 8)
    for (let x = a + 6; x < z - 7; x += 18) b.disk(p.plan === 'bazaar' ? c.rope : c.sage, x, v + 6, 4, 2)
  } else if (p.roof === 'paper') {
    d(c.iron, a, v + 2, wide, 5)
    if (p.plan === 'negative') {
      for (let x = a + 5; x < z - 2; x += 10) d(c.rope, x, v + 3, 4, 3)
    } else {
      d(c.steel, a, v + 4, wide)
      for (let x = a + 5; x < z - 5; x += 5) d(c.ice, x, v + 2, 1, (x - a) % 20 ? 2 : 4)
    }
  } else {
    const woven = p.plan === 'garden' || p.plan === 'fishtrap'
    d(c.wood, a, v + 2, wide, 5)
    for (let x = a + 3; x < z - 5; x += woven ? 8 : 15) {
      if (woven) b.line(c.rope, x, v + 2, x + 4, v + 6, 2)
      else {
        d(c.dark, x, v + 2, 2, 5)
        d(c.grain, x + 2, v + 2, 3, 4)
      }
    }
  }
}

// The only bright horizontal lip on a facade is a landing. Read both
// corners from the collision surface, including sloped roadside stoops.
function landing(b, c, p, floor) {
  const { d } = b
  const a = floor.left - p.x,
    z = floor.right - p.x,
    v = round(floor.top - p.y)
  if (floor === p.balcony && p.doors.length === 1 && !p.stoop) return ridge(b, c, p, a, z, v)
  const stone = ['pump', 'stone', 'lamp', 'books'].includes(p.roof)
  const steel = stone || ['clock', 'glass', 'port'].includes(p.roof)
  const trim = steel ? c.steel : c.grain
  const wood = steel ? c.iron : c.wood
  if (p.doors.length > 1 || floor !== p.balcony)
    for (const q of [-1, 1]) {
      const x = q === -1 ? a + 6 : z - 6
      if (floor === p.balcony) brace(b, c, x, v + 5, x - q * 21, v + 26, wood, 4)
      else if (p.plan === 'gantry') {
        const base = round(p.site.floor.surface(p.x + x) - p.y)
        brace(b, c, x, v + 3, x, base, wood, 4)
        brace(b, c, x, v + 31, x - q * 21, v + 6, wood, 3)
      }
    }
  d(c.ink, a - 1, v, z - a + 3, 11)
  d(wood, a + 1, v + 2, z - a - 1, 6)
  d(c.rim, a, v, z - a + 1, 2)
  for (let i = a + 5; i < z - 3; i += stone ? 18 : 13) {
    d(c.dark, i, v + 2, 2, 6)
    d(trim, i + 2, v + 3, 2, 2)
  }
}
export function drawFront(b, c, p) {
  const ground = (x) => round(p.site.floor.surface(p.x + x) - p.y)
  homes[p.plan].draw(b, c, p, ground)
  for (const step of p.stoop ?? []) landing(b, c, p, step)
  landing(b, c, p, p.balcony)
  // A small warm light above a latch is common to every working front door.
  b.d(c.ink, -33, -75, 16, 4)
  b.line(c.ink, -29, -72, -29, -64, 2)
  lamp(b, c, -29, -60)
}
export function streetMotion(b, c, p, t, finds) {
  const lit = finds.has('open-' + p.id)
  homes[p.plan].animate(b, c, p, t, lit, finds)
  if (lit) halo(b.ctx, 0, -28, 58, c.grain)
}
