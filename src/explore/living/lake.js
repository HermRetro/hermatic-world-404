import { guest, tableSet } from './supper.js'
import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { remember, ringHits } from '../adventure/tools.js'

export const keys = ['wick-ebb', 'wick-fire', guest]
export const workshop = 'The Wickworks'
const [ebb, fire] = keys

// An old lamp workshop cut into the dry bank of the midway. The old pier and
// spillway are still complete routes without this connection.
export function build(districts) {
  const site = districts.get('sunset-lake')
  const hollow = site.walks.find((w) => w.trail === 'Lantern Hollow')
  const wharf = site.walks.find((w) => w.trail === 'Sunken Wharf')
  function shelf(id, points, secret, support) {
    const w = contour(points, {
      site,
      trail: workshop,
      id,
      secret,
      needs: secret,
      below: !support,
      support: support ?? site.floor,
    })
    site.platforms.push(w)
    site.path.geometry.push(w)
    return w
  }
  const y = hollow.surface(1744)
  const bed = shelf(
    'wick-bed',
    [
      [1744, y],
      [1806, y],
      [1856, 430],
      [1900, 451],
      [1958, 467],
      [2050, 467],
      [2115, 445],
      [2205, 439],
    ],
    ebb,
  )
  const bench = shelf(
    'wick-bench',
    [
      [2116, 391],
      [2186, 391],
    ],
    ebb,
    bed,
  )
  const racks = [
    shelf(
      'wick-cradle',
      [
        [2012, 344],
        [2084, 344],
      ],
      fire,
      bed,
    ),
    shelf(
      'wick-rack',
      [
        [2117, 298],
        [2186, 298],
      ],
      fire,
      bed,
    ),
    shelf(
      'wick-loft',
      [
        [2016, 254],
        [2081, 254],
      ],
      fire,
      bed,
    ),
  ]
  site.wick = {
    bed,
    bench,
    racks,
    hollow,
    wharf,
    mirror: 1516,
    gate: 1748,
    clapper: { x: 1721, y: 367 },
    lens: { x: 1942, y: 370 },
  }
}

export function drawdown(g) {
  if (!g.finds.has(ebb)) return 0
  const age = g.time - (g.foundAt[ebb] ?? -4)
  const u = g.reduced ? 1 : Math.min(1, age / 2.4)
  return u * u * (3 - 2 * u)
}

export function wickBounds(g, gallery) {
  const q = g.site.wick
  if (!q || !(g.trail === workshop || gallery === q.hollow || g.trail === q.hollow.trail)) return
  // Keep feet on the dry side of the portcullis until the outlet empties.
  return { left: q.hollow.left + 12, right: drawdown(g) === 1 ? q.bed.right - 12 : q.gate - 8 }
}
export function wickHatch(g) {
  const q = g.site.wick
  if (!q || g.hero.ground !== g.site.fair.landing || !g.finds.has(fire)) return false
  const loft = q.racks.at(-1)
  return g.hero.x >= loft.left && g.hero.x <= loft.right
}
export function hint(g) {
  const q = g.site.wick
  if (!q) return
  const { x, ground } = g.hero
  if (wickHatch(g)) return { key: 'S', name: workshop, up: false }
  if (ground === q.wharf && Math.abs(x - q.mirror) < 25)
    return { key: 'S', name: q.hollow.trail, up: false }
  if (ground === q.hollow && x > q.clapper.x - 61 && !g.finds.has(ebb) && g.finds.has('bell'))
    return { key: '1', name: 'Pocket Bell' }
  if (ground === q.bench && !g.finds.has(fire) && g.finds.has('prism'))
    return { key: '2', name: 'Glass Prism' }
}
export function update(g) {
  const q = g.site.wick
  if (!q || g.room || g.hollow || g.under) return
  if (g.hero.ground === q.wharf && Math.abs(g.hero.x - 1654) < 118 && tableSet(g)) remember(g, guest)
  const { echo, beam } = g
  if (g.trail === q.hollow.trail && echo?.at === g.time && ringHits(q.clapper.x, q.clapper.y, echo))
    remember(g, ebb)
  if (g.trail !== workshop || beam?.at !== g.time) return
  // Only the firing bench lines up with the bullseye. Catch light from
  // the travelling ray, never just from having a prism in the room.
  if (beam.x > q.lens.x && beam.end <= q.lens.x && Math.abs(beam.y - q.lens.y) < 7) {
    beam.end = q.lens.x
    remember(g, fire)
  } else beam.end = Math.min(q.bed.right, beam.end)
}
