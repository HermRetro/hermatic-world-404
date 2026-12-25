import { dry, lineAt } from './line.js'
import { floorOf } from './sides.js'

// The two loose squares of the Seam before she has won them. One has lived in a hole of the sea's east wall and
// has to move out; the other lives on the line itself and is as wet as it is dry.
const R = Math.round
const { max, min } = Math

const way = { from: 119.5, to: 59.6, speed: 120, fall: 1.1 }

/** The floor of the hall at a place, over whatever is no higher than three squares. */
function floorAt(w, x) {
  let y = floorOf(38)
  while (y > floorOf(34) && w.plane.filled(R(x), y - 1, y)) y--
  return y > floorOf(34) ? y : floorOf(38)
}

/** Out of the hole, down to the gravel, out of the sea and across the hall to the desk, by the seconds since. */
function onTheWay(w, land, age) {
  const [from, to] = [lineAt(land, way.from), lineAt(land, way.to)]
  if (age < way.fall)
    return [from, floorOf(21) + (floorAt(w, from) - floorOf(21)) * (age / way.fall) ** 2]
  const x = max(to, from - (age - way.fall) * way.speed)
  const bounce = x === to || w.reduced ? 0 : R(5 * Math.abs(Math.sin((from - x) / 26)))
  return [x, floorAt(w, x) - bounce]
}

// Nobody looks after a square that is far away, so this one does until it is at the desk. If she comes back
// another day it has been there for a long time.
const moving = {
  always: true,
  start(it, w) {
    it.since = w.on(it.land, it.when) ? -99 : null
    it.over = false
  },
  step(it, w) {
    if (it.over) return
    it.since ??= w.time
    const square = it.land.things.find((one) => one.art === it.moves && one.place)
    if (!square || square.trusts || ['home', 'away'].includes(square.mode)) return void (it.over = true)
    const [x, y] = onTheWay(w, it.land, w.time - it.since)
    Object.assign(square, { x, y, spot: [x, y] })
    if (x !== lineAt(it.land, way.to)) return
    // From here on it is a loose square like any other.
    it.over = square.arrived = true
    Object.assign(square, { homeX: x, homeY: y, place: undefined })
  },
}
/** What makes `art` move out once `when` is so. The square itself has `place: held` and trusts nobody before. */
export const mover = ({ art, when }) => ({
  kind: moving,
  id: 'moves-out',
  moves: art,
  when,
  w: 1,
  h: 1,
  free: true,
})
export const held = (w, it) => it.spot ?? [it.homeX, it.homeY]

const thread = floorOf(13)
const gallery = floorOf(18)
const patience = 3

/** At home on the line, at the height of its row. If she sits beside the line long enough it lets itself down. */
export function onLine(w, it) {
  const { land } = it
  const h = w.hero
  const { line } = land.state
  const dt = min(0.1, max(0, w.time - (it.lastAt ?? w.time)))
  it.lastAt = w.time
  const beside =
    h.sit > 0.5 &&
    Math.abs(h.x - line) < 48 &&
    Math.abs(h.y - gallery) < 12 &&
    line >= lineAt(land, 90) &&
    line <= lineAt(land, 116)
  it.waited = beside ? (it.waited ?? 0) + dt : 0
  it.low = max(0, min(1, (it.low ?? 0) + (it.waited > patience - 1.2 ? 1 : -1) * (dt / 1.2)))
  // Where the roof hangs lower it lives lower too.
  let y = thread
  while (
    y < floorOf(38) &&
    w.plane.filled(R(line) - 9, y - 17, y) &&
    w.plane.filled(R(line) + 9, y - 17, y)
  )
    y += 16
  // It leans on her like all the others, but one half of it stays on the line as long as it can.
  const side = Math.abs(h.x - line) < 20 ? 0 : h.x - line - 20 * Math.sign(h.x - line)
  return [line + side * it.low, y + (gallery - y) * it.low]
}
export const patient = (w, it) => (it.waited ?? 0) > patience

/** The fifth bracket: a board as soon as its square is back. */
export const tread = { at: [60, 26], map: '---' }
export const boards = (w, land) => w.plane.put(land, { ...tread, page: [dry], if: 'lift' })
