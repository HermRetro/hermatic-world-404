import { clamp } from '@hermretro/hermatic-engine/core/math'
import { at } from '../../kit/place.js'
import { east, keepNear, sight, under, west } from '../fold.js'
import { answered, touched } from '../puzzles/answer.js'
import { isRight, righted } from '../puzzles/as-it-was.js'
import { drawBench, drawFallen, seat, wide } from './bench-art.js'
import { bring, tread } from './bench-guests.js'
import { toLevel, wayOf } from './bench-way.js'
import { placeIn } from './thrice.js'

// The bench. It stands on the crest, and anybody may sit on it. In the fourth hill it is a large dog: it comes
// after her as long as she does not look, stands still the moment she does, and wants only one thing.
const size = 16
/** The square under its middle. */
const home = 140
/** In the last hill it lies on its back in the dip, or in the other one if she would see it fall. */
const [fallen, elsewhere] = [173, 107]
const R = Math.round
const paces = { follows: 60, hurries: 170, comes: 96, trots: 150, shies: 250 }
/** So far behind her it stops, so far it still feels her, and so near she must not come to it. */
const [behind, reach, close] = [3 * size + wide / 2, 44 * size, 2 * size + wide / 2]
/** Farther than this the fog hides how fast it can be when it is afraid of losing her. */
const unseen = 18 * size
const hop = 2 * size
// With reduced motion it is seen only every two squares.
const [stride, fading] = [2 * size, 0.35]

const xAt = (land, col) => land.left + col * size + size / 2
export const homeOf = (land, hill = land.kept.hill) => xAt(land, placeIn(hill, home))
/** Whether it walks about: in the fourth hill until she has sat on it, in the eighth until it is home. */
export const restless = (land) => {
  const { hill, answered } = land.kept
  return hill === 8 ? !isRight(land, 'bench') : hill === 4 && !answered
}

function put(it, x) {
  const { y, hops } = wayOf(it.land, x)
  it.gait += Math.abs(x - it.x)
  Object.assign(it, { x, y, hops })
}

const lying = (land, hill) => hill === 8 && !(land.kept.hill === 8 && isRight(land, 'bench'))
const placeOf = (land, hill) => (lying(land, hill) ? xAt(land, fallen) : homeOf(land, hill))

/** Back on its place, as it stands in every new hill, or on its back in the last one. */
function goHome(it, hill = it.land.kept.hill, x = placeOf(it.land, hill)) {
  put(it, x)
  const mode = lying(it.land, hill) ? 'lies' : 'stands'
  Object.assign(it, {
    mode,
    gait: 0,
    still: 9,
    raised: false,
    away: null,
    owed: 0,
    faded: 9,
    roused: false,
    shuffles: false,
    shied: -9,
  })
  it.dressed = hill
}

const rider = (it, w) => w.hero.ride?.bench === it
const facing = (it, h) => (it.x - h.x) * h.dir > 0
const upThere = (land, h) => h.y < land.top + under * size

/** One more bit of its way, a step at a time where nothing may move smoothly. */
function walk(it, w, dx) {
  if (!w.reduced) return put(it, it.x + dx)
  it.owed += dx
  if (Math.abs(it.owed) < stride) return
  put(it, it.x + it.owed)
  it.owed = 0
  it.faded = 0
}

const creak = (it, w, range = 200) => w.call('creak', it.x, it.y - 10, it, range)

// ---- the fourth hill

/** It jumps aside. Whoever keeps coming, or has driven it to the end of the ring, it jumps over. */
function shy(it, w, h) {
  const way = Math.sign(it.x - h.x) || -h.dir
  let x = it.x + way * hop * 1.5
  const col = (x - it.land.left) / size
  const driven = w.time - it.shied < 1.6
  it.shied = driven ? -9 : w.time
  if (driven || col < west - 14 || col > east + 14) x = h.x - way * (behind + 8)
  it.away = { from: it.x, x, u: 0, over: Math.abs(x - it.x) > 60 ? 40 : 12 }
  if (h.ground === it) {
    h.ground = null
    h.vy = -150
  }
  creak(it, w, 160)
}

function flee(it, w, dt) {
  const { away } = it
  away.u = Math.min(1, away.u + (dt * paces.shies) / Math.max(40, Math.abs(away.x - away.from)))
  put(it, away.from + (away.x - away.from) * away.u)
  it.y -= R(away.over * Math.sin(Math.PI * away.u))
  it.hops = away.u < 1 ? 0.5 : 0
  if (away.u < 1) return
  it.away = null
  w.call('thud', it.x, it.y, it, 120)
}

/** She has her back to it. How far it may go: up to her, and never out of the ring. */
function follow(it, w, h, dt) {
  const { land } = it
  const gap = Math.abs(it.x - h.x)
  // She sits, or has Down held: that is what it has been waiting for.
  const asked = h.ground && (h.sit > 0 || h.downFor > 0.2) && Math.abs(h.y - it.y) < 6 * size
  const goal = asked ? 2 : behind
  // Whoever sits on a bough over it is waited for.
  if (asked && gap < 9) return it.y - h.y < 2 * size ? mount(it, w, h) : halt(it)
  if (gap <= goal || gap > reach || !upThere(land, h)) return halt(it)
  const way = Math.sign(h.x - it.x)
  const next =
    it.x + way * Math.min(gap - goal, paces[gap > unseen ? 'hurries' : asked ? 'comes' : 'follows'] * dt)
  if (!land.state.inside && next > xAt(land, east) - size - wide / 2) return halt(it)
  if (it.mode === 'stands' && it.still > 0.4) creak(it, w, 260)
  it.mode = asked ? 'comes' : 'follows'
  it.roused = true
  it.way = way
  it.still = 0
  it.raised = false
  const before = it.x
  walk(it, w, next - it.x)
  if (it.x !== before) tread(it, w, 34, 0.45)
}

/** It has found the dents its own feet have made. */
function settle(it, w) {
  const { land } = it
  put(it, homeOf(land))
  halt(it)
  it.raised = false
  w.call('thud', it.x, it.y, it, 200)
  w.puff({ x: it.x, y: it.y, wide: 22, vy: -14, count: 9, gravity: 120, colors: ['#7b91a0', '#4d6078'] })
  righted(land, w, 'bench', it)
}

function halt(it) {
  if (it.mode === 'stands') return
  // Caught in the middle of a step it holds its leg up and hopes that this looks natural.
  it.raised = it.still === 0 && !it.hops
  it.mode = 'stands'
}

/** Who has come round three times and stands about is pushed, once. */
function nudge(it, w, h, dt) {
  const waits = h.ground && !h.vx && Math.abs(Math.abs(it.x - h.x) - behind) < 6 && !facing(it, h)
  it.waits = waits ? it.waits + dt : 0
  if (it.nudged || it.waits < 2 || (it.land.state.rounds ?? 0) < 3) return
  it.nudged = true
  const way = Math.sign(h.x - it.x)
  put(it, h.x - way * (wide / 2 + 5))
  h.vx = way * 90
  creak(it, w, 160)
}

function roam(it, w, dt) {
  const h = w.hero
  if (it.away) return flee(it, w, dt)
  if (it.land.kept.hill === 8 && Math.abs(it.x - homeOf(it.land)) <= size) return settle(it, w)
  const col = (it.x - it.land.left) / size
  // In the middle of a bank nothing with four legs stands still, and on a slope it finishes its step.
  if (it.hops > 0 && it.hops < 1 && it.mode === 'stands') return walk(it, w, it.way * 90 * dt)
  const way = it.mode === 'stands' && it.roused ? toLevel(it.land, it.x) : 0
  it.shuffles = !!way
  if (way) {
    it.way = way
    it.raised = false
    return walk(it, w, way * 90 * dt)
  }
  if (col > 79 && facing(it, h) && upThere(it.land, h) && !h.ride) {
    const near = Math.abs(it.x - h.x) < close && Math.abs(h.y - it.y) < 50
    // As long as it has not set out after her it is a bench, and lets her go by.
    if (near && (h.vx || h.ground === it) && (it.roused || h.ground === it)) return shy(it, w, h)
    return halt(it)
  }
  if (h.ground === it) return shy(it, w, h)
  if (h.ride) return halt(it)
  follow(it, w, h, dt)
  nudge(it, w, h, dt)
}

// ---- to sit on it

/** Where on it she sits, with room for the cup. */
function placeFor(it, w, h) {
  const taken = w.awake.filter((one) => one.under === it).map((one) => one.x - it.x)
  if (it.shared) taken.push(it.shared)
  const free = [-13, 0, 13].filter((u) => taken.every((one) => Math.abs(one - u) > 11))
  const wanted = h.x - it.x
  return (free.length ? free : [0]).sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0]
}

const seatY = (it) => it.y - seat + 4

/** She sits until she wants to go on. While `own.step` answers true, only a jump gets her off. */
export function sitOn(it, w, h, own = {}) {
  const off = own.off ?? placeFor(it, w, h)
  // Whoever has sat down with Down held does not get up by still holding it.
  let pressed = true
  Object.assign(h, { vx: 0, vy: 0, low: false, ground: null })
  h.ride = {
    land: it.land.id,
    stance: 'sit',
    bench: it,
    off,
    safe: false,
    step(_, input, dt) {
      h.x = R(it.x + off)
      h.y = seatY(it)
      h.vx = h.vy = 0
      h.lastFloor = h.y
      h.sit = (h.sit ?? 0) + dt
      const down = input.down && !pressed
      pressed = input.down
      if (own.step?.(h, input, dt) && !input.jump) return
      if (input.left || input.right || down || input.jump) getUp(it, h, input)
    },
  }
}

export function getUp(it, h, input = {}) {
  h.ride = null
  h.sit = 0
  h.y = it.y - seat
  h.vy = input.jump ? -150 : 0
  // Past its seat, which only holds what comes down on it.
  if (!input.jump) h.dropping = 0.12
}

/** It has scooped her up from behind, and trots home with her over both banks. */
function mount(it, w, h) {
  it.mode = 'trots'
  it.raised = false
  creak(it, w, 260)
  w.noise('spring', it.x, it.y, { volume: 0.5 })
  let speed = 0
  sitOn(it, w, h, {
    off: 0,
    step(_, input, dt) {
      const goal = homeOf(it.land)
      const gap = goal - it.x
      if (input.jump || it.mode !== 'trots') {
        it.mode = 'stands'
        return false
      }
      speed = Math.min(paces.trots, speed + 260 * dt)
      it.way = Math.sign(gap) || it.way
      h.dir = it.way
      h.vx = it.way * speed
      const { x, y } = it
      put(it, Math.abs(gap) <= speed * dt ? goal : it.x + it.way * speed * dt)
      bring(it, w, x, y)
      tread(it, w, 26, 0.7)
      if (it.x !== goal) return true
      it.mode = 'stands'
      h.vx = 0
      h.dir = -1
      w.call('thud', it.x, it.y, it, 160)
      if (it.land.kept.hill === 8) settle(it, w)
      else answered(it.land, w, it)
      return true
    },
  })
}

// ---- on its back

/** Four legs in the air, until somebody helps. */
function getOnItsFeet(it, w) {
  it.mode = 'stands'
  it.still = 0
  it.righting = w.time
  creak(it, w, 260)
  w.noise('spring', it.x, it.y, { volume: 0.6 })
  w.puff({
    x: it.x,
    y: it.y - 4,
    wide: 20,
    vy: -26,
    count: 8,
    gravity: 160,
    colors: ['#7b91a0', '#4d6078'],
  })
}

/** Whoever walks towards the last hill sees it lie there already, before the fold, on either way. */
function goAhead(it, w, far) {
  const { land } = it
  if (land.kept.hill !== 7 || !land.kept.answered) return false
  if (it.dressed === 8) {
    keepNear(it, w)
    return true
  }
  const col = w.hero.x < homeOf(land) ? fallen - east + west : elsewhere + east - west
  const x = xAt(land, col)
  if (!far(it.x) || !far(x)) return false
  goHome(it, 8, x)
  return true
}

/** It stands or lies as this hill wants it, where she does not see that happen. */
function dress(it, far) {
  const { land } = it
  const { hill } = land.kept
  const places = lying(land, hill) ? [fallen, elsewhere].map((col) => xAt(land, col)) : [homeOf(land)]
  const x = places.find(far)
  if (x === undefined) return
  goHome(it, hill, x)
  it.nudged = false
}

/** Since the fourth hill it only stands. But when she goes by, one of its legs would like to come along. */
function minds(it, w) {
  const { hill } = it.land.kept
  const h = w.hero
  const gap = Math.abs(h.x - it.x)
  if ((hill && hill < 5) || it.mode !== 'stands' || gap > 7 * size || gap < 1.5 * size) return false
  return h.ground && Math.abs(h.vx) > 20 && !facing(it, h)
}

const kind = {
  always: true,
  ringed: true,
  // Once it has set out after her it comes over the foldline too, however far behind it is.
  follows: (it) => it.mode === 'follows' || it.mode === 'comes',
  layer: -1,
  reach: 6,
  start(it) {
    it.gait = it.waits = it.beat = it.hops = 0
    it.way = -1
    it.righting = -9
    it.guests = null
    it.x = homeOf(it.land)
    goHome(it)
  },
  shifted(it, w, dx) {
    for (const { one } of it.guests ?? []) if (Math.abs(one.x - it.x) > sight) one.x += dx
  },
  step(it, w, dt) {
    const { land } = it
    it.still += dt
    it.faded += dt
    if (rider(it, w)) return
    const far = (x) => Math.abs(x - w.hero.x) > sight
    if (goAhead(it, w, far)) return
    keepNear(it, w)
    const { hill } = land.kept
    if (it.dressed !== hill && far(it.x)) dress(it, far)
    if (!restless(land) || it.mode === 'lies' || (hill === 8 && it.dressed !== 8)) return
    const { x, y } = it
    roam(it, w, dt)
    bring(it, w, x, y)
  },
  // Loads lie on it and she can stand on it, but it is in nobody's way.
  box: (it) => {
    if (it.mode === 'lies') return null
    const [x, y] = [R(it.x), R(it.y)]
    return { left: x - wide / 2, right: x + wide / 2, top: y - seat, bottom: y - seat + 4, ledge: true }
  },
  prompt(it, w) {
    if (it.mode === 'lies') return 'Set up'
    return it.mode === 'stands' && !it.taken && !restless(it.land) && !w.hero.ride ? 'Sit' : null
  },
  wants: (it, _, load) => (it.mode === 'stands' && load.kind.onBench ? 'Put down' : null),
  use(it, w, h) {
    if (it.mode === 'lies') {
      getOnItsFeet(it, w)
      return 'operate'
    }
    if (w.carried) return w.carried.kind.onBench(w.carried, w, it)
    // Something of somebody's lies over it: she sits down in that.
    if (it.sits) return it.sits(it, w)
    sitOn(it, w, h)
    w.noise('wood', it.x, it.y - 12)
    touched(it.land, w, it)
    return 'operate'
  },
  paint(it, b, w) {
    // In the middle of being turned over it is seen lying a moment longer.
    if (it.mode === 'lies' || w.time - it.righting < 0.12) return drawFallen(b, R(it.x), R(it.y), w)
    const { fright = -9 } = it.land.state
    const since = w.time - fright
    const shaken = since < 0.12 && !w.reduced ? 1 : 0
    const moving = (it.shuffles || ['follows', 'comes', 'trots'].includes(it.mode)) && !w.reduced
    const bob = it.mode === 'trots' && !w.reduced ? R(Math.abs(Math.sin(it.gait * 0.12)) * 2) : 0
    if (w.reduced && it.faded < fading) b.ctx.globalAlpha = clamp(it.faded / fading, 0.2, 1)
    drawBench(b, R(it.x), R(it.y) - shaken, {
      gait: moving ? it.gait : null,
      raised: it.raised || minds(it, w),
      hop: it.hops > 0 && it.hops < 1 ? it.hops : 0,
      mirrored: it.dressed === 5,
      way: it.way,
      bob,
    })
    b.ctx.globalAlpha = 1
  },
}

export const bench = at(home, 19, { kind, id: 'bench', era: 'now', w: wide, h: seat })
