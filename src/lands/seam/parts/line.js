import { fits } from '../../kit/body.js'
import { size } from '../../kit/tiles.js'

// The two sides of the land and what lies between them. An upright line runs from the first column to the last
// through all three storeys: dry to the west, wet to the east. In the Hem, west of it, the border lies flat:
// wet above, dry below. Both are kept in whole squares and move pixel by pixel.
//
//   land.kept.at      the column where the line rests         land.state.line   where it is, in world pixels
//   land.kept.hem     the row down to which the sea hangs    land.state.low    the same in world pixels
//   land.kept.hook    which hook the pan of the Hem is on     land.kept.pan     what stays in it, see pan.js
export const dry = 'now'
export const wet = 'wet'
export const first = 40
export const last = 196
export const fresh = { at: 96, hem: 30, hook: 0, pan: '' }

/** The pins: how far the line may go while each of them sticks, and the side its clasp is on. */
export const pins = [
  { id: 'pin1', col: 64, row: 37, clasp: wet },
  { id: 'pin2', col: 120, row: 35, clasp: wet },
  { id: 'pin3', col: 160, row: 28, clasp: dry },
]

/** The first and the last column the line can come to now. */
export function limits(w, land) {
  const free = pins.map(({ id }) => !!w.on(land, id))
  return [free[0] ? first : pins[0].col, free[1] ? (free[2] ? last : pins[2].col) : pins[1].col]
}

export const lineAt = (land, col) => land.left + col * size
export const hemAt = (land, row) => land.top + row * size
export const colAt = (land, x) => (x - land.left) / size

/** `page` of the land. The Returns above the well have only one side. */
export function sideAt(x, y, w, land) {
  const { left, top, state } = land
  if (x >= left + first * size) return x >= state.line ? wet : dry
  if (y < top + 19 * size) return dry
  // The wall between the Hem and the hall goes with the hall, or its edge would be lit by the wrong side.
  if (x >= left + 38 * size && y < top + 50 * size) return state.line <= left + first * size ? wet : dry
  return y < state.low ? wet : dry
}
export const otherSide = (name) => (name === wet ? dry : wet)

/** Puts both borders where they were kept, before anything stands on the land. */
export function lay(land) {
  land.state.line = lineAt(land, land.kept.at)
  land.state.low = hemAt(land, land.kept.hem)
  land.state.snag = null
  land.state.led = 0
  land.state.reel = null
}

// She is never squeezed: before a wall would come where she is, the line stops. Only what she would have stepped
// onto herself may lift her, for the floors of both sides do not lie at quite the same height. Loads are lifted
// out of its way.
const step = { if: 'lift', up: 18, aside: 0, or: 'refuse' }
const careful = (w) => ({ if: (body) => (body === w.hero ? 'refuse' : 'lift'), up: 96, or: 'refuse' })
const change = (w, land, line, held) =>
  w.change(land, { line }, step) || (!held && w.change(land, { line }, careful(w)))

/**
 * Moves the line to `x` in world pixels, or as far as the pins let it. True if it is there now. If somebody
 * was in the way it stays, and `land.state.snag` says when and where.
 */
export function leadTo(w, land, x, { held = false } = {}) {
  const [from, to] = limits(w, land).map((col) => lineAt(land, col))
  const goal = Math.max(from, Math.min(to, Math.round(x)))
  const { state } = land
  state.led = w.ticks
  const before = state.line
  if (goal === before) return goal === Math.round(x)
  if (!change(w, land, goal, held)) {
    state.snag = { at: w.time, x: before, y: w.hero.y - 18 }
    return false
  }
  state.way = Math.sign(goal - before)
  return goal === Math.round(x)
}

// Let go of, it comes to rest on the nearest whole column, or on the other one if somebody is in the way.
const settling = 48
function settle(w, land, dt) {
  const { state, kept } = land
  if (w.ticks - state.led <= 2) return
  const col = colAt(land, state.line)
  if (Number.isInteger(col)) {
    if (kept.at === col) return
    kept.at = col
    w.save()
    return
  }
  state.rest ??= Math.round(col)
  state.part = (state.part ?? 0) + settling * dt
  const px = Math.floor(state.part)
  if (!px) return
  state.part -= px
  const goal = lineAt(land, state.rest)
  const { led } = state
  const step = Math.max(-px, Math.min(px, goal - state.line))
  if (!leadTo(w, land, state.line + step))
    state.rest = state.rest > col ? Math.floor(col) : Math.ceil(col)
  state.led = led
  if (state.line === goal) state.rest = undefined
}

/**
 * Hangs the sea in the Hem down to a row, 24 px a second as designed or faster. Ask in every step until it says
 * true; what weighs on the pan decides which row that is.
 */
export function hangTo(w, land, row, dt, speed = 24) {
  const { state, kept } = land
  const goal = hemAt(land, row)
  if (state.low === goal) {
    kept.hem = row
    return true
  }
  const next = state.low + Math.max(-speed * dt, Math.min(speed * dt, goal - state.low))
  w.change(land, { low: next }, { if: 'lift', up: 32 })
  return false
}

// A cast of thread takes in one turn. A wound key keeps turning until the
// line reaches this reel, or a pin or a foot stops it. Hands always win.
export function takeIn(it, w, h, tool) {
  const { land } = it
  const { state } = land
  const col = colAt(land, state.line)
  const end = Math.round(colAt(land, it.x))
  const reach = tool === 'key' ? last - first : 6
  const goal = Math.round(col + Math.max(-reach, Math.min(reach, end - col)))
  return windTo(it, w, lineAt(land, goal))
}

export function windTo(it, w, to) {
  const { state } = it.land
  state.rest = undefined
  state.reel = { it, to, owed: 0 }
  w.noise('ratchet', it.x, it.y - 24)
  return 'operate'
}

function drawIn(land, w, dt) {
  const { state } = land
  const run = state.reel
  const { it, to } = run
  const hold = w.hero.hold?.kind
  if (hold === 'spool' || hold === 'pull' || w.awake.some((one) => one.kind.tows && one.tied)) {
    state.reel = null
    return
  }
  const before = state.line
  run.owed += 120 * dt
  const px = Math.floor(run.owed)
  if (!px) return
  run.owed -= px
  const goal = before + Math.max(-px, Math.min(px, to - before))
  const clear = leadTo(w, land, goal)
  it.turn += (state.line - before) / 90
  if (!clear || state.line === to) {
    state.reel = null
    w.noise(clear ? 'clank' : 'line-twang', it.x, it.y - 24)
  } else if (Math.floor(before / size) !== Math.floor(state.line / size))
    w.noise('ratchet', it.x, it.y - 24)
}

export function keep(land, w, dt) {
  if (land.state.reel) drawIn(land, w, dt)
  settle(w, land, dt)
}

/** Whether she could stand with her middle at the line. */
export const roomAt = (w, h, x, y) => fits(w, h, Math.round(x), Math.round(y), 34)
