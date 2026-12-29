import { peach, cream } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { speck } from '../../paint/raster.js'
import { accompany } from './company.js'
import { earthy } from './faces.js'
import { join } from './followers.js'
import { roll, hop, sound } from './moves.js'

// How a loose square feels about her, one mood at a time.
const R = Math.round
const near = 92
const coax = 240

const distance = (it, h) => Math.hypot(h.x - it.x, h.y - 10 - (it.y - 8))
const called = (it, w) => it.called > w.time
const willing = (it, w) => it.trusts || it.trust === undefined || w.meets(it, it.trust)

// Something keeps it where it is until its signal comes: it can no more run away than come.
const kept = (it, w) => !!it.place && !willing(it, w)

// Is the floor under it made of what it is made of itself?
function matches(it, w) {
  const land = w.plane.landAt(it.x, it.y + 8)
  if (!land) return earthy.has(it.from)
  const under = w.plane.stuffAt(it.x, it.y + 8)
  return land.look.materials[under]?.soft ? earthy.has(it.from) : it.from === 'brick'
}

function pause(it, from, more) {
  it.count++
  it.wait = from + more * speck(R(it.homeX), it.count, 81)
}

export function enter(it, mode, wait = 0) {
  it.mode = mode
  it.wait = wait
  it.since = 0
  it.past = 0
}

// Something wide and tall enough to stand behind.
function coverFrom(it, w) {
  let best = null
  for (const one of w.awake) {
    if (one === it || !one.kind.paint || one.kind.square || one.gone) continue
    if (one.w < 20 || one.h < 18 || one.w > 120 || Math.abs(one.y - it.y) > 24) continue
    if ((one.layer ?? one.kind.layer ?? 0) > 1) continue
    const far = Math.abs(one.x - it.x)
    // One of them behind it is enough.
    if (w.awake.some((other) => other !== it && other.kind.square && other.cover === one)) continue
    // Not past her.
    if (far > 140 || (one.x - it.x) * (w.hero.x - it.x) > 0) continue
    // A hideout beyond the distance she can coax it back would take it away for good.
    if (distance(one, w.hero) > coax - size) continue
    if (!best || far < Math.abs(best.x - it.x)) best = one
  }
  return best
}

// One that only ever runs one way, and faster than she can. Coming towards her it sees her too late.
function bolt(it, w) {
  const h = w.hero
  const { way, speed } = it.runs
  const ahead = (h.x - it.x) * way
  if (ahead > 0 && ahead < 40 && Math.abs(h.y - it.y) < 30) {
    it.runs = null
    return startle(it, w)
  }
  if (distance(it, h) > near + 46 && it.since > 1.2) return enter(it, 'wait', 1)
  if (!roll(it, w, way, size / speed)) enter(it, 'wait', 1)
}

export const moods = {
  /** Potters about near where it was found, and always bumps towards home. */
  wait(it, w) {
    const h = w.hero
    const far = distance(it, h)
    if ((it.tame || it.known) && far < near && willing(it, w)) return meet(it, w)
    if (it.runs && far < near) return enter(it, 'flee')
    if (called(it, w) && far < 400 && willing(it, w)) return enter(it, 'come', 0.2)
    const shy = !it.trusts && !kept(it, w) && w.quiet < 0.5
    if (shy && far < near && Math.abs(h.y - it.y) < 70) return enter(it, 'flee')
    if (w.quiet > 0.85 && far < coax && !it.runs && willing(it, w)) return enter(it, 'come', 0.3)
    if (it.wait > 0) return
    pause(it, 1.1, 2.6)
    if (w.reduced) return
    const chance = speck(R(it.homeX), it.count, 82)
    const out = it.x - it.homeX
    const way = Math.abs(out) > it.roam ? -Math.sign(out) : chance < 0.5 ? -1 : 1
    if (it.roam && speck(R(it.homeX), it.count, 83) < 0.75)
      roll(it, w, way, 0.42, Math.abs(out) > it.roam)
    else hop(it, it.x, it.y, 0.3, 5)
  },

  /** Away from her, behind something, or into the ground if it is made of that. */
  flee(it, w) {
    const h = w.hero
    if (it.runs) return bolt(it, w)
    it.cover = coverFrom(it, w)
    if (it.cover) {
      const gap = it.cover.x - it.x
      if (Math.abs(gap) <= size / 2) return enter(it, 'hide', 2)
      if (roll(it, w, Math.sign(gap), 0.13)) return
      it.cover = null
    }
    if (distance(it, h) > near + 46 || it.since > 2.4) return enter(it, 'hide', 1.6)
    const way = it.past || Math.sign(it.x - h.x) || 1
    if (roll(it, w, way, 0.14)) return
    // With a wall behind it the gold one dares to slip past her.
    if (it.loner && !it.past) it.past = -way
    else enter(it, 'hide', 2)
  },

  hide(it, w) {
    if (!it.hidden) it.buried = matches(it, w)
    it.hidden = true
    const h = w.hero
    const far = distance(it, h)
    if (w.quiet > 0.6 || called(it, w)) {
      it.hidden = false
      return enter(it, 'wait', 0.7)
    }
    // Found out: she stands right on top of it.
    const seen = far < 20 && it.wait < 0 && it.depth === 0
    if (seen || (far > near * 1.6 && it.wait < 0)) {
      it.hidden = false
      it.cover = null
      enter(it, seen ? 'flee' : 'wait', 1)
    }
  },

  /** Flat and quite dead, hoping to be taken for a stone. */
  faint(it, w) {
    if (it.wait > 0) return
    if (it.trusts) befriend(it, w)
    else enter(it, 'flee')
  },

  /** She sits still. Nobody can resist that for long. */
  come(it, w) {
    const h = w.hero
    if (w.quiet < 0.4 && !called(it, w)) return enter(it, 'wait', 0.6)
    const gap = h.x - it.x
    if (Math.abs(gap) < 25 && Math.abs(h.y - it.y) < 20) {
      it.trusting += 1
      if (it.trusting < 3) {
        // It leans on her, thinks about it, and leans again.
        it.wait = 0.55
        hop(it, it.x, it.y, 0.26, 3, Math.sign(gap) || 1)
        return
      }
      return meet(it, w)
    }
    if (it.wait > 0) return
    it.wait = 0.05 + 0.3 * speck(R(it.homeX), R(it.x), 84)
    if (Math.abs(gap) < size / 2 || !roll(it, w, Math.sign(gap), 0.3, true)) {
      hop(it, it.x, it.y, 0.3, 7)
      it.wait = 0.9
    }
  },

  /** Where she put it, it stays: a step, a lamp, a patch of night. */
  put(it, w) {
    const h = w.hero
    const far = distance(it, h)
    // Somebody comes running. A step or two beside it are nothing to be afraid of.
    const rushed = Math.abs(h.vx) > 130 && (it.x - h.x) * h.vx > 0 && far > 34 && far < 80
    if (it.loner && !it.stays && rushed) {
      it.trusts = false
      return enter(it, 'flee')
    }
    if (it.loner && Math.abs(h.x - it.x) < 25) return
    if ((w.quiet > 0.85 || called(it, w)) && far < 160) befriend(it, w)
  },
}

function befriend(it, w) {
  // One that keeps to itself comes and sits with her, and that is all.
  if (it.loner) {
    const near = Math.abs(w.hero.x - it.x) < 25
    it.trusts = near
    it.trusting = 0
    return enter(it, near ? 'put' : 'come', 0.2)
  }
  accompany(it, w, true)
  join(it, w)
}

function meet(it, w) {
  hop(it, it.x, it.y, 0.34, 15)
  sound(w, it, 'hop')
  if (!w.reduced) w.puff({ x: it.x, y: it.y - 14, vy: -30, count: 5, colors: [peach, cream], life: 0.7 })
  befriend(it, w)
}

export function startle(it, w) {
  if (kept(it, w)) return
  it.cover = null
  it.hidden = false
  it.move = null
  it.lift = 0
  enter(it, 'faint', 2.2)
}
