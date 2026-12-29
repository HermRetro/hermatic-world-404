import { fits, footingAt } from '../../kit/body.js'
import { drain, outline, outlined, pour } from '../../kit/parts/instruments/index.js'
import { takeOut, owns } from '../../kit/parts/instruments/hand.js'
import { entrust, holderOf, release } from '../../kit/parts/loads/load.js'
import { count, heap, split } from '../../kit/parts/loads/pile.js'
import { isPot, potsOf } from './pot.js'
import { belong, note } from './shelf.js'
import { collar, inspect } from './proof.js'

// The language of this land. A pot poured on the ring of a closed drawing makes it real for as long as the pot
// stays there, upside down. A gap lets the ink run out, a missing line lets it run on. The bottle does the same
// for good. What is real, and through which ring, is all the land has to remember.
const most = 3
const bottle = 'item:ink'
// So fast a pot has to come flying for the ring to take it for a throw.
const thrown = 60

// What holds a pot on a ring, its neck down.
const cup = {
  fast: true,
  seat: ({ ring }, pot) => [Math.round(ring.x), Math.round(ring.y) - 5 + Math.min(4, pot.h / 2)],
}

const has = (it) => it.cup.has
// While somebody talks to her E is for the next words, and must not take away what stands beside them. Only their own
// ring still answers.
const listens = (it, w) => !!w.line?.it?.telling && !it.along.includes(w.line.it.name)
const rings = (land) => land.things.filter((it) => it.kind === kind)
const named = (land, name) => rings(land).find((it) => it.name === name)

function write(it) {
  const { land } = it
  // A pour chooses all its joins on contact. A save during the
  // animation should restore the result, including the far end.
  const real = rings(land).filter((one) => one.real || (one.turn === 'in' && !one.leak))
  land.kept.fills = real.map((one) => one.name + '<' + (one.source ?? one).name)
}

function fill(it, w, pot) {
  entrust(w, pot, it.cup)
  pot.pose = 1
  note(it.land, pot, '@' + it.name)
  if (!pour(it, w).leak) write(it)
}

/** Takes the pot off a ring, or the bottle's ink out of it. The pot is loose then, and is answered. */
export function lift(it, w) {
  const pot = has(it)
  if (pot) {
    release(w, pot)
    pot.pose = 0
  }
  for (const one of potsOf(it.land))
    if (one === pot || it.land.kept.pots[one.number - 1] === '@' + it.name)
      note(it.land, one, it.land.kept.shelf)
  drain(it, w)
  it.land.kept.good = it.land.kept.good.filter((name) => name !== it.name)
  write(it)
  return pot
}

/**
 * Everything lets go: all ink comes back but the bottle's, which is for good, and every pot she has found stands
 * on the shelf `home`.
 */
export function recallAll(land, w, home = land.kept.shelf) {
  for (const it of rings(land))
    if (has(it) || (it.turn === 'in' && !land.kept.good.includes(it.name))) lift(it, w)
  land.kept.shelf = home
  for (const pot of potsOf(land)) {
    if (!land.kept.pots[pot.number - 1] || pot === w.carried || pot.gone) continue
    belong(land, pot, home)
    note(land, pot, home)
    w.begin(pot)
  }
}

// Holes are cut into the ground and wait until nobody is in the way; everything else ink makes is boards.
function cut(it, w) {
  if (!it.opens || it.cut === it.real) return
  const { at, hole, whole } = it.opens
  if (w.plane.put(it.land, { at, map: it.real ? hole : whole, if: 'wait' })) it.cut = it.real
}

// Things that are only there while this is: a rope, a ride.
function show(it, w) {
  for (const name of it.along) {
    const other = it.land.things.find((one) => one.name === name)
    if (!other || !other.gone === it.real) continue
    other.gone = !it.real
    // A ride has posts and a line that are things of their own.
    for (const part of other.parts ?? []) part.gone = !it.real
    if (it.real) w.begin(other)
  }
}

function catches(it, w) {
  const x = it.x
  const y = it.y - 5
  return potsOf(it.land).find(
    (pot) =>
      pot !== w.carried &&
      !pot.gone &&
      !holderOf(pot) &&
      Math.hypot(pot.vx, pot.vy) > thrown &&
      Math.abs(pot.x - x) < 14 &&
      Math.abs(pot.y - 5 - y) < 14,
  )
}

// As it was saved, without a sound: the pot is on its ring, and what it filled is there.
function recall(it, w) {
  const { pots, fills } = it.land.kept
  const own = fills.find((one) => one.startsWith(it.name + '<'))
  it.real = !!own
  it.source = own ? named(it.land, own.split('<')[1]) : null
  if (it.real && it.sets) w.set(it.land, it.sets, true)
  const n = pots.indexOf('@' + it.name)
  if (n < 0) return
  const pot = potsOf(it.land).find((one) => one.number === n + 1)
  if (!own) return note(it.land, pot, it.land.kept.shelf)
  if (holderOf(pot)) return
  entrust(w, pot, it.cup)
  pot.pose = 1
  pot.slipX = pot.slipY = 0
}

// The lines of a drawing that can be seen only at times. What has ink is always there.
const shyly = (picture) => ({
  ...picture,
  paint(it, b, w, t) {
    const { outline: of } = it
    if (of.real || of.turn || of.seen(of, w)) picture.paint(it, b, w, t)
  },
})

// Drawn on something that covers what lies behind it: the lines lie over that as well.
const upon = (picture) => ({
  ...picture,
  paint: (it, b, w, t) => it.outline.real && picture.paint(it, b, w, t),
  near: (it, b, w, t) => !it.outline.real && picture.paint(it, b, w, t),
})

// A small drawing disappears behind her if she pours right on top of it.
// She steps back only on level ground and gives way as soon as she moves herself.
function stepBack(it, w) {
  const h = w.hero
  if (it.turn !== 'in' || !h.ground || h.vx || h.low || h.hold || h.ride) return false
  const gap = h.x - it.home.x
  if (Math.abs(gap) >= Math.abs(it.beside)) return false
  const way = Math.sign(it.beside)
  const x = Math.round(h.x) + way
  const y = Math.round(h.y)
  if (!fits(w, h, x, y) || !footingAt(w, h, x, y)) return false
  h.x = x
  h.dir = -way
  return true
}

// The bottle can replace a local pot without taking down a stair,
// dropping a rider or closing a hole while somebody is inside.
function keepInk(it, w) {
  if (!has(it)) return kind.use(it, w, w.hero)
  const pot = has(it)
  release(w, pot)
  pot.pose = 0
  it.held = false
  note(it.land, pot, it.land.kept.shelf)
  it.land.kept.good = [...new Set([...it.land.kept.good, it.name])]
  w.noise('ink-pour', it.x, it.y)
  return w.gear.tools.carry.lift(pot)
}

function canReach(it, w, tool) {
  if (!it.mouth || it.turn || !w.meets(it) || (it.quiet && w.on(it.land, it.quiet))) return false
  if (it.seen && !it.seen(it, w) && !it.real) return false
  if (tool === 'lens') return !it.real
  if (w.carried || listens(it, w)) return false
  if (tool === 'ink') return owns(w, it, bottle) && ((!it.real && !has(it)) || (it.real && !!has(it)))
  return !!has(it)
}

const kind = {
  ...outlined,
  acceptsTool: canReach,
  toolPoint(it, w, tool) {
    return it.reel?.(it, w, tool) ?? { x: it.x, y: it.y - 5 }
  },
  touchedBy: { ink: keepInk, bobbin: true, lens: inspect },
  reach: 40,
  // Where a ride stands on its own ring she gets on, and from a step beside it the ink is taken back.
  // What goes about with her comes after everything that has a place of its own.
  first: (it, w) => {
    if (it.last) return -40
    return !it.real || !it.along.length ? 0 : Math.abs(w.hero.x - it.x) < 14 ? -60 : 60
  },
  start(it, w) {
    outlined.start(it, w)
    it.cup = { kind: cup, land: it.land, ring: it, has: null }
    it.blank = true
    it.backing = false
    // What was filled is there from the first moment, before anybody can fall through it.
    const { fills } = it.land.kept
    it.real = fills.some((one) => one.startsWith(it.name + '<'))
    it.cut = it.real
    if (it.seen) it.sheet.kind = shyly(it.sheet.kind)
    if (it.upon) it.sheet.kind = upon(it.sheet.kind)
  },
  paint(it, b, w) {
    if (it.seen && !it.seen(it, w) && !it.real) return
    if (it.last && !it.real && !it.turn && !w.meets(it)) return
    outlined.paint(it, b, w)
    collar(it, b, w)
  },
  prompt(it, w) {
    if (!it.mouth || it.turn === 'in' || !w.meets(it)) return null
    if (it.quiet && w.on(it.land, it.quiet)) return null
    if (it.real && listens(it, w)) return null
    if (has(it)) return 'Take'
    if (it.real) return it.source === it || !it.source ? 'Take back' : null
    return owns(w, it, bottle) ? 'Pour' : 'Touch'
  },
  wants(it, w, one) {
    if (!it.mouth || !isPot(one) || it.turn === 'in' || !w.meets(it)) return null
    if (has(it)) return count(one) >= most ? 'Full' : 'Take'
    return it.real ? null : 'Pour'
  },
  use(it, w, h) {
    const { carried } = w
    if (carried && !has(it)) {
      const one = split(carried)
      if (one === carried) {
        w.carried = null
        h.carry = false
      }
      fill(it, w, one)
      it.backing = !!it.beside
      return 'operate'
    }
    if (carried) {
      if (count(carried) >= most) return 'locked'
      const pot = lift(it, w)
      return heap(w, h, pot) ? 'lift' : 'operate'
    }
    if (has(it)) return w.gear.tools.carry.lift(lift(it, w))
    if (it.real) {
      lift(it, w)
      return 'operate'
    }
    if (!owns(w, it, bottle)) return outlined.use(it, w)
    takeOut(it, w, 'ink', 0.9)
    const flow = pour(it, w)
    if (!flow.leak) {
      if (!it.land.kept.good.includes(it.name)) it.land.kept.good = [...it.land.kept.good, it.name]
      write(it)
    }
    it.backing = !!it.beside
    return 'operate'
  },
  step(it, w) {
    if (it.blank) {
      it.blank = false
      recall(it, w)
    }
    // The tape running back has taken the pot off again.
    if (it.held && !has(it)) lift(it, w)
    it.held = !!has(it)
    const was = it.real
    outlined.step(it, w)
    if (it.backing) it.backing = stepBack(it, w)
    if (it.real !== was) write(it)
    const flying = it.mouth && !has(it) && !it.real && !it.turn && w.meets(it) && catches(it, w)
    if (flying) fill(it, w, flying)
    cut(it, w)
    show(it, w)
  },
}

/**
 * An outline of this land: options as for `outline` of the kit, and
 * - `opens` `{ at: [col, row], hole, whole }` squares that are cut out of the ground while it is real
 * - `along` names of things that are only there while it is real
 * - `seen(it, w)` whether its lines can be seen now. Its ring answers all the same
 * - `upon` it is drawn on the cover of a hidden corner and has to lie over that
 * - `beside` where to stand while pouring, in pixels from the middle of a small drawing
 * - `quiet` a signal: while it is on, the ring offers nothing, since somebody else answers there
 * - `last` it answers only where nothing else does
 * - `not` the outline that cannot be real at the same time, unless the same ink has filled both
 */
export const inked = ({ along = [], opens = null, not = null, ...more }) => ({
  ...outline({
    ink: (w) => owns(w, more, bottle) || isPot(w.carried),
    keep: false,
    dries: 0,
    onReal: (it, w) => {
      const other = not && named(it.land, not)
      if (!other?.real || (other.source ?? other) === (it.source ?? it)) return
      const pot = lift(other.source ?? other, w)
      if (pot) pot.vx = -40
    },
    ...more,
  }),
  along,
  opens,
  free: true,
  kind,
})
