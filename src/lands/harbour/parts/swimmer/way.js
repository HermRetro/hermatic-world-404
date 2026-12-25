import { size } from '../../../kit/tiles.js'
import { long } from './body.js'

// Once round the harbour. It swims to the left past Bram and behind the house to Ada, down into the clouds, and comes
// out of them again far on the right, behind the lamp and the field. Places are where its house is, by square.
const first = [
  [195, 12],
  [186, 9],
  [168, 5],
  [150, 13],
  [131, 24],
  [116, 21],
  [99, 10],
  [82, 12],
  [66, 30],
  [54, 50],
]
const second = [
  [279, 34],
  [268, 20],
  [254, 9],
  [236, 13],
  [220, 8],
  [206, 9],
  [195, 12],
]
const pace = 64
// In the white it takes a breath before it is somewhere else.
const [mist, breath] = [1.8, 1.4]

const between = (a, b, c, d, k) =>
  0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k ** 3)

/** A line through these places as points a few pixels apart, with how far along each is. */
function lineOf(places) {
  const line = []
  let far = 0
  for (let n = 0; n < places.length - 1; n++) {
    const four = [-1, 0, 1, 2].map((m) => places[Math.max(0, Math.min(places.length - 1, n + m))])
    for (let i = 0; i < 24; i++) {
      const spot = [0, 1].map((axis) => between(...four.map((one) => one[axis] * size), i / 24))
      const last = line.at(-1)
      if (last) far += Math.hypot(spot[0] - last[0], spot[1] - last[1])
      line.push([...spot, far])
    }
  }
  const end = places.at(-1).map((n) => n * size)
  const last = line.at(-1)
  line.push([...end, far + Math.hypot(end[0] - last[0], end[1] - last[1])])
  return line
}
const lines = [lineOf(first), lineOf(second)]

function along(line, far) {
  let n = 1
  while (n < line.length - 1 && line[n][2] < far) n++
  const [a, b] = [line[n - 1], line[n]]
  const k = Math.max(0, Math.min(1, (far - a[2]) / (b[2] - a[2])))
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}

/** A new round. `half` 0 until the clouds and 1 after them, `far` pixels along it. */
export const begin = () => ({ half: 0, far: 0, speed: 0, rest: 0, left: false, step })

/** Nobody is with it any more, so it need not go slowly. */
export const away = (way) => (way.left = true)

/** One step of it. True once it lies beside the Crown again. */
function step(whale, w, dt) {
  const way = whale.way
  const line = lines[way.half]
  const total = line.at(-1)[2]
  const rest = total - way.far
  const wish = way.half ? Math.min(pace, 6 + rest * 0.45) : pace
  way.speed += Math.max(-40 * dt, Math.min(22 * dt, wish * (way.left ? 1.6 : 1) - way.speed))
  way.far = Math.min(total, way.far + way.speed * dt)
  const { land } = whale
  const [x, y] = along(line, way.far)
  whale.sx = land.left + 203 * size - long + x - 195 * size
  whale.sy = land.top + y
  if (way.far < total) return false
  if (way.half) return true
  way.rest += dt
  if (way.rest < breath) return false
  way.half = 1
  way.far = 0
  // Nothing to be seen, so the picture need not travel there.
  w.game.warp++
  return false
}

/** How thick the clouds are around it, from 0 to 1. */
export function whiteness(way) {
  const line = lines[way.half]
  const togo = (line.at(-1)[2] - way.far) / pace
  const since = way.far / pace
  return Math.max(0, Math.min(1, way.half ? 1 - since / mist : 1 - togo / mist))
}
