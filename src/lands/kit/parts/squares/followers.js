import { size } from '../../tiles.js'
import { sense } from '../../sense.js'
import { groundAt } from './moves.js'

const R = Math.round

// Every world has one line of them. They walk where she walked, so wherever she
// can go they can go too.
const lines = new WeakMap()
const lineOf = (w) => {
  if (!lines.has(w)) lines.set(w, { path: [], list: [], ticks: -1 })
  return lines.get(w)
}

function record(w) {
  const line = lineOf(w)
  if (line.ticks === w.ticks) return line
  line.ticks = w.ticks
  line.list = line.list.filter((it) => it.mode === 'follow' && !it.gone && it.asleep < 2)
  const { path } = line
  const h = w.hero
  const last = path.at(-1)
  const gone = last ? Math.hypot(h.x - last.x, h.y - last.y) : 0
  // Taken somewhere else at once: the line starts again where she is.
  if (gone > 160) path.length = 0
  const now = { steady: steady(h), on: h.ground?.land ? h.ground : null, turned: !!h.turned }
  if (last && gone < 2 && path.length) {
    Object.assign(last, now)
    return line
  }
  path.push({ x: h.x, y: h.y, s: (path.at(-1)?.s ?? 0) + gone, ...now })
  if (path.length > 700) path.splice(0, 200)
  return line
}
// Ground that stays where it is. On a lift they would be left hanging. A thing that can leave says itself with
// `firm` for how long it does not.
const steady = (h) => !!h.ground && !h.ride && !h.swimming
const holds = (at) => !!at?.steady && (!at.on || !!at.on.firm)

function pointAt(path, s) {
  let a = 0
  let b = path.length - 1
  while (a < b) {
    const m = (a + b) >> 1
    if (path[m].s < s) a = m + 1
    else b = m
  }
  return a
}

function restOf(path, s) {
  const i = pointAt(path, s)
  for (let n = 0; n < path.length; n++) {
    if (holds(path[i + n])) return path[i + n]
    if (holds(path[i - n])) return path[i - n]
  }
  return null
}

// She has turned round to it. It waits to be lifted instead of slipping past her.
const faced = (it, h) =>
  it.still &&
  !it.perched &&
  (it.x - h.x) * h.dir > -10 &&
  Math.abs(it.x - h.x) < 70 &&
  Math.abs(it.y - h.y) < 20

const apart = 19
export function follow(it, w, dt) {
  const { path, list } = record(w)
  const h = w.hero
  if (!path.length) return
  // One that was with her when the game was closed falls in again.
  if (!list.includes(it)) list.push(it)
  const place = list.indexOf(it)
  const end = path.at(-1).s
  const rest = restOf(path, end - apart * (place + 1))
  // Nowhere to wait: they ride on her head until there is ground again.
  const aboard = !rest || end - rest.s > 150 + apart * place
  it.s = Math.max(path[0].s, Math.min(end, it.s ?? end))
  const goal = faced(it, h) ? it.s : aboard ? end : rest.s
  const gap = goal - it.s
  const speed = Math.min(420, Math.max(60, Math.abs(gap) * 7))
  const step = Math.sign(gap) * Math.min(Math.abs(gap), speed * dt)
  it.s += step
  it.travel += Math.abs(step)
  const waiting = Math.abs(goal - it.s) < 0.5
  const at = path[pointAt(path, it.s)]
  if (Math.abs(step) > 0.05) it.way = at.x < it.x ? -1 : at.x > it.x ? 1 : it.way
  it.perched = aboard && waiting
  const before = list.slice(0, place)
  let lift = 0
  if (it.perched) lift = (h.low ? 19 : 33) + size * before.filter((one) => one.perched).length
  else if (waiting)
    lift = size * before.filter((one) => !one.perched && one.still && Math.abs(one.x - at.x) < 13).length
  it.still = waiting
  it.lift += (lift - it.lift) * Math.min(1, dt * 14)
  if (waiting && Math.abs(it.lift - lift) < 0.6) it.lift = lift
  const x = R(at.x)
  // A slope holds it by its upper corner.
  if (waiting && !aboard && !at.turned && (it.x !== x || it.floorY === undefined))
    it.floorY = groundAt(w, it, x, at.y, 6, 8) ?? at.y
  if (!waiting || at.turned) it.floorY = undefined
  it.x = at.x
  // Where she went over ceilings it hangs from them as she did, and falls upwards if it is let go there.
  it.turned = at.turned
  const s = sense(at)
  it.y = (it.floorY ?? at.y) - s * it.lift + (s > 0 ? 0 : size)
}

/** She was moved to a place that looks the same, and the way she came by with her. */
export function shifted(it, w, dx) {
  const line = lineOf(w)
  if (line.shifted === w.ticks) return
  line.shifted = w.ticks
  for (const at of line.path) at.x += dx
}

export function join(it, w) {
  const line = record(w)
  it.mode = 'follow'
  it.trusts = true
  it.move = null
  // It goes to where she is and takes its place from there.
  it.s = line.path.at(-1).s
  it.lift = 0
  it.still = it.perched = false
  line.list.push(it)
}
