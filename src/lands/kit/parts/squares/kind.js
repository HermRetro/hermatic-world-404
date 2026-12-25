import { size } from '../../tiles.js'
import { aloud } from '../../text/gained.js'
import { speck } from '../../paint/raster.js'
import { rehome } from '../loads/holders.js'
import { lent } from '../loads/lent.js'
import { tumble } from '../loads/tumble.js'
import { shining } from './faces.js'
import { hop, sound, travel } from './moves.js'
import { follow, shifted } from './followers.js'
import { work } from './habits.js'
import { fill } from './hole.js'
import { accompany, give, givenAway, lonely, part, replaced } from './company.js'
import { moods, startle } from './moods.js'
import { rest } from './rest.js'
import { complete, listed } from './listed.js'
import { show } from './show.js'
import { described, prompts } from '../../../words.js'

const R = Math.round

// Whoever lives in the plain window does not live in every pane that shines.
function know(it, w) {
  const { from, picture, work = from === 'window' ? null : from } = listed(w, 'loose', it.art)
  complete(it, { from, work, picture, what: 'square:' + from })
}

const loud = new Set(['thud', 'crack', 'roar', 'bell', 'knock', 'splash', 'pop', 'whistle'])
// Neither here nor to be spoken to: at home, on the way there, or with a stand-in in its place.
const away = new Set(['home', 'leap', 'away'])

const isHome = (it, w) => (it.art ? w.found.has('home:' + it.art) : w.kept(it))
const fitting = (it, one) => (it.art ? one.art === it.art : one.id === homeOf(it))
// Somebody else walks here in its place, or it was given away for good.
const elsewhere = (it, w) => (it.art ? replaced(it, w) || givenAway(it, w) : lent(w, it))
const homeOf = (it) => (it.home.includes('/') ? it.home : (it.native ?? it.land).id + '/' + it.home)

function findHole(it, w) {
  if (!it.art && !it.home) return null
  // What is missing from a ceiling only takes what falls that way.
  const open = (one) => !one.filled && (!one.turned || !!it.turned) && w.meets(one) && w.here(one)
  return w.awake.find((one) => one.kind.hole && fitting(it, one) && open(one)) ?? null
}

function goHome(it, w, hole) {
  if (w.carried === it) {
    w.carried = null
    w.hero.carry = false
  }
  it.mode = 'leap'
  it.cover = null
  it.hidden = false
  it.hole = hole
  const far = Math.hypot(hole.x - it.x, hole.y - it.y)
  hop(it, hole.x, hole.y, 0.42 + far / 420, Math.max(16, 26 - (it.y - hole.y) / 5))
  // It has to come out the right way up.
  it.turn = (4 - it.move.way) % 4
  sound(w, it, 'hop')
}

function leap(it, w, dt) {
  const { hole, move } = it
  // Its place may be moving: the hand of a clock, a house on a crane.
  move.toX = hole.x
  move.toY = hole.y
  if (!travel(it, w, dt)) return
  it.mode = 'home'
  if (it.art) w.found.add('home:' + it.art).add('square:' + it.art)
  else w.keep(it)
  aloud(w, described.squareHome)
  fill(hole, w, it.face)
  part(it, w)
  w.event ??= 'square'
}

function restHeld(it, w, holder) {
  accompany(it, w, false)
  ;[it.x, it.y] = holder.kind.seat(holder, it)
  it.mode = 'put'
}

function held(it, w) {
  accompany(it, w, true)
  it.mode = 'put'
  it.move = null
  it.turn = 0
}

export const kind = {
  square: true,
  returns: true,
  reach: 12,
  mark: (it, w) => (it.trusts || it.mode === 'home' || w.carried === it ? null : 'left'),
  // The key stands above her head, not before her face.
  sign: { y: -22 },

  start(it, w) {
    if (it.art) know(it, w)
    Object.assign(it, { turn: 0, count: 0, wait: 1, since: 0, depth: 0, lift: 0, travel: 0, way: 1 })
    Object.assign(it, { trusting: 0, trusts: false, hidden: false, cover: null, move: null, hole: null })
    Object.assign(it, { vx: 0, vy: 0, slipX: 0, slipY: 0, loose: 1, under: null, fall: 0, s: null })
    Object.assign(it, { called: 0, alone: 0, along: false, runs: it.runsOff ?? null })
    it.beat = Math.floor(12 * speck(R(it.homeX), 6))
    it.upwards ??= !!it.turned
    it.turned = it.upwards
    // What she has set down elsewhere belongs there for a while.
    if (it.native) rehome(it, it.native)
    it.known = !!it.art && !it.loner && w.found.has('square:' + it.art)
    it.mode = isHome(it, w) ? 'home' : elsewhere(it, w) ? 'away' : 'wait'
    if (it.stands) Object.assign(it, { mode: 'follow', trusts: true, along: true })
    if (it.stands) w.company.add(it)
    else w.company.delete(it)
  },

  follows: (it) => it.mode === 'follow',
  given: give,
  shifted,

  step(it, w, dt) {
    if (it.mode === 'home') return
    if (it.mode === 'away') {
      if (!elsewhere(it, w)) w.begin(it)
      return
    }
    const holder = it.land.state.holders?.get(it)
    if (holder) return restHeld(it, w, holder)
    it.loose += dt
    const ease = Math.max(0, 1 - dt * 16)
    it.slipX *= ease
    it.slipY *= ease
    work(it, w)
    if (it.mode === 'leap') return leap(it, w, dt)
    if (it.trusts && !it.loner && w.ticks % 6 === 0) {
      const hole = findHole(it, w)
      if (hole && Math.hypot(hole.x - it.x, hole.y - it.y) < 104) return goHome(it, w, hole)
    }
    if (w.carried === it) return held(it, w)
    it.wait -= dt
    it.since += dt
    it.depth += ((it.hidden && !it.cover && it.buried ? 11 : 0) - it.depth) * Math.min(1, dt * 9)
    if (it.depth < 0.3) it.depth = 0
    if (it.mode === 'follow') return follow(it, w, dt)
    accompany(it, w, false)
    // Left behind somewhere else, it finds its own way back.
    if (w.company.has(it) && lonely(it, w, dt)) {
      part(it, w)
      if (!it.gone) w.begin(it)
      return
    }
    if (it.place && !it.trusts && !it.move) [it.x, it.y] = it.place(w, it)
    if (it.mode === 'put') tumble(it, w, dt)
    else if (!it.move && !rest(it, w, dt)) return
    if (it.move && !travel(it, w, dt)) return
    const h = w.hero
    // Somebody comes down right beside it.
    const landed = h.landing > 0.06 && h.impact > 190 && h.ground !== it
    if (landed && !it.trusts && it.mode !== 'faint')
      if (Math.abs(h.x - it.x) < 40 && Math.abs(h.y - it.y) < 24) return startle(it, w)
    // One may take some things differently from all the others.
    ;(it.moods?.[it.mode] ?? moods[it.mode])(it, w)
  },

  hear(it, w, { name, by }) {
    if (by === it || away.has(it.mode) || w.carried === it) return
    if (loud.has(name) && it.mode !== 'put') {
      if (it.trusts) hop(it, it.x, it.y, 0.3, 9)
      else startle(it, w)
    } else if (name.startsWith('tune:')) {
      // The one tune about going home, and every one of them comes.
      if (name === 'tune:homeward') it.called = w.time + 9
      if (!it.move && it.mode === 'wait') hop(it, it.x, it.y, 0.32, 9)
    }
  },

  // Lying still it is as good as a stone: one square higher than the ground.
  box(it) {
    const still = !it.move && it.depth === 0 && (it.mode === 'put' || it.mode === 'wait')
    if (!still) return null
    return { left: R(it.x) - 8, right: R(it.x) + 8, top: R(it.y) - size, bottom: R(it.y), ledge: true }
  },

  // Those in line behind her do not ask to be lifted until she turns round to them.
  prompt(it, w) {
    if (!it.trusts || w.hero.sit || away.has(it.mode)) return null
    return it.mode === 'put' || (it.x - w.hero.x) * w.hero.dir > -10 ? prompts.lift : null
  },
  use(it, w) {
    const done = w.gear.tools.carry.lift(it)
    if (done === 'lift') held(it, w)
    return done
  },

  light(it) {
    const shine = shining[it.from]
    return shine && !(it.mode === 'home' || it.mode === 'away')
      ? { x: it.x, y: it.y - 8, radius: shine.radius, hot: shine.hot }
      : null
  },

  paint(it, b, w, t) {
    if (it.mode !== 'home' && it.mode !== 'away') show(it, b, w, t)
  },
}
