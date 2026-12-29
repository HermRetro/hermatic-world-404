import { act } from '../../kit/stance.js'
import { carries } from '../../kit/parts/loads/ground.js'
import { entrust, hand, holderOf, release } from '../../kit/parts/loads/holders.js'
import { done } from '../../kit/parts/finds/done.js'
import { xOf, yOf } from '../squares.js'
import { blanket, ease, shown, stand, wrapping } from './pigeons.js'

// The Pair: two wood pigeons with a checked tablecloth. Whatever lies still on the needles for a while is lost, in
// their opinion. They take it by the corners and carry it straight up to the first perch above; where there is none
// they put a leaf on it. They do not ask who it is.
const R = Math.round
const floorOf = 70
const patience = { her: 1.6, load: 4 }
const swift = 220

const stillThere = (it, w, goal) =>
  goal === w.hero
    ? w.quiet > 0.3 && goal.ground && !goal.ride && !w.carried
    : goal !== w.carried &&
      !goal.gone &&
      !holderOf(goal) &&
      Math.abs(goal.vy) < 5 &&
      (it.goal !== goal || Math.abs(goal.x - it.fromHere) < 6)

/** On the open needles, not in a trunk and not where they keep their own things. */
function lost(one) {
  const col = (one.x - xOf(0)) / 16
  const row = (one.y - yOf(0)) / 16
  return row > floorOf - 0.3 && row < 76.5 && ((col > 18 && col < 44) || (col > 60 && col < 94))
}

/** What they have arranged themselves, and she has only pushed aside. */
const tidied = (it, w, one) =>
  it.perches.find(({ also, ...p }) => {
    if (!also?.names.includes(one.name) || !w.meets({ ...p, land: it.land })) return false
    const col = (one.x - xOf(0)) / 16
    const row = (one.y - yOf(0)) / 16
    const [c0, r0, c1, r1] = also.area
    return col >= c0 && col < c1 + 1 && row >= r0 && row < r1 + 1
  })

function look(it, w) {
  const h = w.hero
  // A whistle from the needles is enough to draw their attention.
  // The cloth only closes around a still passenger.
  const called = w.gear.tools.pocket.last?.tool === 'flag'
  if ((h?.sit > patience.her || (h?.sit>0.3 && called)) && lost(h) && stillThere(it, w, h) && it.told !== h) return h
  for (const one of w.awake) {
    if (!one.what || one.land !== it.land || it.leaves.includes(one.name)) continue
    const aside = !!tidied(it, w, one)
    const fell = lost(one) && !carries(one.under)
    const quiet = (fell || aside) && stillThere(it, w, one) && !one.stuck
    const home =
      Math.abs(one.x - one.homeX) < (aside ? 40 : 24) && (aside || Math.abs(one.y - one.homeY) < 24)
    if (!quiet || home || one.native) {
      it.since.delete(one)
      continue
    }
    const [since, x] = it.since.get(one) ?? []
    if (since === undefined || Math.abs(x - one.x) > 2) it.since.set(one, [w.time, one.x])
    else if (w.time - since > patience.load && it.told !== one) return one
  }
  return null
}

const perchFor = (it, w, one) => {
  const col = (one.x - xOf(0)) / 16
  const spot = tidied(it, w, one) ?? it.perches.find((p) => col >= p.cols[0] && col < p.cols[1] + 1 && w.meets({ ...p, land: it.land }))
  if (!spot) return null
  const on = it.land.things.find((other) => other.name === spot.on)
  if (!on) return null
  // Their own things go back exactly to where they have always lain.
  const own = one.what && on.kind.floor && Math.abs(one.homeY - on.homeY) < 40 && on.kind.floor(on, one.homeX) !== null
  const x = own ? one.homeX : R(xOf(spot.x) + 8)
  return { on, x, y: on.kind.floor ? () => R(on.kind.floor(on, x)) : () => on.y - (on.kind.box ? 2 : 0) }
} // prettier-ignore

function turnTo(it, mode) {
  it.mode = mode
  it.spent = 0
}

// They come from wherever they were, or from just outside the picture.
function set(it, w, goal) {
  it.goal = goal
  it.fromHere = goal.x
  it.fromX = R(goal.x) + (it.homeX > goal.x ? 330 : -330)
  it.fromY = R(goal.y) - 210
  turnTo(it, 'come')
}

const inCloth = { seat: (it) => [it.x, it.y] }
function lift(it, w) {
  const { goal } = it
  it.spot = perchFor(it, w, goal)
  if (!it.spot) {
    it.leaf = {
      x: R(goal.x),
      y: R(goal.y) - (goal === w.hero ? 20 : goal.h),
      on: goal,
      until: w.time + 9,
    }
    it.told = goal
    w.call('rustle', goal.x, goal.y, it, 120)
    return turnTo(it, 'leave')
  }
  it.startX = goal.x
  it.startY = goal.y
  it.v = 0
  w.noise('wings', goal.x, goal.y - 30)
  if (goal === w.hero) {
    goal.ride = {
      land: it.land.id,
      stance: 'sit',
      step: (h, input) => aboard(it, w, h, input),
      prompt: () => null,
    }
    goal.vx = goal.vy = 0
    goal.ground = null
  } else {
    it.since.delete(goal)
    it.cloth = { kind: inCloth, land: it.land, x: goal.x, y: goal.y }
    entrust(w, goal, it.cloth)
  }
  turnTo(it, 'fly')
}

// Nothing is steered: she can only make it wobble, or let herself fall.
function aboard(it, w, h, input) {
  h.lastFloor = h.y - 1
  h.sit = 1
  h.low = true
  const way = Number(!!input.right) - Number(!!input.left)
  if (way) h.dir = way
  it.tilt += (way * 5 - it.tilt) * 0.06
  if (input.jump) {
    letGo(it, w, h)
    h.aloft = false
    h.vy = 40
    turnTo(it, 'leave')
    act(h, 'startle')
  }
}
function letGo(it, w, h) {
  h.ride = null
  h.low = false
  h.sit = 0
  h.vx = h.vy = 0
}

function fly(it, w, dt) {
  const { goal, spot } = it
  const her = goal === w.hero
  if (her && goal.ride?.step === undefined) return turnTo(it, 'leave')
  if (!her && holderOf(goal) !== it.cloth) return turnTo(it, 'leave')
  const end = spot.y()
  it.v = Math.min(swift, it.v + 260 * dt)
  const left = goal.y - end
  // Up is by far the longest way; what only lies aside goes over in a low arc.
  const arc = it.startY - end < 160
  const v = Math.min(1, it.spent / 1.8)
  const y = arc
    ? it.startY + (end - it.startY) * ease(v) - 34 * Math.sin(Math.PI * v)
    : goal.y - Math.min(left, it.v * dt * Math.min(1, 0.25 + left / 70))
  const u = arc ? ease(v) : ease(Math.min(1, (it.startY - y) / 160))
  const x = it.startX + (spot.x - it.startX) * u
  if (her) {
    goal.x = x + it.tilt
    goal.y = y
  } else {
    Object.assign(it.cloth, { x, y })
    Object.assign(goal, { x, y })
  }
  if (Math.floor(it.spent * 2.2) !== Math.floor((it.spent - dt) * 2.2))
    w.noise('wings', x, y, { quiet: true })
  if (arc ? v < 1 : y - end > 1) return
  if (her) {
    letGo(it, w, goal)
    goal.x = R(spot.x)
    goal.y = end - 1
    act(goal, 'tilt')
  } else {
    release(w, goal)
    hand(w, goal, spot.x, end)
    goal.slipX = goal.slipY = 0
    // Nothing moves up there as long as she is far away, so it lies at once.
    if (spot.on.kind.floor)
      Object.assign(goal, {
        under: spot.on,
        seatX: goal.x - R(spot.on.x),
        seatY: goal.y - R(spot.on.y),
      })
    goal.placed = { state: it.land.state, x: goal.x, y: goal.y }
  }
  w.call('pigeon', x, y, it, 90)
  if (spot.on.id && her) done(w, spot.on)
  turnTo(it, 'leave')
}

const steps = {
  rest(it, w) {
    if (w.ticks % 12) return
    if (it.told && !stillThere(it, w, it.told)) it.told = null
    const goal = look(it, w)
    if (goal) set(it, w, goal)
  },
  come(it, w) {
    if (!stillThere(it, w, it.goal)) return turnTo(it, 'leave')
    if (it.spent < 1.3) return
    w.noise('pigeon', it.goal.x, it.goal.y - 30)
    turnTo(it, 'wrap')
  },
  wrap(it, w) {
    if (!stillThere(it, w, it.goal)) return turnTo(it, 'leave')
    if (it.spent >= wrapping) lift(it, w)
  },
  fly,
  leave(it) {
    if (it.spent < 1.4) return
    it.goal = null
    turnTo(it, 'rest')
  },
}

const kind = {
  always: true,
  layer: 6,
  fast: true,
  start(it) {
    Object.assign(it, {
      goal: null,
      told: null,
      spot: null,
      leaf: null,
      tilt: 0,
      v: 0,
      lastX: 0,
      lastY: 0,
    })
    it.since = new Map()
    turnTo(it, 'rest')
  },
  step(it, w, dt) {
    it.spent += dt
    if (it.leaf && (w.time > it.leaf.until || !stillThere(it, w, it.leaf.on))) it.leaf = null
    steps[it.mode](it, w, dt)
    if (it.goal) {
      it.lastX = it.goal.x
      it.lastY = it.goal.y
    }
    const out = it.mode !== 'rest'
    // They are drawn where they are, not where they live.
    it.x = out ? it.lastX : it.homeX
    it.y = out ? it.lastY : it.homeY
    if (out !== !!w.on(it.land, it.sets)) w.set(it.land, it.sets, out)
  },
  paint(it, b, w) {
    if (it.leaf) blanket(b, it.leaf)
    if (it.mode !== 'rest' && it.goal !== w.hero) shown(it, b, w)
  },
  near(it, b, w) {
    if (it.mode !== 'rest' && it.goal === w.hero) shown(it, b, w)
  },
}

// Their hat stand among everything they have found. At home they sit on it.
const hatStand = {
  paint(it, b) {
    it.pair ??= it.land.things.find((one) => one.name === it.of)
    stand(it, b, it.pair.mode === 'rest')
  },
}

/**
 * They live at their square. `perches`: `{ cols: [from, to], on: name of a perch or a bough, x: column, when }`,
 * the lowest first; with `also: { names, area: [col, row, col, row] }` these loads are put back from there too, once
 * they have lain there still. `leaves` are names of loads they do not touch. `sets` is on while they are out.
 *
 * @param {{ id: string, sets: string, perches: any[], leaves?: string[] }} options
 */
export const pair = ({ leaves = [], ...more }) => [
  { kind, w: 80, h: 90, leaves, ...more },
  { kind: hatStand, of: more.id, w: 40, h: 54 },
]
