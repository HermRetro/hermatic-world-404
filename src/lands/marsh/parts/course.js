import { track } from '../../kit/parts/rides/path.js'
import { edgeOf, middleOf } from './spot.js'

// The way the horse of the carousel takes when it goes for a walk: down from the deck, over the skin of the
// Still Water in front of everything that stands in it, across the island, round the belfry and up the front
// of the Needle. By column and row of its hooves; a third number is how many pixels it leaps to get there.
/** @type {[number, number, number?][]} */
const stations = [
  [76, 27],
  [77.6, 27],
  [83, 30.2, 26],
  [108.5, 30.2],
  [113.5, 28, 26],
  [119.6, 28],
  [124.4, 28, 24],
  [130, 23, 20],
  [134.6, 23],
  [141.2, 28, 22],
  [147, 30.2, 22],
  [168.6, 30.2],
  // Four leaps, from one crack in the rock to the next.
  [172.4, 27.9, 34],
  [177.6, 23.4, 36],
  [174.6, 18.8, 34],
  [176, 14, 38],
]
const grain = 10

/** Its line, `track(points)` of the kit, with `leaps`: from where to where it is in the air. */
export function course(land) {
  /** @param {[number, number, number?]} station */
  const place = ([col, row]) => ({ x: middleOf(land, 0) + col * 16, y: edgeOf(land, 0) + row * 16 })
  const points = [{ ...place(stations[0]), bend: 0 }]
  const leaps = []
  let length = 0
  for (const [n, station] of stations.entries()) {
    if (!n) continue
    const [from, to, high] = [place(stations[n - 1]), place(station), station[2] ?? 0]
    const steps = high ? grain : 1
    const begins = length
    for (let i = 1; i <= steps; i++) {
      const u = i / steps
      const last = points.at(-1)
      const next = {
        x: from.x + (to.x - from.x) * u,
        y: from.y + (to.y - from.y) * u - high * 4 * u * (1 - u),
        bend: 0,
      }
      length += Math.hypot(next.x - last.x, next.y - last.y)
      points.push(next)
    }
    if (high) leaps.push([begins, length])
  }
  return Object.assign(track(points), { leaps })
}
