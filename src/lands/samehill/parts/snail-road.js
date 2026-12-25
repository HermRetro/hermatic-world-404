import { turf } from '../turf.js'

// The way of the snail: once round the ring, close to the ground, up one bank and down the other. Its place on
// it is one number, `s`, in pixels from the eastern foldline westwards.
const size = 16
const grain = 4
const [west, east] = [100, 180]
// Down the western bank it goes round the ring of stones about the round door.
const door = { x: 126 * size, y: 25 * size - 15, r: 18 }

const roads = new WeakMap()

/** The corners of the way, in pixels of the land, from the east to the west. */
function corners(land) {
  const line = turf(land).map((y) => y - land.top)
  const at = []
  for (let i = (east * size) / grain - 1; i >= (west * size) / grain; i--) {
    const x = i * grain + grain / 2
    const last = at.at(-1)
    // A bank begins and ends on the line between two squares.
    if (last && Math.abs(last[1] - line[i]) > 10) {
      const edge = x + grain / 2
      at.push([edge, last[1]])
      if (edge === door.x) at.push(...aroundTheDoor())
      else at.push([edge, line[i]])
    } else if (!last || x < last[0]) at.push([x, line[i]])
  }
  return at
}

function aroundTheDoor() {
  const arc = []
  for (let a = -90; a >= -236; a -= 12)
    arc.push([
      door.x + door.r * Math.cos((a / 180) * Math.PI),
      door.y + door.r * Math.sin((a / 180) * Math.PI),
    ])
  return arc
}

/** The whole way, with the distance from its beginning at every corner. */
export function roadOf(land) {
  if (roads.has(land)) return roads.get(land)
  let s = 0
  const points = corners(land).map(([x, y], n, all) => {
    if (n) s += Math.hypot(x - all[n - 1][0], y - all[n - 1][1])
    return { x, y, s }
  })
  const road = { points, long: s + grain }
  roads.set(land, road)
  return road
}

/** Where `s` is, and which way the ground faces there: `{ x, y, nx, ny }` in pixels of the land. */
export function placeOn({ points, long }, s) {
  const at = ((s % long) + long) % long
  let [a, b] = [0, points.length - 1]
  while (b - a > 1) {
    const m = (a + b) >> 1
    if (points[m].s <= at) a = m
    else b = m
  }
  const [from, to] = [points[a], points[b]]
  const far = to.s - from.s || 1
  const u = Math.min(1, (at - from.s) / far)
  const [dx, dy] = [(to.x - from.x) / far, (to.y - from.y) / far]
  return { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u, nx: -dy, ny: dx }
}

/** The nearest place on the way, or null if it is farther than `reach` pixels. */
export function nearestOn({ points }, x, y, reach = 12) {
  let best = null
  let least = reach
  for (const one of points) {
    const far = Math.hypot(one.x - x, one.y - y)
    if (far < least) {
      least = far
      best = one.s
    }
  }
  return best
}
