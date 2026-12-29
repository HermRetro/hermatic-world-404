import { look } from '../../helpers/look.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { flagpole, moleStop, platform } from '../../../src/lands/kit/parts/travel/index.js'
import * as pictures from '../../../src/lands/stops/pictures.js'

// Two lands far apart, and the old road: everything that travels goes from the one to the other.
const bands = ['#1c2149', '#262553', '#352a5a', '#4a3260', '#653c66', '#84496a', '#a85a6b', '#c9706c']
const sky = (floor) =>
  function backdrop(ctx, { ox, oy, W, H }) {
    for (const [i, tone] of bands.entries()) {
      const top = floor - 330 + 40 * i
      ctx.fillStyle = tone
      ctx.fillRect(ox, i ? top : oy, W, H)
    }
  }

/** A room of 80 by 40 squares: open sky over a floor, a cave under it. */
function valley(put) {
  const grid = Array.from({ length: 40 }, (_, r) =>
    Array.from({ length: 80 }, (_, c) => {
      if (c < 1 || c > 78) return '#'
      if (r < 18) return ':'
      if (r > 26 && r < 34 && c > 4 && c < 60) return '.'
      return '#'
    }),
  )
  for (const [sign, c, r] of put) grid[r][c] = sign
  return grid.map((row) => row.join('')).join('\n')
}

const at = (origin, c, r) => [origin[0] + c * 16 + 8, origin[1] + r * 16]
const here = [36000, 6404]
const there = [-30000, 3204]
const half = [32000, 5204]

export const stops = [
  ['balloon', 'home', 'travel', at(here, 20, 18), 'harbour'],
  ['balloon', 'hill', 'abroad', at(there, 20, 18), 'canopy'],
  ['balloon', 'shaft', 'abroad', at(there, 44, 34), 'burrows'],
  ['coach', 'home', 'travel', at(here, 50, 18), 'rail', true],
  ['coach', 'middle', 'halfway', at(half, 20, 18), 'veranda', true],
  ['coach', 'far', 'abroad', at(there, 30, 18), 'edge', 'travel/stops'],
  ['coach', 'old', 'road', [7790, -693], 'rail', true],
  ['moles', 'road', 'road', [-985, 167], 'road'],
  // Without a molehill of their own: they only fill the row, as in the whole world.
  ['moles', 'garden', 'garden', [0, 9000], 'burrows'],
  ['moles', 'mill', 'garden', [0, 9000], 'waterworks'],
  ['moles', 'reeds', 'garden', [0, 9000], 'marsh'],
  ['moles', 'home', 'travel', at(here, 34, 18), 'undercroft'],
  ['moles', 'cave', 'abroad', at(there, 16, 34), 'mines'],
  ['moles', 'wall', 'abroad', at(there, 70, 18), 'clockwork'],
].map(([net, id, land, [x, y], picture, opens]) => ({
  net,
  id,
  name: 'The ' + id[0].toUpperCase() + id.slice(1),
  land,
  kept: 'travel/' + net + '-' + id,
  x,
  y,
  opens,
  picture: pictures[picture],
}))

export const legs = [
  {
    net: 'coach',
    from: 'home',
    to: 'middle',
    points: [
      [35400, 6300],
      [33600, 5300],
    ],
    speed: 540,
  },
  {
    net: 'coach',
    from: 'home',
    to: 'old',
    points: [
      [35200, 6200],
      [9400, -1300],
      [8500, -900],
    ],
    speed: 1400,
  },
  {
    net: 'coach',
    from: 'middle',
    to: 'far',
    points: [
      [31500, 5000],
      [-26000, 3000],
      [-27800, 3300],
    ],
    speed: 1400,
  },
]

export const abroad = {
  id: 'abroad',
  at: there,
  look: { ...look, backdrop: sky(there[1] + 288) },
  rooms: [
    {
      at: [0, 0],
      map: valley([
        ['f', 20, 17],
        ['g', 40, 33],
        ['m', 16, 33],
        ['n', 70, 17],
        ['p', 30, 17],
      ]),
      things: {
        p: platform({ stop: 'far', side: -1 }),
        m: moleStop({ stop: 'cave', side: -1 }),
        n: moleStop({ stop: 'wall', side: 1 }),
        f: flagpole({ stop: 'hill', set: [4, 0], sets: 'flown' }),
        g: flagpole({ stop: 'shaft', set: [4, 0], rope: true, side: -1 }),
      },
    },
  ],
}

// A stop on the way, where nothing else is.
export const halfway = {
  id: 'halfway',
  at: half,
  look: { ...look, backdrop: sky(half[1] + 288) },
  rooms: [
    {
      at: [0, 0],
      map: valley([['p', 20, 17]]),
      things: { p: platform({ stop: 'middle' }) },
    },
  ],
}

export default {
  id: 'travel',
  at: here,
  look: { ...look, backdrop: sky(here[1] + 288) },
  rooms: [
    {
      at: [0, 0],
      map: valley([
        ['f', 20, 17],
        ['c', 12, 17],
        ['m', 34, 17],
        ['p', 50, 17],
      ]),
      things: {
        p: platform({ stop: 'home', side: 1 }),
        m: moleStop({ stop: 'home', side: 1 }),
        f: flagpole({ stop: 'home', set: [4, 0] }),
        c: crate({ id: 'crate' }),
      },
    },
  ],
  start(land, w) {
    w.travel = { stops, legs }
    const road = w.lands.get('road')
    const beside = (part, x, y) => w.add(road, { ...part, x, y })
    // The Old Road supplies its own cutting. Keep just one stop on those rails.
    beside(platform({ stop: 'old', side: -1 }), 7790, -693)
  },
  // The other lands arrive a while after somebody has asked for them, as they do over a slow line.
  step(land, w, dt) {
    // For pictures: the middle of the night, a player who wants no motion, a line that takes very long.
    if (w.on(null, 'travel/night')) w.hour = () => 23
    if (w.on(null, 'travel/still')) w.game.world.reduced = true
    const slow = w.travel.slow ?? (w.on(null, 'travel/slow') ? 12 : 0.5)
    const late = (land.state.late ??= {})
    for (const def of [abroad, halfway]) {
      if (!w.wanted.has(def.id) || w.lands.has(def.id)) continue
      late[def.id] = (late[def.id] ?? 0) + dt
      if (late[def.id] < slow) continue
      w.raise(def)
    }
  },
}
