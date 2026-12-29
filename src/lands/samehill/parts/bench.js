import { clamp } from '@hermretro/hermatic-engine/core/math'
import { at } from '../../kit/place.js'
import { east, keepNear, sight, west } from '../fold.js'
import { answered, touched } from '../puzzles/answer.js'
import { isRight } from '../puzzles/as-it-was.js'
import { drawBench, drawFallen, seat, wide } from './bench-art.js'
import { atCup, bring, tread } from './bench-guests.js'
import { creak, facing, home, homeOf, paces, put, roam, settle, xAt } from './bench-motion.js'
import { thing } from './find.js'

export { homeOf }

// The bench. It stands on the crest, and anybody may sit on it. In the fourth hill it is a large dog: it comes
// after her as long as she does not look, stands still the moment she does, and wants only one thing.
const size = 16
/** In the last hill it lies on its back in the dip, or in the other one if she would see it fall. */
const [fallen, elsewhere] = [174, 107]
const R = Math.round
const fading = 0.35

/** Whether it walks about: in the fourth hill until she has sat on it, in the eighth until it is home. */
export const restless = (land) => {
  const { hill, answered } = land.kept
  return hill === 8 ? !isRight(land, 'bench') : hill === 4 && !answered
}

const lying = (land, hill) => hill === 8 && !(land.kept.hill === 8 && isRight(land, 'bench'))
const placeOf = (land, hill) => (lying(land, hill) ? xAt(land, fallen) : homeOf(land, hill))

/** Back on its place, as it stands in every new hill, or on its back in the last one. */
function goHome(it, hill = it.land.kept.hill, x = placeOf(it.land, hill)) {
  put(it, x)
  const mode = lying(it.land, hill) ? 'lies' : 'stands'
  it.waiting = null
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
  touchedBy: { bobbin: true },
  acceptsTool: (it) => it.mode === 'lies',
  // Once it has set out after her it comes over the foldline too, however far behind it is.
  follows: (it) => it.mode === 'follows' || it.mode === 'comes',
  layer: -1,
  reach: 6,
  start(it) {
    it.gait = it.waits = it.beat = it.hops = 0
    it.waiting = null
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
    roam(it, w, dt, mount)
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
    // The cup and the empty place have separate reaches even though
    // the cup is on the seat itself. A carried cup can use either end.
    if (Math.abs(w.hero.x - it.x) > 24) return null
    const cup = thing(it.land, 'cup')
    if (cup?.under === it && !cup.hidden && atCup(cup, w.hero)) return null
    return it.mode === 'stands' &&
      !it.taken &&
      (!restless(it.land) || (it.waiting && it.land.kept.hill === 4)) &&
      !w.hero.ride
      ? 'Sit'
      : null
  },
  wants: (it, _, load) => (it.mode === 'stands' && load.kind.onBench ? 'Put down' : null),
  use(it, w, h) {
    if (it.mode === 'lies') {
      getOnItsFeet(it, w)
      return 'operate'
    }
    if (w.carried) return w.carried.kind.onBench(w.carried, w, it)
    // Something of somebody's lies over it: she sits down in that.
    if (it.waiting && it.land.kept.hill === 4) {
      it.waiting = null
      mount(it, w, h)
      return 'operate'
    }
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
