import { pack, unpack } from '../kit/world/pack.js'
import { east, under, west } from './fold.js'
import { indoors } from './fog.js'
import { wayOf } from './parts/bench-way.js'

// How she came over the hill the first time, from one fold to the other, written down while she thinks of
// something else: ten times a second where she was and what her feet did. The last hill shows it to her.
const size = 16
export const rate = 10
const longest = 45 * rate
/** Whoever stands about longer than this is only standing about. */
const pauses = 2 * rate
// She may take twice as long. Then it is played a little faster than it was.
const patience = 2 * longest
const [spanX, spanY] = [64, 64]

/** What her feet did, as it is written down. */
export const doing = { ground: 0, air: 1, low: 2, still: 3 }

const stateOf = (h) => {
  if (h.low || h.sit > 0 || h.ride) return doing.low
  if (!h.ground) return doing.air
  return Math.abs(h.vx) > 12 ? doing.ground : doing.still
}

/** Every other pair of points becomes one, as long as there are too many of them. */
function shorten(points) {
  let list = points
  while (list.length > longest) {
    const over = list.length - longest
    const every = Math.max(2, Math.floor(list.length / over))
    const next = list.filter((_, n) => n % every !== 1)
    if (next.length === list.length) return null
    list = next
  }
  return list
}

/** One number for each step: across, down, where she looks and what she does. The first place is a fold. */
export function written(points) {
  const list = shorten(points)
  if (!list || list.length < 2) return null
  const numbers = []
  for (let n = 1; n < list.length; n++) {
    const [dx, dy] = [list[n].x - list[n - 1].x + spanX, list[n].y - list[n - 1].y + spanY]
    if (dx < 0 || dx >= 2 * spanX || dy < 0 || dy >= 2 * spanY) return null
    numbers.push(((dx * 128 + dy) * 2 + (list[n].dir > 0 ? 1 : 0)) * 4 + list[n].doing)
  }
  const [first] = list
  return first.x + ' ' + first.y + ' ' + pack(numbers)
}

/** The points of such a text again, or an empty list when there is nothing in it that can be read. */
export function read(text) {
  const [x0, y0, more] = String(text ?? '').split(' ')
  const numbers = unpack(more ?? '')
  let [x, y] = [Number(x0), Number(y0)]
  if (!numbers.length || !Number.isFinite(x) || !Number.isFinite(y)) return []
  const list = [{ x, y, dir: -1, doing: 0 }]
  for (const one of numbers) {
    x += Math.floor(one / 1024) - spanX
    y += (Math.floor(one / 8) % 128) - spanY
    list.push({ x, y, dir: Math.floor(one / 4) % 2 ? 1 : -1, doing: one % 4 })
  }
  return list
}

/** The road from one column to another as somebody walks it who has nothing else to do. Pixels of the land. */
export function plainly(land, from, to, pace = 150) {
  const list = []
  const [a, b] = [from * size, to * size]
  const way = Math.sign(b - a)
  for (let x = a; (b - x) * way > 0; x += (way * pace) / rate) {
    const { y, hops } = wayOf(land, land.left + x)
    list.push({ x: Math.round(x), y: y - land.top, dir: way, doing: hops > 0 && hops < 1 ? 1 : 0 })
  }
  return list
}

/** Her first way over the hill, or a plain one for whoever has none. */
export function firstWalk(land) {
  const own = read(land.kept.walk)
  const whole = own.length && own[0].x > (east - 3) * size && own.at(-1).x < (west + 5) * size
  return whole ? own : plainly(land, east, west)
}

/** Watches her in the first hill. Once a step, after the fold. */
export function listen(land, w) {
  const { kept, state } = land
  if (kept.walk) return
  const h = w.hero
  const col = (h.x - land.left) / size
  if (state.folded > 0 && state.walk) {
    const text = written(state.walk.points)
    state.walk = null
    // Not worth a save of its own: the next hill is saved at the same moment.
    if (text) kept.walk = text
    return
  }
  if (kept.hill !== 1 || h.old || h.y > land.top + under * size) return
  if (!state.walk) {
    if (col < east - 0.1 && col > east - 2 && h.vx < 0)
      state.walk = { points: [], next: w.time, still: 0 }
    return
  }
  // Whoever turns back has not come over the hill yet.
  if (col > east + 1) return void (state.walk = null)
  // What she does under the hill nobody has seen.
  if (indoors(h) || w.time < state.walk.next) return
  note(land, h)
  state.walk.next = w.time + 1 / rate
}

function note(land, h) {
  const { walk } = land.state
  const point = {
    x: Math.round(h.x - land.left),
    y: Math.round(h.y - land.top),
    dir: h.dir > 0 ? 1 : -1,
    doing: stateOf(h),
  }
  const last = walk.points.at(-1)
  walk.still = last && last.x === point.x && last.y === point.y ? walk.still + 1 : 0
  if (walk.still > pauses) return
  const far = last && (Math.abs(point.x - last.x) >= spanX || Math.abs(point.y - last.y) >= spanY)
  if (far || walk.points.length > patience) land.state.walk = null
  else walk.points.push(point)
}
