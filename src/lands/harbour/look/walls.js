import { colOf, rowOf } from '../../kit/tiles.js'
import { boarded, washed } from './built.js'
import { cave, sea, tide } from './rock.js'

// What is behind the open squares goes by the place and not by the room. Columns and rows of the land.
const [left, top] = [115, -120]

const rock = cave()
const pale = cave({ from: 1, to: 4 })
const hemp = boarded({
  tones: ['#1c1830', '#261c38', '#33243f', '#432d45'],
  gap: '#151428',
  post: ['#4e3044', '#7a4a4c'],
  every: 8,
})
const bunks = boarded({
  tones: ['#253258', '#2f3d66', '#3b4a74', '#4a5478'],
  gap: '#1b2344',
  post: ['#6d3945', '#9f514b'],
  every: 5,
  lying: true,
  wide: 9,
})
const loft = boarded({
  tones: ['#2a1f3d', '#38284a', '#4a2f50', '#5c3850'],
  gap: '#1d1833',
  post: ['#6d3945', '#9f514b'],
  every: 6,
})
const parlour = washed({ tones: ['#33406b', '#434f7a', '#55608a', '#6a7397'], gap: '#2a3562' })
const cooler = washed({ tones: ['#1f3558', '#28456a', '#33577a', '#43698a'], gap: '#1b2c50' })
const hall = boarded({
  tones: ['#2e2039', '#432a40', '#5a3745', '#74464a'],
  gap: '#22192f',
  post: ['#7f434a', '#c57351'],
  every: 9,
  lying: true,
  wide: 13,
})
const bilge = boarded({
  tones: ['#112334', '#163041', '#1d3f4e', '#28525b'],
  gap: '#0d1a2a',
  lying: true,
  wide: 14,
})
const quay = washed({ tones: ['#1b2344', '#253058', '#33406b', '#45517c'], gap: '#161d3a' })
const straw = boarded({ tones: ['#2f2036', '#4a2f3d', '#6a4242', '#8a5a4c'], gap: '#22182c', wide: 8 })

/** @typedef {{ tone(x: number, y: number, far: number): number }} Wall */

/** Columns and rows from, columns and rows to, and what is there; the first that fits counts.
 * @type {[number, number, number, number, Wall][]} */
const places = [
  [9, 36, 12, 48, rock],
  [2, 47, 47, 56, hemp],
  [43, 23, 59, 37, bunks],
  [76, 23, 104, 42, loft],
  [94, 38, 98, 55, hemp],
  [85, 0, 99, 18, parlour],
  [126, 56, 137, 66, cooler],
  [185, 18, 189, 23, rock],
  [156, 23, 202, 42, hall],
  [177, 40, 180, 50, rock],
  [157, 43, 165, 72, cooler],
  [165, 51, 202, 56, bilge],
  [204, 12, 211, 18, bilge],
  [204, 32, 220, 37, pale],
  [202, 36, 229, 56, quay],
  [249, 58, 263, 67, straw],
  [261, 29, 269, 59, pale],
]

const natural = new Set([rock, pale])
const whatAt = (col, row) => {
  const [c, r] = [col - left, row - top]
  return places.find(([a, b, x, y]) => c >= a && c <= x && r >= b && r <= y)?.[4] ?? rock
}

/** The wall behind a square of the world, and whether somebody has built it. */
export function wallAt(col, row) {
  const wall = whatAt(col, row)
  return { wall, built: !natural.has(wall) }
}

export const walls = {
  tone(x, y, far) {
    // On the walls only the line itself is left.
    const line = Math.abs(y - sea) < 4 ? tide(x, y, 0) : 0
    return line || whatAt(colOf(x), rowOf(y)).tone(x, y, far)
  },
}
