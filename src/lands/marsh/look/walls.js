import { colOf, rowOf } from '../../kit/tiles.js'
import { backing } from '../../kit/paint/matter.js'
import { drift, tint } from '../../kit/paint/raster.js'

// What stands behind the open squares of the land goes by the place, not by the room: a room here has a
// lake, a hollow trunk and a cave in it, each with a wall of its own.
const [left, top] = [-525, -20]

const peat = backing({ tones: ['#18213a', '#1f2b42', '#28394c', '#33485a'] })
const rock = backing({ tones: ['#0c1526', '#101d30', '#15293b', '#1b3646'] })
const wood = backing({ tones: ['#231d30', '#2b2436', '#352c3b', '#3f3541'], reach: 26 })

// Black water has nothing behind it, only less light the deeper one looks.
const depths = ['#1c3d49', '#17323f', '#132837', '#0f1f30', '#0c182a', '#0a1324'].map((one) => tint(one))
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

// Columns and rows of the land, both ends included; the first that fits counts.
/** Columns and rows from, columns and rows to, and what is behind them.
 * @type {[number, number, number, number, { tone: Function }][]} */
const places = [
  [286, 0, 298, 27, wood],
  [261, 4, 276, 23, mill],
  [138, 28, 140, 55, mill],
  [92, 6, 109, 24, fair],
  [214, 48, 220, 53, fair],
  [174, 24, 180, 27, rock],
  [141, 28, 239, 57, water],
  [225, 50, 256, 57, water],
  [17, 28, 113, 39, water],
  [278, 28, 283, 39, water],
  [287, 29, 332, 39, water],
]

export const walls = {
  tone(x, y, far) {
    const [col, row] = [colOf(x) - left, rowOf(y) - top]
    const place = places.find(([a, b, c, d]) => col >= a && col <= c && row >= b && row <= d)
    return (place?.[4] ?? peat).tone(x, y, far)
  },
}
