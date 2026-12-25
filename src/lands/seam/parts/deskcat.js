import { ring } from '../../kit/parts/finds/rings.js'
import { cat, coats } from '../../kit/parts/creatures/index.js'
import { release } from '../../kit/parts/loads/holders.js'
import { act } from '../../stance.js'
import { ink } from '../look/tones.js'
import { dry } from './line.js'
import { holeOf } from './tank.js'

// The cat of the front desk. She lies wherever there is paper, and whatever is put before her goes over the edge:
// she looks at it, she looks at you, and then she pushes. What went into the tank she fetches out again after a
// while, unless it swam off.
const R = Math.round
const plain = cat()
const nudge = { every: 0.52, far: 8, takes: 0.16 }
const walking = 34

/** A step in what she is doing: a new one begins its own clock. */
function turnTo(it, act) {
  it.act = act
  it.actAt = it.clock
}
const spent = (it) => it.clock - it.actAt

function walk(it, x, dt) {
  const far = x - it.x
  if (Math.abs(far) < 1) {
    it.pace = 0
    return true
  }
  it.dir = Math.sign(far)
  it.pace = walking
  it.x += Math.sign(far) * Math.min(Math.abs(far), walking * dt)
  return false
}
const look = (it, x) => (it.dir = x < it.x ? -1 : 1)

// Something has been put before her.
const teasing = {
  come(it, w, dt, forms, gift) {
    if (walk(it, gift.x - 15, dt)) turnTo(it, 'look')
  },
  look(it, w, dt, forms, gift) {
    look(it, gift.x)
    if (spent(it) > 0.9) turnTo(it, 'ask')
  },
  ask(it, w, dt, forms, gift) {
    look(it, w.hero.x)
    if (spent(it) < (it.asked ? 0.7 : 1.1)) return
    look(it, gift.x)
    turnTo(it, 'push')
  },
  push(it, w, dt, forms, gift) {
    const goal = holeOf(it.land.state.tank)
    const u = spent(it) % nudge.every
    it.paw = u < nudge.takes * 2 ? 1 : 0
    if (u < nudge.takes) {
      if (it.last > u) w.noise('scrape', gift.x, gift.y, { volume: 0.6 })
      forms.pushed += (nudge.far / nudge.takes) * dt
    } else walk(it, gift.x - 13, dt * 2)
    it.last = u
    const left = goal - gift.x
    // Once more, just before it is too late.
    if (left < 9 && !it.asked) {
      it.asked = true
      return turnTo(it, 'ask')
    }
    if (left > 0) return
    drop(it, w, forms, gift)
  },
}

function drop(it, w, forms, gift) {
  const { state } = it.land
  release(w, gift)
  state.gift = null
  gift.gone = true
  forms.lay = false
  forms.pushed = 0
  state.tank.stir = 1.6
  w.call('splash', gift.x, it.y, it, 200)
  w.puff({
    x: gift.x,
    y: it.y,
    vy: -60,
    spread: 40,
    count: 9,
    gravity: 200,
    colors: ['#d5f2dc', '#5fb3ae'],
  })
  state.sunk = { load: gift, title: gift.title ?? gift.what, notch: state.hole, back: false }
  it.sinks?.(w, it.land, state.sunk)
  turnTo(it, 'watch')
}

// What is ready to be taken out lies under the hole; she puts it back on the forms.
const fishing = {
  reach(it, w, dt) {
    if (walk(it, holeOf(it.land.state.tank) - 7, dt)) turnTo(it, 'dip')
  },
  dip(it, w, dt, sunk) {
    it.paw = 2
    if (spent(it) < 1.4) return
    it.paw = 0
    const { load } = sunk
    const { state } = it.land
    load.gone = false
    state.tank.stir = 1
    w.begin(load)
    w.noise('drip', it.x, it.y)
    state.sunk = null
    turnTo(it, 'watch')
  },
}

function idle(it, w, dt, forms) {
  if (it.act === 'watch' && spent(it) < 2.4) return void look(it, holeOf(it.land.state.tank))
  // Somebody rang next door. She listens until it is certain that it was nobody.
  if (it.land.state.bell > 0) {
    it.mood = 'sit'
    return void look(it, it.land.state.line)
  }
  // Paper is best. If something else lies on it, the warm lid.
  const goal = forms.has ? it.land.state.tank.x + 30 : forms.x - 60
  if (!walk(it, goal, dt)) return void (it.mood = 'sit')
  it.act = null
  it.mood = forms.has && !w.on(it.land, 'night') ? 'sit' : 'doze'
  if (it.mood === 'sit' && it.gap < 260) look(it, w.hero.x)
}

const kind = {
  ...plain.kind,
  always: true,
  returns: false,
  layer: 3,
  reach: 16,
  weight: undefined,
  start(it, w) {
    plain.kind.start(it, w)
    it.x = it.homeX
    it.y = it.homeY
    it.land.state.cat = it
    it.act = null
    it.actAt = it.last = it.paw = 0
    it.asked = false
    it.mood = 'sit'
    // She stays where she wants to be: nothing that changes on either side lifts or stops her.
    it.vx = it.vy = undefined
  },
  step(it, w, dt) {
    const { state } = it.land
    const { forms, gift, sunk } = state
    it.clock += dt
    it.awe = Math.max(0, it.awe - dt)
    it.gap = Math.hypot(w.hero.x - it.x, w.hero.y - it.y)
    it.pace = 0
    if (!teasing[it.act]) it.paw = 0
    if (gift) {
      it.mood = 'sit'
      if (!teasing[it.act]) {
        it.asked = false
        turnTo(it, 'come')
      }
      return teasing[it.act](it, w, dt, forms, gift)
    }
    if (sunk?.back) {
      it.mood = 'sit'
      if (!fishing[it.act]) turnTo(it, 'reach')
      return fishing[it.act](it, w, dt, sunk)
    }
    if (teasing[it.act] || fishing[it.act]) it.act = null
    idle(it, w, dt, forms)
  },
  prompt: (it) => (it.act && it.act !== 'watch' ? null : 'Stroke'),
  use(it, w, h) {
    look(it, h.x)
    act(h, 'tilt')
    w.noise('purr', it.x, it.y)
    ring(w, it.land, it.x, it.y - 8, { to: 26 })
    return 'operate'
  },
  paint(it, b, w, t) {
    if (it.paw === 2) return dipping(it, b)
    plain.kind.paint(it, b, w, t)
    if (it.paw === 1) arm(it, b, it.x + 5, it.y - 5, 9, 4)
  },
}

function arm(it, { d }, x, y, w, h) {
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(it.dye.P, x, y, w, h)
  d(it.dye.V, x, y, w, 1)
  d(it.dye.g, x + w - 3, y, 3, h)
}

// Up to her shoulder in the tank, and looking away as if that arm were somebody else's.
function dipping(it, b) {
  const x = R(it.x)
  arm(it, b, x + 5, R(it.y) - 6, 4, 14)
  plain.kind.paint(it, b, { reduced: true, time: 0, hero: {} }, 0.5)
}

/** `sinks(w, land, sunk)` is told what went in; it sets `sunk.back` when it may be taken out again. */
export const deskCat = (options) => ({
  ...cat({ dye: coats.cream, collar: '#c4566a' }),
  kind,
  id: 'desk-cat',
  weight: undefined,
  page: dry,
  free: true,
  ...options,
})
