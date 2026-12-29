import { runClock, setClock } from '../../kit/parts/pieces/index.js'
import { fits } from '../../kit/body.js'
import { isLoad } from '../../kit/world/aboard.js'
import { over, spanOf } from '../../kit/world/outlines.js'
import { end, beginning, before } from '../tower/times.js'
import { ringing } from './restnote.js'
import { there } from './timed.js'

// The one clock of the land. T is a number of seconds, kept in the save, and everything that falls is where T
// says. She is its spring: it goes forward as fast as she moves and back while she sits. If the next step
// would press something against her or against what is hers, nobody takes it.
const running = 196
// So far before a moment it still counts as before it.
const hair = 1e-4
// As she comes to a stop the hand may still creep by less than anything moves: what holds it holds it all the same.
const loose = 0.03
const settled = 0.4
const slowly = 0.6

/** Sets everything to where it is at the time that was kept, asking nobody. */
export function startFall(land, w) {
  const { state, kept } = land
  state.pieces = land.things.filter((it) => it.driven)
  state.breaks = land.things.filter((it) => it.from !== undefined || it.until !== undefined)
  state.moments = [...new Set(state.breaks.flatMap((it) => [it.from, it.until]))]
    .filter((t) => t !== undefined)
    .sort((a, b) => a - b)
  state.first ??= beginning
  // Which way T goes just now, and what holds it: `{ it, by, x, y }`.
  state.goes = 0
  state.sustain = null
  state.wheel = null
  state.stuck = null
  // Whoever turns the clock by hand writes here how fast, in seconds of T a second, and writes it every step.
  state.hand = 0
  // And whoever is where time leaves her alone writes that, every step as well.
  state.alone = false
  setClock(w, state.pieces, kept.t)
  for (const it of state.breaks) it.away = !there(it, w, kept.t)
}

/** One step of the land's time. */
export function stepFall(land, w, dt) {
  const { state, kept } = land
  const pace = paceOf(land, w)
  state.hand = 0
  state.alone = false
  state.goes = 0
  if (!pace) return
  // Once it has gone past the beginning it is free to go anywhere from there up.
  const first = kept.t < 0 ? before : state.first
  const to = Math.max(first, Math.min(end, kept.t + pace * dt))
  if (to === kept.t) return
  const from = kept.t
  advance(land, w, to)
  state.goes = Math.sign(kept.t - from)
  if (kept.t !== to) comeAside(state, w)
  else if (Math.abs(to - state.heldAt) > loose) state.stuck = null
}

// Sitting on the rim of the mountain she would hold it up under every floor it goes through. She makes herself small:
// a pixel a step towards the middle, until there is room for her.
function comeAside({ stuck }, w) {
  const h = w.hero
  const under = h.ground
  if (stuck?.by !== h || under?.name !== 'mountain') return
  const way = Math.sign(under.x - h.x)
  if (Math.abs(under.x - h.x) > under.w / 2 - 12 && fits(w, h, Math.round(h.x + way), Math.round(h.y)))
    h.x += way
}

/** How fast T goes, in seconds a second, by what she does. */
function paceOf(land, w) {
  const h = w.hero
  if (w.stopped || w.landOf(h.x, h.y - 8) !== land) return 0
  if (land.state.hand || h.sit > settled) {
    land.state.sustain = null
    land.state.wheel = null
  }
  if (land.state.hand) return land.state.hand
  if (land.state.alone) return 0
  if (h.ride) return h.ride.walks ?? 0
  if (h.sit > settled) return -windingBack(land, w, h)
  if (ringing(land, w)) return 0
  const { wheel } = land.state
  if (wheel && w.time < wheel.until) return wheel.way
  return Math.min(1, Math.hypot(h.vx, h.vy) / running)
}

function windingBack(land, w, h) {
  if (h.sit < settled + slowly) return 1
  if (w.reduced) return 2
  const carried = !!h.ground?.driven || !!h.ground?.aboard?.driven
  return !carried && comfortable(land, w, h) ? 8 : 3
}

// On a chair, beside a fire that burns, or on one of the land's own seats: `[left, right, y]` in the world.
const comfortable = (land, w, h) =>
  /chair/.test(h.ground?.what ?? '') ||
  !!h.ground?.comfy ||
  w.sky.restful(h) ||
  (land.def.seats ?? []).some(([left, right, y]) => h.x > left && h.x < right && Math.abs(h.y - y) < 4)

/** Runs T to another time and answers whether it came there. On the way things break or mend. */
export function advance(land, w, to) {
  const { state, kept } = land
  const back = to < kept.t
  while (kept.t !== to) {
    const { t } = kept
    const moment = back
      ? state.moments.findLast((m) => m <= t && m > to)
      : state.moments.find((m) => m > t && m <= to)
    const aim = moment === undefined ? to : back ? moment : moment - hair
    if (back ? aim < t : aim > t) {
      kept.t = runClock(w, moving(state.pieces, t, aim), t, aim)
      if (kept.t !== aim) return held(land, w.stuck)
    }
    if (moment === undefined) return true
    const by = turn(land, w, back ? moment - hair : moment)
    if (by) return held(land, by)
    kept.t = back ? moment - hair : moment
  }
  return true
}

const held = ({ state, kept }, stuck) => {
  state.stuck = stuck
  state.heldAt = kept.t
  return false
}
const moving = (pieces, a, b) =>
  pieces.filter(({ span }) => Math.max(a, b) > span[0] && Math.min(a, b) < span[1])

/** Lets everything come and go that comes or goes at this moment, or tells what is in the way. */
function turn(land, w, t) {
  const news = land.state.breaks.filter((it) => it.away === there(it, w, t))
  const coming = news.filter((it) => it.away)
  const boxes = w.boxes
  w.boxes = boxes.filter((b) => !news.includes(b.thing))
  for (const it of coming) {
    it.away = false
    const own = w.boxesOf(it)
    w.boxes.push(...own)
    const by = inTheWay(w, own)
    if (!by) continue
    for (const one of coming) one.away = true
    w.boxes = boxes
    return { it, ...by }
  }
  for (const it of news) if (!coming.includes(it)) it.away = true
  return null
}

function inTheWay(w, boxes) {
  const h = w.hero
  const solid = boxes.filter((b) => !b.ledge)
  if (!h.ride && solid.length) {
    const all = w.boxes
    const own = (list) => ((w.boxes = list), fits(w, h, Math.round(h.x), Math.round(h.y)))
    const [before, after] = [own(all.filter((b) => !boxes.includes(b))), own(all)]
    w.boxes = all
    if (before && !after) return { by: h, x: h.x, y: h.y }
  }
  for (const land of w.lands.values())
    for (const it of land.things)
      if (isLoad(w, it) && solid.some((b) => over(spanOf(it), b))) return { by: it, x: it.x, y: it.y }
  return null
}
