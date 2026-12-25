import { boxFits } from '../../boxes.js'
import { floorsAt } from '../../floors.js'

const side = 16
const R = Math.round

const fits = (w, it, x, y) => boxFits(w, it, x - 7, y - side, x + 7, y)
const onBoards = (w, x, y) => {
  for (let u = -7; u < 7; u += 3) if (w.plane.boards(x + u, y)) return true
  return w.boxes.some((b) => b.ledge && b.top === y && b.left < x + 7 && b.right > x - 7)
}

// So far it goes up without a thought, and so far down.
const step = 20
const drop = 52

// Where it would come to rest near a height: up a step, down a small drop, or nowhere.
export function groundAt(w, it, x, y, up = step, down = drop) {
  // Boughs, backs and strokes of ink hold it as they hold whatever else lies on them.
  const held = new Set()
  for (const floor of floorsAt(w, R(x))) if (floor.thing !== it) held.add(floor.y)
  for (let v = R(y) - up; v <= y + down; v++)
    if (fits(w, it, x, v) && (held.has(v) || !fits(w, it, x, v + 1) || onBoards(w, x, v))) return v
  return null
}

export function sound(w, it, name = 'roll', loud = 1) {
  w.noise(name, it.x, it.y - 8, { note: it.note, volume: loud })
}

/**
 * Over one corner onto its next side, or up and over when there is a step. `eager` it also jumps up again
 * whatever it could have dropped down from: otherwise one that has fled over an edge never came back.
 */
export function roll(it, w, way, time, eager = false) {
  const x = it.x + way * side
  const y = groundAt(w, it, x, it.y) ?? (eager ? groundAt(w, it, x, it.y, drop, 0) : null)
  if (y === null) return false
  const steep = Math.abs(y - it.y) > 7
  const leaps = it.y - y > step
  it.move = {
    x: it.x,
    y: it.y,
    toX: x,
    toY: y,
    u: 0,
    time: leaps ? 0.5 : steep ? 0.34 : time,
    way,
    high: leaps ? 26 : steep ? 13 : 0,
  }
  return true
}

export function hop(it, toX, toY, time, high, way = Math.sign(toX - it.x) || 1) {
  it.move = { x: it.x, y: it.y, toX, toY, u: 0, time, way, high }
}

export function travel(it, w, dt) {
  const { move } = it
  move.u = Math.min(1, move.u + dt / move.time)
  const { u } = move
  it.x = move.x + (move.toX - move.x) * u
  it.y = move.y + (move.toY - move.y) * u - move.high * 4 * u * (1 - u)
  if (u < 1) return false
  it.x = R(move.toX)
  it.y = R(move.toY)
  if (move.toX !== move.x) it.turn = (it.turn + move.way + 4) % 4
  it.move = null
  sound(w, it, move.high ? 'hop' : 'roll', move.high ? 0.8 : 0.5)
  if (move.high && !w.reduced) w.puff({ x: it.x, y: it.y - 1, vy: -10, spread: 14, count: 2, life: 0.4 })
  return true
}
