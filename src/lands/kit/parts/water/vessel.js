import { sense, shiftX, shiftY } from '../../body.js'
import { shove } from '../../boxes.js'
import { holds } from '../../world/water.js'
import { ball } from '../../paint/ball.js'
import { flood, stains } from '../../paint/flood.js'
import { toned, waters } from '../../paint/water.js'
import { size, leftOf, topOf } from '../../tiles.js'
import { renamed } from '../../renamed.js'
import { freeze, frozen, paintIce } from './ice.js'
import { middleOf, righted, shelve, sideOf } from './sides.js'

const R = Math.round
const ease = (u) => u * u * (3 - 2 * u)
// Like still water it lies a little below the edge it is level with.
const lip = 3
const shallowest = 5
// It swells before it runs and settles after it, which takes so much longer than the bare way.
const swell = 0.8

const heightAt = (it, row) => topOf(it.land.row0 + row) + lip + it.sunk

// Its rectangles in pixels, and one pool for each, which stays the same object as long as the land does.
function measure(it) {
  const { col0, row0 } = it.land
  if (it.ball) {
    const { x, y, r } = it.ball
    const ball = { x: leftOf(col0) + (x + 0.5) * size, y: topOf(row0) + (y + 0.5) * size, r }
    it.all = [{ ball, thing: it }]
    return move(it, ball.x, ball.y)
  }
  it.rooms = it.parts.map(([c0, r0, c1, r1]) => ({
    left: leftOf(col0 + c0),
    top: topOf(row0 + r0),
    right: leftOf(col0 + c1 + 1),
    bottom: topOf(row0 + r1 + 1),
  }))
  it.all = it.rooms.map((room) => ({ ...room, thing: it }))
  const bounds = (name, pick) => pick(...it.rooms.map((room) => room[name]))
  it.frame = {
    left: bounds('left', Math.min),
    top: bounds('top', Math.min),
    right: bounds('right', Math.max),
    bottom: bounds('bottom', Math.max),
  }
  place(it, it.frame)
}

// Where it is looked for: the frame around all of it.
function place(it, { left, top, right, bottom }) {
  it.x = (left + right) / 2
  it.y = bottom
  it.w = right - left
  it.h = bottom - top
}

// A ball is where its middle is.
function move(it, x, y) {
  const [pool] = it.all
  const { ball } = pool
  Object.assign(ball, { x, y })
  pool.left = Math.floor(x - ball.r)
  pool.right = Math.ceil(x + ball.r)
  pool.top = Math.floor(y - ball.r)
  pool.bottom = Math.ceil(y + ball.r)
  it.frame = pool
  place(it, pool)
}

// Built into something that moves, it goes where that goes.
function follow(it, w) {
  const dx = it.x - (it.frame.left + it.frame.right) / 2
  const dy = it.y - it.frame.bottom
  if (!it.rooms || !(dx || dy)) return
  for (const one of [it.frame, ...it.rooms]) {
    one.left += dx
    one.right += dx
    one.top += dy
    one.bottom += dy
  }
  for (const name of ['sunk', 'level', 'goal', 'from']) it[name] += dy
  if (it.line !== null) it.line += dy
  fill(it, w)
}

// Whatever swims in the ball goes where it goes.
function swing(it, w) {
  const { ball } = it.all[0]
  const [x, y] = it.path(it, w)
  const [dx, dy] = [x - ball.x, y - ball.y]
  if (!dx && !dy) return
  const h = w.hero
  const mine = w.awake.filter((one) => one !== w.carried && loose(one) && one.wet && middleIn(it, one))
  const hers = h.swimming && !h.ride && !h.hold && within(it, h.x, h.y - 17 * sense(h))
  move(it, x, y)
  if (hers) {
    shiftX(w, h, dx)
    shiftY(w, h, dy)
  }
  for (const one of mine) shove(w, one, dx, dy)
}

/** Cuts the pools to where the water stands now. */
function fill(it, w) {
  if (it.ball) return void (it.pools[0] = it.all[0])
  const ends = it.ends?.(w, it.land) ?? {}
  const under = it.two ? it.frame.bottom - lip : undefined
  it.pools.length = 0
  for (const [n, room] of it.rooms.entries()) {
    const pool = it.all[n]
    pool.level = R(it.level)
    pool.under = under
    pool.left = Math.max(room.left, R(ends.left ?? room.left))
    pool.right = Math.min(room.right, R(ends.right ?? room.right))
    pool.top = Math.max(room.top, pool.level)
    pool.bottom = Math.min(room.bottom, under ?? room.bottom, R(ends.bottom ?? room.bottom))
    if (pool.bottom - pool.top >= shallowest && pool.right > pool.left) it.pools.push(pool)
  }
}

const wantedOf = (it, w) => {
  const row = typeof it.stands === 'function' ? it.stands(w, it.land) : it.stands
  return row === undefined ? it.frame.top + lip : heightAt(it, row)
}

// Its surface on the way to where it should be, slowly at both ends.
function settle(it, w, dt) {
  const goal = wantedOf(it, w)
  const far = Math.abs(goal - it.goal)
  it.goal = goal
  // What carries it along leaves a rest of rounding, which is no new level.
  if (far > 0.01) {
    it.from = it.level
    it.part = 0
    it.takes = it.speed ? Math.abs(goal - it.level) / it.speed + swell : it.period
    if (it.takes) w.noise('level', it.x, it.level, { duration: it.takes, range: 700 })
  }
  if (it.part >= 1) return 0
  const before = it.level
  it.part = it.takes ? Math.min(1, it.part + dt / it.takes) : 1
  it.level = it.part < 1 ? it.from + (goal - it.from) * ease(it.part) : goal
  return it.level - before
}

const loose = (it) => it.weight !== undefined && 'vy' in it && !it.gone

// The surface takes along who floats at it. Deeper down there is less and less to feel of it.
function lift(it, w, dy, dt) {
  const h = w.hero
  if (h.swimming && !h.ride && !h.hold && !h.turned && within(it, h.x, h.y - 1)) {
    const deep = h.y - it.level
    const share = Math.max(0, Math.min(1, 1 - (deep - 26) / 48))
    if (share) shiftY(w, h, dy * share)
  }
  for (const one of w.awake)
    if (one !== w.carried && loose(one) && one.wet && one.kind.floats && within(it, one.x, one.y - 1))
      one.vy += (dy / dt) * Math.min(1, dt * 7)
}

// A current moves whoever swims in it, on top of what they do themselves.
const flowOf = (it, w) => (typeof it.flow === 'function' ? it.flow(w, it.land) : it.flow)
function carryOff(it, w, dt) {
  const [x, y] = flowOf(it, w)
  it.run[0] += x * dt
  it.run[1] += y * dt
  for (const one of w.awake)
    if (one !== w.carried && loose(one) && one.wet && middleIn(it, one)) shove(w, one, x * dt, y * dt)
}
function sweep(it, w, h, dt) {
  const boat = h.hold?.kind === 'boat'
  if (!(boat || h.swimming) || !within(it, h.x, h.y - (boat ? -4 : sense(h)))) return
  const [x, y] = flowOf(it, w)
  if (x) shiftX(w, h, x * dt)
  if (y && !boat) shiftY(w, h, y * dt)
}

const within = (it, x, y) => it.pools.some((pool) => holds(pool, R(x), R(y)))
const middleIn = (it, one) => within(it, one.x, one.y - one.h / 2)

/** What every such water does. */
export const vesselKind = {
  always: true,
  paintsWater: true,
  layer: 5,
  start(it, w) {
    it.pools = []
    // How far below its place in the land something has carried it.
    it.sunk = 0
    measure(it)
    it.line = it.middle === undefined ? null : topOf(it.land.row0 + it.middle)
    if (!it.ball) it.level = it.from = it.goal = wantedOf(it, w)
    it.part = 1
    it.plunge = null
    it.fell = 0
    it.run = [0, 0]
    fill(it, w)
    if (it.ice) frozen(it, w)
  },
  pool(it, w) {
    follow(it, w)
    return it.pools
  },
  box: (it) => (it.cold ? it.floes : null),
  step(it, w, dt) {
    follow(it, w)
    if (it.path) swing(it, w)
    if (it.flow) carryOff(it, w, dt)
    const dy = it.ball ? 0 : settle(it, w, dt)
    if (dy) lift(it, w, dy, dt)
    if (dy || it.ends) fill(it, w)
    if (it.ice) freeze(it, w, dt)
    if (it.two) for (const one of w.awake) if (one !== w.carried && loose(one)) shelve(it, w, one)
  },
  push(it, w, h, input, dt) {
    if (it.flow) sweep(it, w, h, dt)
    if (h.hold) return
    if (it.two) sideOf(it, w, h, input)
    else righted(it, w, h)
  },
  paint(it, b, w) {
    for (const row of it.marks) stains(b, w, it.frame, heightAt(it, row))
  },
  over(it, b, w, t) {
    it.look ??= waters(toned(it.land, it.tone))
    if (it.ball) return ball(b.ctx, it.look, it.all[0].ball, t, (it.faces ??= []), it.two)
    const { wave, run } = it
    for (const pool of it.pools) {
      const line = it.two ? middleOf(it, pool, pool.left) : null
      flood(b, w, it.look, pool, t, { line, wave, run: w.reduced ? 0 : run[0] })
    }
    if (it.cold) paintIce(it, b, w)
  },
}

/**
 * One water in one or more rooms. Loads float in it, she swims in it, and both go up and down with it. Rows and
 * columns are squares of the whole land, and `(w, land) => …` is asked every step.
 *
 * - `parts` rectangles `[first column, first row, last column, last row]` with one surface; the water finds the
 *   rock inside them by itself
 * - `level` the row its surface is level with, or `(w, land) => row`; full if left out. A larger row is lower,
 *   and what lies above it is dry
 * - `period` seconds from one level to the next, however far; 0 follows at once. Or `speed` pixels a second
 * - `marks` rows at which the wall keeps a wet edge
 * - `tone` 'moss', 'rust', 'moon', 'tea' or `{ skin, glint, shallow, deep }`; the land's own water if left out
 * - `wave` how high its skin moves: 0 is a sheet of glass, 1 the usual
 * - `flow` a current, `[x, y]` in pixels a second, or `(w, land) => [x, y]`
 * - `ends` `(w, land) => ({ left, right, bottom })` in world pixels: where it stands by itself in the open
 * - `ice` the signals at which it freezes over, in `freezes` seconds; `grip` how the ice holds, 0 to 1
 * - `two` it has two sides, and down is towards `middle`: a row, halfway if left out
 * - `ball` `{ x, y, r }` instead of `parts`: round water, its middle in squares and its radius in pixels.
 *   `path(it, w)` moves that middle, `[x, y]` in world pixels
 *
 * `it.level` is its surface in world pixels, and `it.part` below 1 while that moves.
 *
 * @param {any} options
 */
export const vessel = (options) => ({ x: 0, y: 0, ...water(options) })

/** The same for something that stands in a square. */
export function water({
  level,
  two = false,
  period = 2.4,
  freezes = 1.5,
  grip = 0.08,
  marks = [],
  ...more
}) {
  renamed('vessel', more, { pace: 'period' })
  return { kind: vesselKind, stands: level, two, period, freezes, grip, marks, ...more }
}
