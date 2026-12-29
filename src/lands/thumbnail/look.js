import { fittings, growth } from '../kit/paint/fittings.js'
import { mosaic } from '../kit/screen/effects.js'
import { across, block, corner } from './lattice.js'
import { dots, haze } from './look/dots.js'
import { growing, mouths } from './look/growing.js'
import { blue, board, brick, glass, stone, turf } from './look/hill.js'
import { buried } from './look/inside.js'
import { shimmer } from './parts/stair.js'
import { tiled } from './look/walls.js'
import { grainOf, marks, turning } from './look/marks.js'

// Walls behind the rooms: four near tones each, the darkest beside the rock.
export const walls = {
  hall: ['#1a1b38', '#211f41', '#29244a', '#322a52'],
  house: ['#2c1b36', '#38213d', '#472a45', '#58354c'],
  cellar: ['#0f1d38', '#132643', '#17304f', '#1d3c5c'],
  gallery: ['#1c2038', '#232840', '#2b3148', '#353a4e'],
  album: ['#2a1e39', '#332341', '#3e2a49', '#4a3350'],
  porch: ['#231c38', '#2c2342', '#372b4c', '#433455'],
}
// One painter knows all of them, see `backOf`; the rooms only name theirs.
const everywhere = (wall) => ({
  back: wall,
  backs: Object.fromEntries(Object.keys(walls).map((name) => [name, wall])),
})

const hazy = (shift) => {
  const rock = dots(shift)
  return {
    materials: { 1: rock, 2: rock, 3: rock, 4: rock, 5: rock, 6: rock },
    ...everywhere(haze(walls, shift)),
    passes: [],
  }
}

// While light comes or goes the blocks in question are drawn in ever smaller dots, or larger ones.
function screen({ land, w }) {
  const { turned } = land.state.focus
  if (w.reduced || !turned.size) return []
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const [i, at] of turned) {
    if (w.time - at > turning) continue
    const x = corner[0] + (i % across) * block
    const y = corner[1] + Math.floor(i / across) * block
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x + block)
    bottom = Math.max(bottom, y + block)
  }
  if (left > right) return []
  return [
    mosaic({
      coarsest: 16,
      her: 0,
      shift: [16, 0],
      grain: (x, y) => grainOf(land, x, y, w.time),
      area: { left, top, right, bottom },
    }),
  ]
}

export const look = {
  beyond: { left: 460, right: 540 },
  materials: { 1: turf, 2: glass, 3: brick, 4: stone, 5: blue, 6: board },
  ...everywhere(tiled(walls)),
  passes: [
    buried,
    mouths,
    fittings({ cord: '#e3a873' }),
    growth({ stones: 0, roots: 0.16, spikes: 0.3, spike: ['#23203c', '#5d4a55'], floor: growing }),
  ],
  // In the dark nothing grows, hangs or lies about: it is all too small.
  pages: { coarse: hazy(0), coarse1: hazy(1) },
  life(ctx, scene) {
    shimmer(ctx, scene)
    marks(ctx, scene)
  },
  screen,
}
