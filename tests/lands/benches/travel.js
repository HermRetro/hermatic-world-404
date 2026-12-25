import { look } from '../../../src/lands/burrows/look.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { flagpole, moleStop } from '../../../src/lands/kit/parts/travel/index.js'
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

export const stops = [
  ['balloon', 'home', 'travel', at(here, 20, 18), 'harbour'],
  ['balloon', 'hill', 'abroad', at(there, 20, 18), 'canopy'],
  ['balloon', 'shaft', 'abroad', at(there, 44, 34), 'burrows'],
  ['moles', 'home', 'travel', at(here, 34, 18), 'undercroft'],
  ['moles', 'cave', 'abroad', at(there, 16, 34), 'mines'],
  ['moles', 'wall', 'abroad', at(there, 60, 18), 'clockwork'],
].map(([net, id, land, [x, y], picture, opens]) => ({
  net,
  id,
  land,
  kept: 'travel/' + net + '-' + id,
  x,
  y,
  opens,
  picture: pictures[picture],
}))

export const legs = []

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
        ['n', 60, 17],
      ]),
      things: {
        m: moleStop({ stop: 'cave', side: -1 }),
        n: moleStop({ stop: 'wall', side: 1 }),
        f: flagpole({ stop: 'hill', set: [4, 0], sets: 'flown' }),
        g: flagpole({ stop: 'shaft', set: [4, 0], rope: true, side: -1 }),
      },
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
      ]),
      things: {
        m: moleStop({ stop: 'home', side: 1 }),
        f: flagpole({ stop: 'home', set: [4, 0] }),
        c: crate({ id: 'crate' }),
      },
    },
  ],
  start(land, w) {
    w.travel = { stops, legs, wanted: new Set() }
  },
  // The other land arrives a while after somebody has asked for it, as it does over a slow line.
  step(land, w, dt) {
    if (!w.travel.wanted.has('abroad')) return
    land.state.waited = (land.state.waited ?? 0) + dt
    if (land.state.waited < (w.travel.slow ?? 0.5)) return
    w.raise(abroad)
    w.travel.wanted.delete('abroad')
  },
}
