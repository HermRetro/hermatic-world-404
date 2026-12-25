import { backing, plate, timber } from '../kit/paint/matter.js'
import { tint } from '../kit/paint/raster.js'
import { fittings } from '../kit/paint/fittings.js'
import { rippled } from './look/earth.js'
import { tiled, tileWall } from './look/tiles.js'
import { growing, rowAt, sunken } from './look/growing.js'
import { mouths } from './look/mouths.js'
import { night, nightAt, peachAt, waters } from './waters.js'

// Peach water on turquoise ground. Colours are turned round like everything else: pines are rose, the brightest
// edge of the hills is their underside, and only fire looks the way it does anywhere.
export const corner = { left: 1200, top: 2564 }
const row = (n) => rowAt(corner.top, n)

/** The water of everything that has two sides. */
export const peach = { skin: '#fff3bb', glint: '#ffcc87', shallow: '#dd8160', deep: '#a9545a' }

// A room may have another wall below a row of the land than above it.
const under = (line, above, below) => ({
  tone: (x, y, gap) => (y < line ? above : below).tone(x, y, gap),
})
// The cave behind the wood goes on a little into the room with the falls, up to where the tiles begin.
const beside = (line, below, left, right) => ({
  tone: (x, y, gap) => (x < line && y < below ? left : right).tone(x, y, gap),
})
// The hills and the sand are one ground: the line between them wanders.
const hill = (tones) => ({ ...rippled(tones), mingles: true })
const cave = backing({ tones: ['#1c1a38', '#262145', '#352a50', '#46345a'], reach: 22 })
const dome = backing({ tones: ['#20203e', '#33294a', '#4d3553', '#6b4559'], reach: 60 })
const shower = tileWall({
  tones: ['#13303c', '#173a46', '#1c4853', '#23585f'],
  joint: '#13303d',
  band: '#8cc7b0',
  bands: [row(30), row(21) + 8],
  every: 32,
})

// Behind water every wall has the colour of that water. Where there is none it is the wall it was.
/** @param {number[]} part */
const box = ([c0, r0, c1, r1]) => ({
  left: corner.left + c0 * 16,
  right: corner.left + (c1 + 1) * 16,
  top: row(r0) + 3,
  bottom: row(r1 + 1) - 3,
})
const sheets = Object.values(waters).map((parts) => ({ whole: box(parts[0]), parts: parts.map(box) }))
const dark = row(night.top) + 3
const flooded = (wall) => ({
  tone(x, y, gap) {
    if (y >= dark - 3) return tint(nightAt(Math.max(0, y - dark)))
    const wet = sheets.find(({ parts }) =>
      parts.some((one) => x >= one.left && x < one.right && y >= one.top - 3 && y < one.bottom + 3),
    )
    if (!wet) return wall.tone(x, y, gap)
    return tint(peachAt(Math.min(y - wet.whole.top, wet.whole.bottom - y)))
  },
})
const plain = flooded(backing({ tones: ['#0c2733', '#0f303d', '#143c49', '#194a56'], reach: 26 }))
const backs = {
  cave,
  dome,
  tiles: under(
    row(14),
    beside(
      corner.left + 87 * 16,
      row(8),
      cave,
      tileWall({
        tones: ['#123039', '#163c46', '#1b4b54', '#225a61'],
        joint: '#12333d',
        band: '#53b9a4',
        bands: [row(12) + 4, row(7) + 6],
      }),
    ),
    dome,
  ),
  bath: under(
    row(16),
    tileWall({
      tones: ['#1a3346', '#20405a', '#28506a', '#336278'],
      joint: '#1b3850',
      band: '#dd8160',
      bands: [row(13) + 2, row(6) + 8],
    }),
    shower,
  ),
  shower,
}
for (const [name, wall] of Object.entries(backs)) backs[name] = flooded(wall)

export const look = {
  materials: {
    1: hill({
      floor: ['#a0e3c8', '#53b9a4', '#2a8f8d', '#1b6670', '#12424f', '#0f3441'],
      roof: ['#fff3bb', '#a0e3c8', '#53b9a4', '#2a8f8d', '#1b6670', '#12424f'],
      side: ['#53b9a4', '#2a8f8d', '#1b6670', '#12424f'],
      rings: ['#17505c', '#134450', '#113c49', '#0f3442'],
      deep: '#0b2430',
    }),
    // Bath tiles, dusty rose and plum.
    2: tiled({
      dark: '#41234b',
      light: '#5f3258',
      glaze: '#8f4d63',
      joint: '#24152f',
      rim: '#ffe2b0',
      deep: '#21142c',
    }),
    // Boards of piers and galleries.
    3: timber({
      face: '#7a3357',
      light: '#b34a5f',
      rim: '#ffcc87',
      gap: '#1f1230',
      dark: '#552746',
      nail: '#ffb29a',
      deep: '#1f1230',
    }),
    // Sand, by the water and over it.
    4: hill({
      floor: ['#fff3bb', '#ffcc87', '#dd9a70', '#a9645f', '#6b3d55', '#472c49'],
      roof: ['#ffcc87', '#dd9a70', '#a9645f', '#6b3d55', '#472c49'],
      side: ['#ffcc87', '#dd9a70', '#a9645f', '#6b3d55'],
      rings: ['#5a3850', '#4a304a', '#402a44'],
      deep: '#2a1f38',
    }),
    // Riveted iron with a brass edge.
    6: plate({
      face: '#33304f',
      light: '#565079',
      rim: '#ffcc87',
      seam: '#171a34',
      dark: '#28274a',
      deep: '#1d1c38',
      across: 16,
    }),
  },
  back: plain,
  backs,
  passes: [
    sunken(),
    fittings({
      plank: ['#b34a5f', '#7a3357', '#4a2445'],
      rim: '#ffcc87',
      cord: '#a9545a',
      prop: ['#41234b', '#7a3357'],
    }),
    mouths(corner),
    growing(corner),
  ],
  // Below lies nothing but rock, and above it is the rock the well has been let into. At the sides are neighbours.
  beyond: { left: 0, top: 0, right: 0, bottom: 360, rock: true },
  fringe: [
    { at: [-6, -20], size: [86, 20], frays: 'left', joins: 'waterworks' },
    { at: [160, 0], size: [40, 20], frays: 'right', joins: 'undercroft' },
  ],
  air: false,
  water: { skin: '#9fd8d8', glint: '#4f8fa8', shallow: '#1a2c56', deep: '#0b1128' },
}
