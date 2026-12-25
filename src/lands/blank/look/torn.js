// The black side of the sheet is many leaves deep, and in places they have come away. One sees their edges,
// one behind the other, and where the last of them is torn one looks into the evening behind: there hang
// more sheets (sheets.js).
import { drift } from '../../kit/paint/raster.js'
import { across, down } from './places.js'

// Every tear is a chain of round holes, `[column, row, radius]` in squares, pulled together into one. They
// keep clear of the windows, which need something to hang on, and of where she looks for her line.
const chains = [
  [
    [33, 7, 2.5],
    [45, 6, 4.6],
    [59, 9, 5.4],
    [70, 13, 3.4],
  ],
  [
    [47, 21, 1.6],
    [53, 21, 2.6],
    [55, 27, 3.2],
    [47, 29, 1.7],
    [38, 25, 3.2],
  ],
  [
    [64, 42, 1.4],
    [71, 43, 2.8],
    [79, 40, 1.2],
  ],
  [
    [35, 43, 1.5],
    [42, 43, 2.2],
  ],
]
const tears = chains.map((chain) => {
  const points = chain.map(([col, row, r]) => ({ x: across(col), y: down(row), r: r * 16 }))
  const reach = (of, way) =>
    Math[way > 0 ? 'max' : 'min'](...points.map((p) => p[of] + way * (p.r + 60)))
  return {
    points,
    left: reach('x', -1),
    right: reach('x', 1),
    top: reach('y', -1),
    bottom: reach('y', 1),
  }
})
const none = 60

function distance({ points }, x, y) {
  let best = none
  for (let i = 1; i < points.length; i++) {
    const [a, z] = [points[i - 1], points[i]]
    const [dx, dy] = [z.x - a.x, z.y - a.y]
    const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)))
    const far = Math.hypot(x - a.x - u * dx, y - a.y - u * dy) - a.r - u * (z.r - a.r)
    if (far < best) best = far
  }
  return best
}

/** How many pixels it is from here to the nearest hole. Below 0 is inside it, 60 is far away. */
export function gap(x, y) {
  let best = none
  for (const tear of tears)
    if (x > tear.left && x < tear.right && y > tear.top && y < tear.bottom)
      best = Math.min(best, distance(tear, x, y))
  if (best >= none) return none
  // Paper tears in long bows with small teeth.
  return best + (drift(x * 0.034, y * 0.034, 61) - 0.5) * 34 + (drift(x * 0.17, y * 0.17, 62) - 0.5) * 9
}

/** Whether any of a stretch of the land, in world pixels, can be seen through. */
export const seenThrough = (left, top, right, bottom) =>
  tears.some((t) => t.left < right && t.right > left && t.top < bottom && t.bottom > top)
