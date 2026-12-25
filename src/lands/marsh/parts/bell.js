import { ink } from '../../../art/brush.js'
import { boxFits, shove } from '../../kit/boxes.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { edgeOf, middleOf } from './spot.js'

// The bell of the marsh. It went down mouth first and stands on the bed of the lake, three squares wide. Nobody
// can lift it, but it holds air: over a hole that breathes it fills, and once it is half full it wants up.
// Whoever stands firmly on the ground can push it there, and swimming she can push it as long as it floats.
const R = Math.round
const [wide, tall] = [46, 44]
const most = 4
const floats = 2
/** So long one bubble of air lasts under its rim, in seconds. */
const leaks = 6
const [rises, sinks] = [40, 62]
const [heavy, light] = [36, 84]
const mouthful = 14

/** Where things are on the bed, by column. */
const bed = { hole: 165, last: 169.5, slope: 157, dip: 150 }
/** What the land remembers of it. */
const [inPit, inDip, hung] = [0, 1, 2]

const verdigris = ['#1d3d4a', '#275562', '#3d7680', '#66a6a2']
const brass = ['#694459', '#9f514b', '#c57351', '#ffcc87', '#fff3bb']

function cast(b, w, h) {
  const m = w / 2
  for (let v = 0; v < h - 4; v++) {
    const u = v / (h - 5)
    // Shoulders, a waist, and a lip that turns out.
    const half = R(8 + 9 * Math.min(1, u * 3.2) ** 0.6 + 5 * u ** 5)
    b.d(ink, m - half - 1, v + 3, 2 * half + 2, 1)
    b.d(brass[1], m - half, v + 3, 2 * half, 1)
    b.d(brass[2], m - half + 2, v + 3, R(half * 0.9), 1)
    b.d(brass[3], m - half + 4, v + 3, 3, 1)
    // It has gone green where the water lay on it longest.
    if ((v * 7) % 5 < 3) b.d(verdigris[1], m + R(half * 0.35), v + 3, half - R(half * 0.35), 1)
    b.d(verdigris[0], m + half - 2, v + 3, 2, 1)
  }
  for (const v of [13, 15, 34]) {
    const half = v > 30 ? 20 : 16
    b.d(ink, m - half, v, 2 * half, 1)
    b.d(brass[3], m - half, v - 1, half, 1)
  }
  b.d(ink, 0, h - 5, w, 5)
  b.d(brass[1], 1, h - 4, w - 2, 3)
  b.d(brass[3], 2, h - 4, w >> 1, 1)
  b.d(verdigris[2], m + 8, h - 3, 12, 1)
  // The crown it hangs by.
  b.d(ink, m - 6, 0, 12, 5)
  b.d(brass[2], m - 5, 1, 10, 3)
  b.d(ink, m - 2, 1, 4, 2)
}
const picture = still(wide, tall, cast)

const wet = (it, w) => w.levelAt(it.x, it.y - 6)
const afloat = (it) => it.air >= floats

const fits = (it, w, y) => boxFits(w, it, it.x - it.w / 2, y - it.h, it.x + it.w / 2, y)

// Set down on the bed it stands on the highest of the slopes under it.
function setFree(it, w) {
  for (let n = 0; n < 24 && !fits(it, w, it.y); n++) it.y--
  it.loose = true
}

/** One move, with whoever stands on it, and never into somebody. */
function go(it, w, dx, dy) {
  const { x, y } = it
  const hit = shove(w, it, dx, dy)
  if (it.x === x && it.y === y) return hit
  const to = [it.x, it.y]
  it.x = x
  it.y = y
  return w.glide(it, ...to) ? hit : { hitX: true, hitY: true }
}

// Where the ground takes it by itself when nobody pushes: out of every corner back to where air can reach it.
function drifts(it) {
  const col = (it.x - middleOf(it.land, 0)) / 16
  if (col < bed.slope) return Math.sign(R((bed.dip - col) * 16)) * 30
  if (col < bed.hole - 0.1) return 34
  return 0
}

function sink(it, w, dt) {
  const level = wet(it, w)
  if (level === null) {
    it.air = 0
    it.vy = Math.min(320, it.vy + 700 * dt)
    return
  }
  it.lost += dt
  if (it.air && it.lost > leaks) {
    it.lost = 0
    it.air--
    if (it.air === floats - 1) w.noise('bubble', it.x, it.y)
    w.puff({
      x: it.x + 18,
      y: it.y,
      vy: -70,
      spread: 12,
      count: 5,
      gravity: -60,
      colors: ['#a9cfc4', '#3a6a70'],
    })
  }
  let goal = afloat(it) ? -rises : sinks
  // At the surface it lies in the water like a buoy, with its shoulders out.
  const top = level + tall - mouthful
  if (afloat(it)) goal = Math.max(goal, Math.min(20, (top - it.y) * 5))
  it.vy += Math.max(-160 * dt, Math.min(160 * dt, goal - it.vy))
}

const kind = {
  always: true,
  layer: 1,
  start(it, w) {
    const { land } = it
    const phase = land.kept.bell ?? inPit
    Object.assign(it, {
      air: 0,
      lost: 0,
      vx: 0,
      vy: 0,
      pushed: 0,
      swung: -9,
      under: null,
      caught: null,
      loose: false,
    })
    it.x = middleOf(land, phase === inPit ? bed.last : bed.dip)
    it.y = edgeOf(land, phase === hung ? it.hangs : phase === inDip ? 47 : 57)
    it.hung = phase === hung
    it.tongue = w.kept(it)
  },
  box: (it) =>
    it.hung || it.caught ? null : { left: it.x - 22, right: it.x + 22, top: it.y - 38, bottom: it.y },
  /** A bubble has come up under it. */
  air(it, w) {
    if (it.hung || it.caught) return false
    it.lost = 0
    if (it.air >= most) return true
    it.air++
    w.play(it, it.air, { name: 'glug', sound: 'glass-note', up: tall, range: 200 })
    if (it.air === floats) it.vx = 0
    return true
  },
  push(it, w, h, input) {
    it.pushed = 0
    const way = Number(!!input.right) - Number(!!input.left)
    if (!way || it.hung || it.caught || h.ride || h.hold) return
    const gap = (it.x - h.x) * way - 22 - 8
    if (gap < -4 || gap > 3 || h.y < it.y - 36 || h.y - 34 > it.y - 2) return
    // On the bed it wants somebody who stands, and under water only a stone makes her stand.
    const stands = h.ground && (!h.swimming || w.carried?.weight >= 2)
    if (!afloat(it) && !stands) return
    if (way > 0 && !afloat(it) && it.x > middleOf(it.land, bed.last) - 1) return
    it.pushed = way * (afloat(it) ? light : heavy)
    h.vx = Math.max(-Math.abs(it.pushed) - 14, Math.min(Math.abs(it.pushed) + 14, h.vx))
  },
  step(it, w, dt) {
    if (it.hung) {
      it.x = middleOf(it.land, bed.dip)
      return
    }
    if (it.caught) return
    if (!it.loose) setFree(it, w)
    sink(it, w, dt)
    // Through the water the rim can be heard long before it has a clapper.
    if (
      wet(it, w) !== null &&
      w.quiet > 0.5 &&
      Math.hypot(it.x - w.hero.x, it.y - w.hero.y) < 580 &&
      !(w.time < it.again)
    ) {
      w.noise('behind:bell', it.x, it.y - tall, { range: 920, volume: 0.6 })
      it.again = w.time + 32
    }
    const goal = it.pushed || (afloat(it) ? drawn(it) : it.still ? drifts(it) : 0)
    it.vx += Math.max(-220 * dt, Math.min(220 * dt, goal - it.vx))
    const { x } = it
    const { hitY } = go(it, w, it.vx * dt, it.vy * dt)
    if (hitY && it.vy > 0) {
      if (it.vy > 50) settle(it, w)
      it.vy = 0
    }
    it.still = !afloat(it) && !fits(it, w, it.y + 1)
    if (it.still && it.x !== x && w.ticks % 40 === 0) w.noise('scrape', it.x, it.y)
    const col = (it.x - middleOf(it.land, 0)) / 16
    if (!it.land.kept.bell && it.still && Math.abs(col - bed.dip) < 0.6) it.land.kept.bell = inDip
  },
  bumped(it, w) {
    w.noise('muffled', it.x, it.y)
  },
  paint(it, b, w, t) {
    const since = w.time - it.swung
    const lean =
      it.hung && since < 5 && !w.reduced ? Math.sin(since * 4.6) * Math.exp(-since * 0.7) * 9 : 0
    const sway = it.still || it.hung || w.reduced ? 0 : Math.sin(t * 1.4) * 1.4
    const [x, y] = [R(it.x + lean + sway), R(it.y)]
    if (it.tongue) {
      const back = R(x - lean * 1.7)
      b.d(ink, back - 4, y - 4, 9, 9)
      b.d(brass[2], back - 3, y - 3, 7, 7)
      b.d(brass[4], back - 2, y - 2, 2, 2)
    }
    picture(b.ctx, x, y)
    if (it.hung) return
    // Four small windows up its side: so many of them shine, so much air it holds.
    for (let n = 0; n < most; n++) {
      const v = y - 12 - n * 6
      b.d(ink, x - 3, v - 1, 6, 5)
      b.d(n < it.air ? '#a9cfc4' : '#0e1530', x - 2, v, 4, 3)
      if (n < it.air) b.d('#fff3bb', x - 2, v, 1, 1)
    }
    if (it.air) b.d('#a9cfc4', x - 15, y - 1, 30, 1)
  },
}

// Whoever has let it up over the shelf need not aim: the stream of bubbles there draws it in.
function drawn(it) {
  const far = middleOf(it.land, bed.dip) - it.x
  return Math.abs(far) < 60 ? Math.max(-30, Math.min(30, far * 3)) : 0
}

function settle(it, w) {
  w.call('thud', it.x, it.y, it, 180, { sound: 'muffled' })
  w.puff({
    x: it.x,
    y: it.y,
    vy: -20,
    spread: 40,
    wide: 40,
    count: 10,
    gravity: -6,
    life: 1.2,
    colors: ['#3d4f50', '#2a3743'],
  })
}

/** The hook has it now, or has brought it up for good. */
export function hang(it, w, y) {
  if (!it.caught) {
    it.caught = true
    it.vx = it.vy = 0
  }
  it.x = middleOf(it.land, bed.dip)
  if (y !== null) return void (it.y = y)
  it.caught = null
  it.hung = true
  it.air = 0
  it.y = edgeOf(it.land, it.hangs)
  it.land.kept.bell = hung
  w.save()
}

/** The clapper is in it: from now on it is a bell. */
export function giveTongue(it, w) {
  it.tongue = true
  done(w, it)
}

/** `hangs` is the row its rim comes to when it hangs under the beam. `sets` once it has its clapper. */
export const bell = (options) => ({
  kind,
  id: 'bell',
  free: true,
  w: wide,
  h: tall,
  hangs: 24,
  sets: 'bell',
  ...options,
})
