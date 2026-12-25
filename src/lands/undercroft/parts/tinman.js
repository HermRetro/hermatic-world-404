import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { footing, room, stride } from '../../kit/steer.js'
import { brass, iron } from '../furniture/piece.js'

// A lamplighter of tin. Wound up he goes along the lane and lights every lamp on it, but he has not learned to walk
// around anything: whatever stands in his way sends him home, and going home he puts out what he has lit.

const R = Math.round
const S = Math.sin
const [out, back] = [40, 58]
const tall = 32
/** How far before a lamp he stops, how wide a hole his ladder reaches over. */
const [reach, span] = [9, 60]
/** So long he lights, waits for somebody to step aside, and rests between two rounds of his own. */
const [lights, patience, rests] = [1.2, 1.6, 22]

const lampsOf = (it) => (it.all ??= it.lamps.map((id) => it.land.things.find((one) => one.name === id)))
const solved = (it, w) => w.on(it.land, it.sets)

const kind = {
  returns: true,
  layer: 2,
  start(it) {
    it.dir = -1
    it.mood = 'home'
    it.since = 0
    it.gait = it.raised = it.bumped = it.met = 0
    it.wound = false
    it.ladder = null
    it.lights = null
    it.seen = new Set()
  },
  // Laid over a hole, his ladder carries her too.
  box: (it) =>
    it.ladder?.long === 1
      ? { left: it.ladder.left, right: it.ladder.right, top: it.y, bottom: it.y + 4, ledge: true }
      : null,
  step(it, w, dt) {
    it.since += dt
    it.wound = solved(it, w) || w.on(it.land, it.spring)
    const raise = it.mood === 'light' ? 1 : 0
    it.raised += Math.max(-dt * 3, Math.min(dt * 3, raise - it.raised))
    moods[it.mood](it, w, dt)
  },
  light: (it) => (it.wound ? { x: it.x, y: it.y - 34, radius: 34 } : null),
  paint(it, b, w) {
    if (it.ladder) rungs(b, it)
    draw(it, b, w)
  },
}

function begin(it, mood) {
  it.mood = mood
  it.since = 0
}

const moods = {
  home(it, w) {
    // Once the lane is his, he goes by himself.
    const rest = solved(it, w) ? (it.rounds ? rests : 2.5) : 0.7
    if (!it.wound || it.since < rest) return
    it.dir = -1
    it.rounds = (it.rounds ?? 0) + 1
    it.seen.clear()
    begin(it, 'walk')
    w.noise('key-tock', it.x, it.y - 16)
  },
  walk(it, w, dt) {
    const outward = it.dir < 0
    // The spring has run down on the way: there he stands until somebody winds him again.
    if (outward && !it.wound) return
    if (someone(it, w)) {
      it.met += dt
      if (it.met > patience) {
        it.met = outward ? 0 : it.met
        if (outward) turn(it, w)
      }
      if (outward || it.met < patience) return
    } else it.met = 0
    const lamp = lampsOf(it).find((one) =>
      outward
        ? one.x < it.x && !it.seen.has(one) && (solved(it, w) || !one.burns)
        : !solved(it, w) && one.burns && Math.abs(one.x - it.x) < 3,
    )
    if (outward && !lamp) return turn(it, w)
    if (!outward && lamp) {
      lamp.burns = false
      w.noise('fizzle', lamp.x, lamp.y)
      it.hold = 0.35
    }
    if ((it.hold = Math.max(0, (it.hold ?? 0) - dt))) return
    const goal = outward ? lamp.x + reach : it.homeX
    const left = goal - it.x
    const step = Math.sign(left) * Math.min(Math.abs(left), (outward ? out : back) * dt)
    walked(it, w, step)
    const met = step ? stride(w, it, step) : null
    if (met === 'edge' && lay(it, w)) return begin(it, 'lay')
    if (met) return bump(it, w)
    if (Math.abs(goal - it.x) > 0.5 && outward) return
    if (outward) {
      it.lights = lamp
      return begin(it, 'light')
    }
    if (Math.abs(goal - it.x) > 0.5) return
    it.dir = -1
    begin(it, 'home')
    runDown(it, w)
    w.noise('clank', it.x, it.y - 10, { soft: true })
  },
  light(it, w) {
    const lamp = it.lights
    if (it.since > lights * 0.55 && !it.seen.has(lamp)) {
      it.seen.add(lamp)
      lamp.burns = true
      lamp.flares = w.time
      w.noise('flare', lamp.x, lamp.y)
      if (!solved(it, w) && lampsOf(it).every((one) => one.burns))
        done(w, it, { x: lamp.x, y: lamp.y - 6 })
    }
    if (it.since > lights) begin(it, 'walk')
  },
  // Turning round, all of him rattles.
  turn(it) {
    if (it.since < 0.8) return
    it.dir = -it.dir
    begin(it, 'walk')
  },
  // On the way home there is nowhere to turn. He tries again until it is gone.
  stuck(it) {
    if (it.since > 1.4) begin(it, 'walk')
  },
  lay(it, w, dt) {
    const { ladder } = it
    ladder.long = Math.min(1, ladder.long + dt / 0.6)
    if (ladder.long === 1) {
      w.noise('wood', it.x, it.y)
      begin(it, 'cross')
    }
  },
  cross(it, w, dt) {
    const { left, right } = it.ladder
    const goal = it.dir < 0 ? left - 3 : right + 3
    if (someone(it, w) && (it.met += dt) < patience) return
    const rest = goal - it.x
    const step = Math.sign(rest) * Math.min(Math.abs(rest), (it.dir < 0 ? out : back) * dt)
    if (!room(w, it, it.x + step, it.y)) {
      // Half way over he can only turn round.
      w.noise('clank', it.x, it.y - 12)
      it.dir = -it.dir
      return
    }
    walked(it, w, step)
    it.x += step
    if (Math.abs(goal - it.x) < 0.5) begin(it, 'fold')
  },
  // Not under her feet.
  fold(it, w, dt) {
    if (w.load(it)) return
    it.ladder.long = Math.max(0, it.ladder.long - dt / 0.5)
    if (it.ladder.long) return
    it.ladder = null
    it.met = 0
    begin(it, 'walk')
  },
}

/** At home he lets the rest of the spring go, so that he can be wound for a whole round again. */
function runDown(it, w) {
  const plate = it.land.things.find((one) => one.on === it.name && one.sets === it.spring)
  if (plate.runs) plate.until = w.time
}

function walked(it, w, step) {
  const before = Math.floor(it.gait / 11)
  it.gait += Math.abs(step)
  if (Math.floor(it.gait / 11) !== before) w.noise('tap', it.x, it.y, { soft: true })
}

/** Somebody stands before him, and a lamplighter does not push. */
function someone(it, w) {
  const { hero: h } = w
  const far = (h.x - it.x) * it.dir
  return !h.old && far > 5 && far < 17 && h.y > it.y - tall && h.y < it.y + 20
}

function turn(it, w) {
  w.noise('key-tock', it.x, it.y - 14)
  begin(it, 'turn')
}

function bump(it, w) {
  it.bumped = w.time
  w.call('clank', it.x + 6 * it.dir, it.y - 14, it, 120)
  if (it.dir < 0) turn(it, w)
  else begin(it, 'stuck')
}

/** Whether the hole before him ends within the reach of his ladder. */
function lay(it, w) {
  for (let n = 4; n <= span; n++) {
    const x = R(it.x) + it.dir * n
    if (!footing(w, it, x, it.y)) continue
    const [left, right] = it.dir < 0 ? [x, R(it.x)] : [R(it.x), x]
    it.ladder = { left: left - 2, right: right + 2, long: 0, from: it.dir }
    return true
  }
  return false
}

// ---- how he looks

function rungs({ d }, it) {
  const { left, right, long, from } = it.ladder
  const wide = R((right - left) * long)
  const x = from < 0 ? right - wide : left
  const y = R(it.y)
  d(ink, x, y - 2, wide, 5)
  d(brass[2], x, y - 1, wide, 1)
  d(brass[1], x, y + 1, wide, 1)
  for (let u = 3; u < wide - 1; u += 6) d(brass[4], x + u, y - 1, 1, 3)
}

const tin = ['#3a3b5e', '#666f94', '#98a6bf', '#d8e4ea']

function draw(it, b, w) {
  const { d, line, disk } = b
  const slack = !it.wound
  const walks = it.mood === 'walk' || it.mood === 'cross'
  const phase = (it.gait / 11) * Math.PI
  const shaken = w.time - it.bumped < 0.4 && !w.reduced ? R(S(w.time * 40)) : 0
  const bob = walks && !slack && !w.reduced ? R(Math.abs(S(phase))) : 0
  const nod = slack ? 2 : 0
  b.ctx.save()
  b.ctx.translate(R(it.x) + shaken, R(it.y))
  b.ctx.scale(it.dir, 1)
  for (const side of [-1, 1]) {
    const u = walks ? R(4 * side * S(phase)) : side * 3
    d(ink, u - 3, -9, 6, 9)
    d(tin[side < 0 ? 0 : 1], u - 2, -9, 4, 8)
    d(ink, u - 3, -3, 8, 3)
    d(tin[1], u - 2, -2, 6, 1)
  }
  const y = nod - bob
  // A boiler with a belly, a seam and four rivets.
  d(ink, -8, y - 23, 16, 16)
  d(tin[1], -7, y - 22, 14, 14)
  d(tin[2], -3, y - 22, 9, 14)
  d(tin[3], 3, y - 21, 2, 11)
  d(tin[0], -7, y - 11, 14, 1)
  for (const u of [-5, 0, 5]) d(tin[3], u, y - 10)
  d(brass[2], -7, y - 23, 14, 1)
  // Head with one round eye, and a funnel for a hat.
  d(ink, -5, y - 33 + nod, 12, 11)
  d(tin[1], -4, y - 32 + nod, 10, 9)
  d(tin[2], 0, y - 32 + nod, 6, 9)
  disk(ink, 3, y - 28 + nod, 3)
  disk(slack ? '#4a4a78' : '#ffcc87', 3, y - 28 + nod, 2)
  if (!slack) d(cream, 3, y - 29 + nod, 1, 1)
  d(ink, 0, y - 24 + nod, 6, 1)
  for (const [far, v] of [[8, -34], [6, -36], [3, -38], [2, -41]]) d(ink, 1 - far, y + v + nod, 2 * far, 3) // prettier-ignore
  for (const [far, v] of [[7, -33], [5, -35], [2, -37], [1, -40]]) d(brass[far > 4 ? 2 : 3], 1 - far, y + v + nod, 2 * far, 2) // prettier-ignore
  // The pole draws out like a telescope, a small flame at its end.
  const lamp = it.lights
  const k = it.raised
  const goal = lamp ? [Math.abs(lamp.x - it.x), lamp.y - it.y + 2] : [14, -30]
  const tip = [15 + (goal[0] - 15) * k, y - 30 + (goal[1] + 30) * k + (slack ? 12 : 0)]
  line(ink, 5, y - 14, ...tip, 4)
  line(brass[2], 5, y - 14, ...tip, 2)
  if (k > 0.1) line(brass[4], (5 + tip[0]) / 2, (y - 14 + tip[1]) / 2, ...tip, 1)
  d(ink, 1, y - 18, 7, 6)
  d(tin[2], 2, y - 17, 5, 4)
  b.ctx.restore()
  if (slack) return
  const [u, v] = [R(it.x) + it.dir * R(tip[0]), R(it.y) + R(tip[1])]
  d(ink, u - 2, v - 5, 5, 6)
  d(peach, u - 1, v - 4, 3, 4)
  d(cream, u, v - 3, 1, 2)
  emit(b.ctx, u, v - 2, 26, 0xffb070, 0.8)
}

/**
 * The tin man. A `keyhole` with `on` his id sits in his back; its signal is his `spring`.
 *
 * - `lamps` the ids of the lamps he lights, the nearest first, all of them to his left
 * - `sets` on for good once all of them burn on one round. From then on he goes by himself
 */
export const tinMan = (options) => ({ kind, w: 14, h: tall, ...options })

/** Where the plate sits in his back. */
export const inHisBack = (it) => [-9 * it.dir, -9]

// ---- the lamps

const lampKind = {
  returns: true,
  layer: -1,
  start(it, w) {
    it.burns = w.meets(it)
    it.level = it.burns ? 1 : 0
    it.flares = -9
  },
  step(it, w, dt) {
    if (w.meets(it)) it.burns = true
    const goal = it.burns ? 1 : 0
    it.level += Math.max(-dt * 2.5, Math.min(dt * 2.5, goal - it.level))
  },
  light: (it) => (it.level > 0.05 ? { x: it.x, y: it.y - 6, radius: 88 * it.level } : null),
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    // An arm out of the wall, and under it a lantern of four panes.
    d(ink, x - 5, y - 18, 10, 4)
    d(iron[3], x - 4, y - 17, 8, 1)
    d(iron[1], x - 4, y - 16, 8, 1)
    d(ink, x - 1, y - 15, 3, 3)
    d(ink, x - 5, y - 13, 11, 4)
    d(iron[2], x - 4, y - 12, 9, 2)
    d(iron[4], x - 4, y - 12, 9, 1)
    d(ink, x - 5, y - 10, 11, 11)
    d('#2b2549', x - 4, y - 9, 9, 8)
    d('#4a4a78', x - 3, y - 8, 1, 5)
    d(iron[2], x - 4, y - 1, 9, 1)
    if (it.level > 0.02) {
      const fresh = Math.max(0, 1 - (w.time - it.flares) / 0.8)
      b.ctx.globalAlpha = it.level
      d('#ed965b', x - 4, y - 9, 9, 8)
      d('#ffcc87', x - 3, y - 8, 7, 7)
      d(cream, x - 1, y - 7, 3, 5)
      b.ctx.globalAlpha = 1
      emit(b.ctx, x, y - 6, (70 + 26 * fresh) * it.level, 0xffb070, 1.1 * it.level)
    }
    d(ink, x, y - 9, 1, 8)
  },
}
/** A lamp on the wall. It burns while the tin man says so, and for good with `when`. */
export const laneLamp = (options) => ({ kind: lampKind, w: 11, h: 18, free: true, ...options })
