import { contour } from '@hermretro/hermatic-engine/physics/collision'

// The knock is heard through the joists. The glass must actually hit the
// reflector. The hidden runs of masonry are one floor lower than the house.
/** @type {[string,string,string,number,number,number[][],number[][]][]} */
const runs = [
  // house, buried landmark, clue, side, length, rock profile, upper islands
  [
    'sunset-lake-bread',
    'The Old Bread Run',
    'down',
    1,
    0,
    [
      [0.12, 74],
      [0.21, 0],
      [0.28, 63],
      [0.43, 158],
      [0.58, 59],
      [0.66, 118],
      [0.81, -4],
    ],
    [
      [0.21, 42],
      [0.28, 88],
      [0.35, 132],
      [0.42, 176],
      [0.49, 213],
      [0.55, 175],
      [0.62, 133],
      [0.69, 87],
      [0.76, 44],
    ],
  ],
  [
    'whispering-pines-inn',
    'Den of the White Stag',
    'bell',
    1,
    1164,
    [
      [0.23, 90],
      [0.42, 0],
      [0.61, 142],
      [0.74, 106],
      [0.88, -19],
    ],
    [
      [0.42, 48],
      [0.51, 95],
      [0.6, 132],
      [0.7, 129],
    ],
  ],
  [
    'root-garden',
    'The Sleeping Orchard',
    'seed',
    1,
    1370,
    [
      [0.16, 71],
      [0.27, 0],
      [0.46, 113],
      [0.57, 0],
      [0.78, 172],
    ],
    [
      [0.57, 41],
      [0.65, 82],
      [0.74, 122],
      [0.82, 99],
    ],
  ],
  [
    'seam-books',
    'A Book With No Spine',
    'prism',
    -1,
    1266,
    [
      [0.17, 0],
      [0.33, 107],
      [0.48, 27],
      [0.68, 145],
      [0.79, 106],
    ],
    [
      [0.17, 46],
      [0.255, 84],
      [0.34, 130],
      [0.42, 92],
      [0.51, 46],
    ],
  ],
  [
    'coast-lens',
    'The Lantern Below',
    'light',
    1,
    1584,
    [
      [0.23, 142],
      [0.38, 40],
      [0.48, 109],
      [0.59, 0],
      [0.79, 135],
    ],
    [
      [0.59, 43],
      [0.665, 88],
      [0.74, 132],
      [0.82, 115],
    ],
  ],
  [
    'clockwork-clock',
    'The Lost Minute',
    'ticking',
    -1,
    1326,
    [
      [0.16, 0],
      [0.32, 123],
      [0.56, 11],
      [0.61, 30],
      [0.67, 10],
      [0.75, 93],
    ],
    [
      [0.16, 42],
      [0.23, 90],
      [0.31, 135],
      [0.4, 90],
      [0.48, 45],
    ],
  ],
  [
    'unfinished-paint',
    'The Underdrawing',
    'graphite',
    1,
    1360,
    [
      [0.16, 113],
      [0.3, 46],
      [0.46, 0],
      [0.63, 94],
      [0.85, 186],
    ],
    [
      [0.46, 47],
      [0.54, 91],
      [0.62, 125],
      [0.705, 166],
      [0.8, 184],
    ],
  ],
  [
    'twilight-ruins-maps',
    'The Folded Abbey',
    'choir',
    1,
    1468,
    [
      [0.2, 0],
      [0.34, 123],
      [0.45, 98],
      [0.62, 171],
      [0.82, 0],
    ],
    [
      [0.2, 46],
      [0.28, 93],
      [0.36, 131],
      [0.44, 166],
      [0.52, 138],
      [0.61, 93],
      [0.69, 46],
    ],
  ],
  [
    'harbour-post',
    'Dead Letter Bay',
    'mail',
    1,
    1240,
    [
      [0.17, 67],
      [0.31, -18],
      [0.43, 117],
      [0.55, 0],
      [0.73, 134],
    ],
    [
      [0.55, 43],
      [0.64, 89],
      [0.72, 134],
      [0.8, 101],
    ],
  ],
  [
    'rainwell-bath',
    'The Salamander Nursery',
    'moon',
    -1,
    1420,
    [
      [0.18, 143],
      [0.35, 0],
      [0.51, 145],
      [0.65, 86],
      [0.83, 117],
    ],
    [
      [0.35, 40],
      [0.43, 81],
      [0.5, 129],
      [0.58, 147],
    ],
  ],
]
export const chambers = []
export function excavate(dwellings) {
  for (const [id, name, clue, dir, span, profile, steps] of runs) {
    const p = dwellings.find((h) => h.id === id)
    const hinges = {
      bread: 246,
      inn: 302,
      garden: 185,
      books: 257,
      lens: 208,
      clock: 211,
      paint: 328,
      maps: 215,
      post: 173,
      bath: 301,
    }
    const x = p.x + hinges[p.trade] * dir
    const end = id === 'sunset-lake-bread' ? dwellings.find((h) => h.id === 'sunset-lake-nets') : null
    const length = end ? end.x - 246 - x : Number(span)
    const at = (u) => Math.round(x + u * length * Number(dir))
    const roof = (u) => p.y + u * ((end?.y ?? p.y) - p.y)
    const bottom = (u) => roof(u) + 240
    const cave = {
      id,
      name,
      clue,
      dir,
      x,
      length,
      at,
      roof,
      bottom,
      home: p,
      open: 'tunnel-' + id,
      mark: 'seal-' + id,
      left: Math.min(x, at(1)) - 95,
      right: Math.max(x, at(1)) + 95,
      ledges: [],
      houses: end ? [p, end] : [p],
    }
    chambers.push(cave)
    const floor = [[-95 / length, 0], [0, 0], ...profile, [1, 0], [1 + 95 / length, 0]]
      .map(([u, y]) => [at(u), Math.round(bottom(u) + y)])
      .sort((a, b) => a[0] - b[0])
    const shape = (points, key, house = p) =>
      contour(points, { id: id + '-' + key, house, site: p.site, trail: name, cave })
    cave.bed = shape(floor, 'bed')
    function platform(u, y, r = 34, house = p) {
      const mid = at(u)
      const w = shape(
        [
          [mid - r, y],
          [mid + r, y],
        ],
        'ledge' + cave.ledges.length,
        house,
      )
      cave.ledges.push(w)
      return w
    }
    for (const [i, house] of cave.houses.entries()) {
      const dx = i ? -1 : 1
      house.cave = cave
      house.hatch = at(i)
      for (let n = 1; n <= 4; n++) {
        const steps = {
          bread: [0, 74, 0, 74],
          inn: [0, 87, 173, 83],
          clock: [0, 81, 23, 96],
          maps: [0, 82, 5, 90],
          garden: [0, 71, -7, 67],
          paint: [0, 91, 11, 65],
          post: [0, 76, 157, 74],
          bath: [0, 82, 9, 96],
          books: [0, 87, 174, 92],
          lens: [0, 95, 182, 95],
        }
        const shift = dx * steps[p.trade][n - 1]
        platform(i + shift / length, house.y + n * 48, 31, house)
      }
    }
    for (const [u, lift] of steps) platform(u, Math.round(bottom(u)) - lift, 51)
    cave.islands = cave.ledges.slice(cave.houses.length * 4)
    cave.altar = cave.islands.reduce((a, b) => (a.top < b.top ? a : b))
    cave.geometry = [...cave.houses.map((h) => h.floors[0]), ...cave.ledges, cave.bed]
  }
}
export function reveal(g) {
  const p = g.room?.place
  if (!p?.cave || g.room.lower || g.finds.has(p.cave.open)) return
  const c = p.cave
  const x = p.hatch,
    y = p.y - 21
  const { hero: h, echo, beam } = g
  const on = h.ground === p.floors[0] && Math.abs(h.x - x) < 32
  switch (c.clue) {
    case 'down':
      return on
    case 'moon':
      return on && g.night
    case 'graphite':
      return on && g.night && g.finds.has('open-' + p.id)
    case 'choir':
      return g.finds.has('belfry') && echo?.at === g.time && Math.hypot(echo.x - x, echo.y - y) < 145
    case 'ticking':
      return (
        g.finds.has('open-' + p.id) && echo?.at === g.time && Math.hypot(echo.x - x, echo.y - y) < 145
      )
    case 'light':
      return (
        g.finds.has('open-' + p.id) &&
        beam?.at === g.time &&
        Math.abs(beam.y - y) < 11 &&
        beam.end >= x &&
        beam.x <= x
      )
    case 'seed':
      return on && g.finds.has('open-' + p.id)
    case 'mail':
      return on && (g.finds.has('postmark') || g.finds.has('nightpost'))
    case 'bell':
      return echo && echo.at === g.time && Math.hypot(echo.x - x, echo.y - y) < 145
    case 'prism':
      return (
        beam && beam.at === g.time && Math.abs(beam.y - y) < 11 && (beam.x - x) * (beam.end - x) <= 0
      )
  }
}
export function atTrap(g) {
  const p = g.room?.place
  return (
    p?.cave &&
    g.hero.ground === p.floors[0] &&
    Math.abs(g.hero.x - p.hatch) < 30 &&
    (g.finds.has(p.cave.open) || reveal(g))
  )
}
