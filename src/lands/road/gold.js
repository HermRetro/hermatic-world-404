import { floorAt } from '../../trails/atlas.js'
import { gold } from '../kit/parts/squares/gold.js'
import { enter, moods as usual } from '../kit/parts/squares/moods.js'
import { roll } from '../kit/parts/squares/moves.js'
import { places } from './blocks/places.js'
import { snag } from './blocks/thread.js'

// The stone that is missing from the zero. It rolls a little way ahead of whoever comes near, lies there like any
// stone, and creeps up again as soon as nobody looks. It goes under everything that stops her and waits behind it.
const side = 16
// So near she may come, and so near it dares to come to her: when she looks at it, and when she does not.
const shy = 56
const respect = 52
const daring = 30
// It goes no farther west than the cabin's fire, and turns round before the observatory.
const west = 48
const east = 9440
// Out of every picture, however wide.
const unseen = 372

const shut = Object.values(places)
const inside = (x, beyond = 14) => shut.some(({ left, right }) => x > left - 14 && x < right + beyond)
/** Whether something stands so close to the west of it that it would only roll back into it. */
const cornered = (x) => x < west || shut.some(({ right }) => x - right > 0 && x - right < 130)

const level = (it, h) => Math.abs(h.y - it.y) < 70 && !h.ride && !h.climbing
const towards = (it, h) => (it.x - h.x) * (h.vx || h.against * 20) > 0

// Always on along the road. Only somebody who comes from the east sees it roll back for once, and then it slips
// through between her boots.
function plan(it, h) {
  const gap = h.x - it.x
  const past = gap > 0 && (it.gave > 1 || cornered(it.x))
  it.way = gap > 0 && !past ? -1 : 1
  if (it.x > east) it.way = -1
  it.gave = gap > 0 && !past ? it.gave + 1 : 0
  const far = Math.abs(h.vx) > 150 && it.met ? 6 : 4
  it.left = past ? Math.ceil((gap + 72) / side) : far
  it.dash = it.left
}

// On a slope as well it is never slower than she is.
function rolls(it, w, way, time) {
  if (!roll(it, w, way, time)) return false
  const { move } = it
  if (move.high) Object.assign(move, { time: time * 1.15, high: Math.min(move.high, 6) })
  return true
}

function flee(it, w) {
  if (!it.left) plan(it, w.hero)
  // It sets out and comes to rest a little slower than it runs.
  const edge = it.left === it.dash || it.left === 1
  const on = rolls(it, w, it.way, edge ? 0.085 : 0.066)
  it.left--
  if (on && (it.left > 0 || inside(it.x + it.way * side, it.way > 0 ? 80 : 14))) {
    it.left = Math.max(1, it.left)
    return
  }
  it.left = 0
  it.met = true
  enter(it, 'wait', 1.5)
}

// Red light, green light: it only moves behind her back, or after a while. Until she has been near it once it lies
// where it fell.
function creep(it, w) {
  const h = w.hero
  const gap = h.x - it.x
  const away = (it.x - h.x) * h.dir < 0
  if (!it.met || it.wait > 0 || h.vx || !h.ground || Math.abs(gap) > 200) return
  if (Math.abs(gap) - side < (away ? daring : respect)) return
  it.wait = away ? 0.55 : 2.4
  if (!inside(it.x + Math.sign(gap) * side)) roll(it, w, Math.sign(gap), 0.4)
}

// Whoever sits by a fire has company after a while, from wherever it was last.
function visits(it, w) {
  const h = w.hero
  const far = Math.abs(h.x - it.x)
  if (w.quiet < 1 || !it.met || far > 1800 || Math.abs(h.y - floorAt(h.x)) > 8) return false
  if (far > unseen) {
    const x = h.x + Math.sign(it.x - h.x) * unseen
    if (inside(x)) return false
    Object.assign(it, { x, y: Math.round(floorAt(x)), under: null })
  }
  enter(it, 'come', 0.3)
  return true
}

// Left behind on its first evening it is ahead of her again before she misses it.
function overtakes(it, w) {
  const h = w.hero
  const x = h.x + unseen + 40
  if (it.evening || !it.met || h.x - it.x < 900 || h.vx < 100 || x > east || inside(x)) return
  if (Math.abs(h.y - floorAt(h.x)) < 8)
    Object.assign(it, { x, y: Math.round(floorAt(x)), under: null, gave: 0 })
}

const moods = {
  wait(it, w) {
    const h = w.hero
    if (h.sit > 0.4) return void visits(it, w)
    if (w.ticks % 30 === 0) overtakes(it, w)
    if (!level(it, h)) return
    const far = Math.abs(h.x - it.x)
    if ((far < shy && towards(it, h)) || (far < 20 && Math.abs(h.vx) > 1)) return enter(it, 'flee')
    creep(it, w)
  },
  flee,
  hide: (it) => enter(it, 'wait', 1),
  put(it, w) {
    const h = w.hero
    if (it.stays || !it.trusts) return usual.put(it, w)
    if (h.sit) {
      it.leans = w.time
      return usual.put(it, w)
    }
    // She has got up. It thinks about that for a moment.
    if (it.leans === null || w.time - it.leans > 9) return usual.put(it, w)
    if (w.time - it.leans < 1.5) return
    it.trusts = false
    it.leans = null
    enter(it, 'flee')
  },
}

const nature = gold()
const kind = {
  ...nature.kind,
  // Whatever else E could do there comes first, unless it sat with her and she turns to it.
  first: (it, w) => (it.stays || (it.leans !== null && (it.x - w.hero.x) * w.hero.dir > 0) ? 20 : -40),
  reach: 24,
  layer: 4,
  start(it, w) {
    Object.assign(it, { left: 0, dash: 0, gave: 0, met: false, leans: null })
    nature.kind.start(it, w)
  },
  step(it, w, dt) {
    const leaning = it.leans !== null
    const before = it.x
    nature.kind.step(it, w, dt)
    const peg = places.rocks.left - 8
    if (before < peg && it.x >= peg && it.mode === 'flee' && Math.abs(it.y - floorAt(peg)) < 16) snag(w)
    if (!leaning && it.leans !== null) w.noise('muffled', it.x, it.y, { volume: 0.45 })
    if (w.carried === it) it.leans = null
  },
  // Before the boulders of the old road, or it would be lost behind the first of them.
  paint: (it, b, w, t) => w.carried === it && nature.kind.paint(it, b, w, t),
  atop: (it, b, w, t) => nature.kind.paint(it, b, w, t),
}

export const runaway = { ...nature, kind, moods }
