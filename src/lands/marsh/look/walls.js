import { colOf, rowOf } from '../../kit/tiles.js'
import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'

// What stands behind the open squares of the land goes by the place, not by the room: a room here has a
// lake, a hollow trunk and a cave in it, each with a wall of its own.
const [left, top] = [-525, -20]

const peat = backing({ tones: ['#18213a', '#1f2b42', '#28394c', '#33485a'] })
const rock = backing({ tones: ['#0c1526', '#101d30', '#15293b', '#1b3646'] })
const wood = backing({ tones: ['#231d30', '#2b2436', '#352c3b', '#3f3541'], reach: 26 })

// Black water has nothing behind it, only less light the deeper one looks.
const depths = ['#1c3d49', '#17323f', '#132837', '#0f1f30', '#0d1b2e', '#0c1729'].map((one) => tint(one))
const water = {
  tone(x, y) {
    const down = (y - 164) / 74 + (drift(x * 0.011, y * 0.03, 23) - 0.5) * 1.5
    return depths[Math.max(0, Math.min(depths.length - 1, Math.floor(down)))]
  },
}

// Boards on end with dark joints, and a rail at the height of a hand.
function panels(tones, joint, rail) {
  const c = tones.map((one) => tint(one))
  const [gap, bar] = [tint(joint), tint(rail)]
  return {
    tone(x, y, far) {
      const u = ((x % 11) + 11) % 11
      if (u === 0) return gap
      if ((((y - 4) % 96) + 96) % 96 === 62 && far > 6) return bar
      const n = drift(Math.floor(x / 11) * 3.7, y * 0.02, 24)
      return c[Math.floor(n * 2.99 * Math.min(1, 0.5 + far / 40))]
    },
  }
}
const mill = panels(['#26232f', '#2f2b37', '#3a3541'], '#1a1828', '#4a4450')
const fair = panels(['#33203f', '#41234b', '#4e2c52'], '#26172f', '#694459')
const cloak = panels(['#2a2636', '#342d3e', '#3f3644'], '#1b1929', '#5d4a50')

// Round stone in courses, wet at every joint.
const stones = ['#1d2838', '#243141', '#2d3b48', '#394a52'].map((one) => tint(one))
const [joint, wet] = [tint('#151d2e'), tint('#4b6168')]
const vault = {
  tone(x, y, far) {
    const row = Math.floor((y + 4 * Math.sin(x * 0.02)) / 12)
    const v = y + 4 * Math.sin(x * 0.02) - row * 12
    const u = (((x + (row % 2) * 13) % 26) + 26) % 26
    if (v < 1 || u === 0) return joint
    const which = speck(Math.floor((x + (row % 2) * 13) / 26), row, 41)
    if (v < 2 && which > 0.7) return wet
    return stones[Math.floor(Math.min(1, 0.3 + far / 60) * which * 3.99)]
  },
}

// Flats of the ghost train: hills cut out of board before a night of board, with two moons, for whoever has
// missed the first. Above, along the slope, there are only stars.
const night = ['#1d1830', '#251d38', '#2f2340', '#3d2b48', '#8d6f74'].map((one) => tint(one))
const moon = [tint('#694459'), tint('#8d6f74')]
const moons = [
  [116, 52],
  [127, 51],
].map(([col, row]) => [(left + col) * 16, (top + row) * 16])
const scenery = {
  tone(x, y) {
    const [u, v] = [x + 12 * drift(y * 0.05, 3, 44), y - (top + 53) * 16]
    for (const [mx, my] of moons) {
      if (Math.hypot(x - mx, y - my) < 17) return moon[Math.hypot(x - mx + 6, y - my + 5) < 12 ? 1 : 0]
    }
    const hill = 13 * Math.sin(u * 0.031) + 6 * Math.sin(u * 0.083 + 2)
    if (v > hill + 22) return night[3]
    if (v > hill) return night[2]
    if (speck(x >> 1, y >> 1, 43) > 0.997) return night[4]
    return night[(x >> 5) & 1]
  },
}

// Columns and rows of the land, both ends included; the first that fits counts.
/** Columns and rows from, columns and rows to, and what is behind them.
 * @type {[number, number, number, number, any][]} */
const places = [
  [286, 0, 298, 27, wood],
  [259, 4, 276, 23, mill],
  [138, 28, 140, 55, mill],
  [92, 6, 109, 24, fair],
  [214, 48, 220, 53, fair],
  [85, 40, 101, 46, cloak],
  [284, 40, 319, 53, vault],
  [110, 24, 137, 56, scenery],
  [174, 22, 180, 27, rock],
  [174, 41, 180, 48, rock],
  [141, 28, 239, 57, water],
  [225, 50, 256, 57, water],
  [17, 28, 113, 39, water],
  [278, 28, 283, 31, water],
  [290, 29, 332, 39, water],
]

// Where rock, stone or scenery ends in the middle of an opening the line wanders; boards end at a post.
const wandering = new Set([rock, vault, scenery])

export const walls = {
  tone(x, y, far) {
    const row = rowOf(y) - top
    const col = colOf(x) - left
    const beside = colOf(x + 7 * Math.sin(y * 0.06) + 4 * Math.sin(y * 0.17)) - left
    const place = places.find(([a, b, c, d, wall]) => {
      const at = wandering.has(wall) ? beside : col
      return at >= a && at <= c && row >= b && row <= d
    })
    return (place?.[4] ?? peat).tone(x, y, far)
  },
}
