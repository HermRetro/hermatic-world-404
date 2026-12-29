import { flight } from '../gallery.js'
import { contour } from '@hermretro/hermatic-engine/physics/collision'
import hollow from './hollow.js'
import dome from './dome.js'
import echo from './echo.js'
import tide from './tide.js'
import cinema from './cinema.js'

const halls = [hollow, dome, echo, tide, cinema]
export const discoveries = [
  'shelf',
  'model',
  'card',
  'mail',
  ...halls.flatMap((b) => b.finds.map((f) => f.id)),
]

// The road runs straight through the open ground storey. Platforms
// above it belong to the same collision world and camera as the road.
function building(site, spec, at, base = site.floor) {
  const { id, name, width, ledges, finds, paint } = spec
  const left = site.left + at
  const y = base.surface(left) - ledges[0][2]
  const floors = [base]
  const hall = {
    id,
    name,
    left,
    right: left + width,
    y,
    site,
    floors,
    paint,
    finds,
    entries: spec.entries,
  }
  for (const [a, z, v] of ledges.slice(1)) {
    const platform = contour(
      [
        [left + a, y + v],
        [left + z, y + v],
      ],
      {
        site,
        below: false,
        support: base,
        id: id + '-' + floors.length,
        trail: name,
      },
    )
    floors.push(platform)
    site.path.geometry.push(platform)
  }
  site.buildings.push(hall)
  return hall
}

// West approach, drop into the hall, east approach. The flanks of
// the tree and the mine climb back to the roadside without a ladder.
const banks = {
  hollow: [
    415,
    56,
    [
      [141, -4],
      [332, -4],
    ],
    [
      [1741, -5],
      [1823, 34],
    ],
  ],
  dome: [
    385,
    -62,
    [
      [131, 38],
      [227, 14],
    ],
    [
      [1668, -9],
      [1784, 62],
    ],
  ],
  echo: [
    182,
    128,
    [
      [62, 0],
      [107, 70],
    ],
    [
      [1682, 105],
      [1792, 105],
    ],
  ],
  cinema: [
    320,
    68,
    [
      [109, 12],
      [189, 68],
    ],
    [
      [1754, -74],
      [1830, -48],
    ],
  ],
  tide: [
    340,
    149,
    [
      [116, 8],
      [201, 88],
    ],
    [
      [1743, 84],
      [1825, 20],
    ],
  ],
}

export function foundations(id, profile) {
  const spec = halls.find((h) => h.site === id)
  if (!spec) return
  const [west, y] = profile.at(-1)
  const [a, drop, up, down] = banks[spec.id]
  const b = a + spec.width
  for (const [x, h] of [...up, [a - 16, drop], [b + 16, drop], ...down, [1920, 0]])
    profile.push([west + x, y + h])
  return { spec, at: west + a }
}

export function openHalls(site) {
  if (!site.hall) return
  const { spec, at } = site.hall
  const hall = building(site, spec, at)
  // Step off the hillside onto the broken brackets. Inside, the same
  // row of brackets forks up to the silk and down to the roots.
  if (hall.id === 'hollow')
    flight(site, { deck: hall.floors[4], side: -1 }, site.floor, [
      [at - 52, at - 6, 49],
      [at - 129, at - 77, 99],
    ])
  if (hall.id === 'echo') {
    const end = at + spec.width
    flight(site, { deck: hall.floors[1], side: 1 }, site.floor, [
      [end + 2, end + 52, 45],
      [end + 67, end + 117, 90],
      [end + 132, end + 182, 135],
      [end + 197, end + 247, 181],
      [end + 262, end + 312, 226],
    ])
  }
}

export function lakefront(lake, race) {
  const mill = building(
    lake,
    {
      id: 'mill',
      name: 'Grain Mill',
      width: 960,
      entries: ['mill', 'sacks', 'loft'],
      ledges: [
        [24, 936, 396],
        [24, 334, 244],
        [367, 458, 196],
        [521, 602, 146],
        [676, 936, 96],
        [462, 535, 345],
        [355, 424, 294],
      ],
    },
    5810,
  )
  building(
    lake,
    {
      id: 'lodge',
      name: 'Keeper’s Lodge',
      width: 600,
      entries: ['porch'],
      ledges: [
        [24, 576, 254],
        [198, 268, 205],
        [287, 350, 159],
        [380, 550, 113],
      ],
      finds: [{ id: 'model', x: 461, floor: 3, name: 'Wind model' }],
    },
    6900,
  )
  building(
    lake,
    {
      id: 'cellar',
      name: 'Root Cellar',
      width: 600,
      entries: ['cellar'],
      ledges: [[24, 576, 385]],
      finds: [{ id: 'shelf', x: 490, floor: 0, name: 'Slide bookcase' }],
    },
    6900,
    race,
  )
  building(
    lake,
    {
      id: 'office',
      name: 'Sorting Office',
      width: 880,
      entries: ['gallery', 'mail'],
      ledges: [[24, 856, 269]],
      finds: [{ id: 'mail', x: 226, floor: 0, name: 'Send mail cage' }],
    },
    5850,
    race,
  )
  return mill
}

export function buildingAt(g) {
  const h = g.hero
  return g.site.buildings.find(
    (b) =>
      h.x >= b.left &&
      h.x <= b.right &&
      (b.floors[0].below ? h.y > g.site.floor.surface(h.x) : h.y <= g.site.floor.surface(h.x) + 1),
  )
}

export function indoorAction(g) {
  if (g.reading) return { name: 'Put away', action: 'close' }
  const { ground, x } = g.hero
  if (!ground) return
  const hall = buildingAt(g)
  if (!hall) return
  const at = (i, u) => ground === hall.floors[i] && Math.abs(x - hall.left - u) <= 25
  const find = hall.finds?.find((f) => !g.finds.has(f.id) && at(f.floor, f.x))
  if (find) return { name: find.name, action: find.id }
  if ((hall.id === 'office' && at(0, 525)) || (hall.id === 'lodge' && g.finds.has('card') && at(0, 322)))
    return { name: g.finds.has('card') ? 'View postcard' : 'Take postcard', action: 'card' }
}

// Translate old room-local checkpoints once on load. Subsequent
// saves use the exact same world footing as every other stretch.
export function restoreHall(site, save) {
  if (!site) return
  for (const hall of site.buildings) {
    const state = save.room
    if (
      state &&
      hall.entries.includes(state.entry) &&
      Number.isInteger(state.floor) &&
      Number.isFinite(state.x) &&
      state.x >= 24 &&
      state.x <= hall.right - hall.left - 24
    ) {
      const ground = hall.floors[state.floor]
      const x = state.x + hall.left
      if (ground && ground.left <= x && x <= ground.right) return { ground, x }
    }
    const ground = hall.floors.find((f, i) => i > 0 && f.id === save.foot && f.trail === save.trail)
    if (!Number.isFinite(save.x)) return
    const x = site.left + save.x
    if (ground && x >= ground.left && x <= ground.right) return { ground, x }
  }
}
