import { frog } from '../../kit/parts/creatures/index.js'
import { emit } from '../../../lighting/lights.js'
import { isFoot } from './voices.js'

// The frog on its shelf over the Gap. Every sound with a voice frightens it, but only when it gets there. Then
// it falls all the way down, complains, and climbs back up the landings. It never learns.
const kit = frog({}).kind
const [fall, terminal] = [1100, 520]
const R = Math.round

const state = (it, w, name) => {
  it.does = name
  it.since = w.time
}
const past = (it, w) => w.time - it.since
const placeOf = (it, [col, row]) => ({ x: it.land.left + col * 16 + 8, y: it.land.top + row * 16 })

// One leap from where it is to a landing, in an arc.
function spring(it, w, to) {
  it.from = { x: it.x, y: it.y }
  it.goal = to
  it.dir = to.x < it.x ? -1 : 1
  w.noise('hop', it.x, it.y)
  state(it, w, 'leap')
}

// Whether the row was played from its first needle to its last. She runs faster than a sound, so the last note
// may well be here first: it goes by when each was struck.
const inOrder = ({ tune, scale }) =>
  tune.length === scale && [...tune].sort((a, b) => a.at - b.at).every(({ note }, n) => note === n)

const long = 0.55
const does = {
  sit(it, w, dt) {
    // It says what it thinks of whoever sits beside it.
    it.puffed = Math.max(0, it.puffed - dt * 1.6)
    if (w.quiet === 1 && Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 200 && past(it, w) > 3)
      croak(it, w)
  },
  fright(it, w) {
    const u = past(it, w) / 0.3
    it.y = it.homeY - R(Math.sin(Math.min(1, u) * Math.PI) * 10)
    if (u < 1) return
    it.vx = -78
    it.vy = -210
    state(it, w, 'fall')
  },
  fall(it, w, dt) {
    it.vy = Math.min(terminal, it.vy + fall * dt)
    const { x, y } = placeOf(it, it.lands)
    it.x = Math.max(x, it.x + it.vx * dt)
    it.y = Math.min(y, it.y + it.vy * dt)
    if (it.y < y) return
    it.x = x
    w.noise('thud', it.x, it.y, { size: 0.6 })
    w.puff({ x: it.x, y: it.y - 1, wide: 8, spread: 40, count: 9, colors: ['#605878', '#a9a2c0'] })
    state(it, w, 'flat')
  },
  flat(it, w) {
    it.puffed = past(it, w) > 0.9 ? 1 : 0
    if (past(it, w) < 1.5) return
    croak(it, w)
    it.leg = 0
    state(it, w, 'rest')
  },
  rest(it, w, dt) {
    it.puffed = Math.max(0, it.puffed - dt * 1.6)
    if (past(it, w) < 0.9) return
    const next = it.climbs[it.leg++]
    if (next) return spring(it, w, placeOf(it, next))
    if (it.x !== it.homeX || it.y !== it.homeY) return spring(it, w, { x: it.homeX, y: it.homeY })
    it.dir = -1
    state(it, w, 'sit')
  },
  leap(it, w) {
    const u = Math.min(1, past(it, w) / long)
    const { from, goal } = it
    it.x = from.x + (goal.x - from.x) * u
    it.y = from.y + (goal.y - from.y) * u - 26 * 4 * u * (1 - u)
    if (u === 1) state(it, w, 'rest')
  },
  // The row was played whole and in order: that it knows.
  bow(it, w) {
    if (past(it, w) > 1.6) state(it, w, 'sit')
  },
  listen(it, w) {
    if (past(it, w) > 1.1) state(it, w, inOrder(it) ? 'bow' : 'fright')
  },
}

function croak(it, w) {
  it.puffed = 1
  it.since = w.time
  w.call('croak', it.x, it.y, it, 160)
}

const kind = {
  layer: 2,
  always: true,
  start(it, w) {
    kit.start(it, w)
    Object.assign(it, { x: it.homeX, y: it.homeY, under: true, size: 1, tune: [], dir: -1, puffed: 0 })
    state(it, w, 'sit')
  },
  hear(it, w, call) {
    if (isFoot(call) || call.name === 'croak' || call.by === it) return
    const row = it.whole && w.meets(it, it.whole)
    if (row && call.name === 'chime' && call.by?.scale && (it.does === 'sit' || it.does === 'listen')) {
      it.scale = call.by.scale
      it.tune = [...it.tune, call]
      return state(it, w, 'listen')
    }
    if (it.does === 'sit') state(it, w, 'fright')
  },
  step(it, w, dt) {
    it.clock += dt
    does[it.does](it, w, dt)
    it.under = it.does !== 'fall' && it.does !== 'leap' && it.does !== 'fright'
    it.squash = it.does === 'flat' && past(it, w) < 1.1 ? 3 : it.does === 'bow' ? 2 : 0
    if (it.does !== 'listen' && it.does !== 'sit') it.tune = []
  },
  paint(it, b, w, t) {
    kit.paint(it, b, w, t)
    emit(b.ctx, it.x, it.y - 5, 26, 0x95c572, 0.35)
    // Stars after the fall: three grains that go round its head, and stand still where nothing should move.
    if (it.does !== 'flat') return
    for (let n = 0; n < 3; n++) {
      const a = (w.reduced ? 0 : w.time * 5) + n * 2.1
      b.d('#fff3bb', it.x + R(8 * Math.cos(a)), it.y - 13 + R(2 * Math.sin(a)), 2, 2)
    }
  },
}

/**
 * - `lands` column and floor where it comes down
 * - `climbs` the places it leaps to on its way back, `[column, floor]`
 * - `whole` the signal with which the needles are whole. From then on it waits for the tune to end first
 */
export const shelfFrog = (options) => ({ kind, w: 12, h: 10, ...options })
