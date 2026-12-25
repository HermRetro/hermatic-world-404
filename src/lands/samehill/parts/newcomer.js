import { at } from '../../kit/place.js'
import { as, drawHer, greeting } from './herself.js'
import { seat } from './bench-art.js'
import { doing, firstWalk, plainly, rate } from '../walk.js'
import { thing } from './find.js'

// She who comes over the hill for the first time. She walks as somebody else once walked here, with every stop and
// every jump, sees nobody and can be bumped by nobody. If something is not as it was, she notices.
const size = 16
const R = Math.round
/** Where she comes out of the fog, where she turns round, and how near one has to be then to be seen. */
const [from, to, near] = [196, 104, 12 * size]
const [soon, later] = [2.6, 6.6]
const [resting, wondering, waiting] = [5, 1.7, 40]
const [turning, waving, fading] = [0.9, 2, 1.1]

const xOf = (it) => it.x - it.land.left - it.off

/** `late` when somebody sits there in a coat, or could: then she takes her time. */
export function call(land, w, { late = false } = {}) {
  const it = thing(land, 'newcomer')
  const road = [...plainly(land, from, 180), ...firstWalk(land)]
  const end = road.findIndex((one) => one.x <= to * size)
  Object.assign(it, {
    road: end < 0 ? road : road.slice(0, end + 1),
    u: 0,
    off: 0,
    sat: false,
    gone: false,
  })
  Object.assign(it, { wait: late ? later : soon, side: 0, beat: 0, wrong: null, shows: 1, way: -1 })
  enter(it, 'steps')
  place(it)
}

export const onHerWay = (land) => thing(land, 'newcomer').phase !== 'away'

function enter(it, phase) {
  it.phase = phase
  it.since = 0
}

/** Between two points of the road she is somewhere between them. */
function place(it) {
  const n = Math.min(it.road.length - 1, Math.floor(it.u))
  const [a, b] = [it.road[n], it.road[Math.min(it.road.length - 1, n + 1)]]
  const part = it.u - n
  it.x = it.land.left + it.off + a.x + (b.x - a.x) * part
  it.y = it.land.top + a.y + (b.y - a.y) * part
  it.dir = b.dir
  it.doing = b.doing
  it.pace = Math.abs(b.x - a.x) * rate
  it.falls = b.y > a.y
}

// ---- what she does, one thing at a time

function steps(it, w, dt) {
  // One hears her before there is anything to see.
  if (it.since > 0.6 && Math.floor(it.since / 0.46) !== it.beat) {
    it.beat = Math.floor(it.since / 0.46)
    w.call('steps', it.x - 40, it.y - 2, it, 420, { sound: 'step stone' })
  }
  if (it.since > it.wait) enter(it, 'walks')
}

const benchOf = (it) => thing(it.land, 'bench')
const cupOf = (it) => thing(it.land, 'cup')
/** Whether there is a cup on the end of the bench where hers has always stood, full or not. */
const isServed = (it) => {
  const [cup, bench] = [cupOf(it), benchOf(it)]
  return cup.under === bench && Math.abs(cup.x - bench.x + size) < 7
}

/** The first thing on her way, up to where she is, that is not as it was. */
function mistake(it, x) {
  const { land } = it
  const bench = benchOf(it)
  /** @type {[string, number][]} */
  const places = [
    ['bench', bench.mode === 'lies' ? bench.x - land.left - it.off : 141 * size],
    ['gate', 171 * size],
    ['lamp', 147 * size],
    // An empty place she sees before she sits down, an empty cup only once she has it in her hand.
    ['cup', isServed(it) && !it.sat ? -size : 141 * size],
    ['arrow', 113 * size],
  ]
  const met = places.filter(([name, at]) => x <= at + 14 && !it.right(land, name))
  return met.sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

function walks(it, w, dt) {
  const { land } = it
  it.u += dt * rate
  place(it)
  if (w.ticks % 24 === 0 && it.doing === doing.ground) w.noise('step grass', it.x, it.y, { volume: 0.5 })
  it.wrong = mistake(it, xOf(it))
  if (it.wrong) return enter(it, 'wonders')
  const bench = benchOf(it)
  if (!it.sat && it.taken?.(land, w) && it.x < bench.x + 76) return enter(it, 'stops')
  if (!it.sat && it.x <= bench.x + 10) return sitDown(it, w)
  if (it.u >= it.road.length - 1) enter(it, 'waits')
}

/** She climbs up, to the end where nobody sits. */
function sitDown(it, w, side = null) {
  const bench = benchOf(it)
  const { ride } = w.hero
  it.side = side ?? (ride?.bench === bench && ride.off > -6 ? -13 : 10)
  bench.shared = it.side
  it.sat = true
  it.from = [it.x, it.y]
  enter(it, 'sits')
}

function sits(it, w) {
  const bench = benchOf(it)
  const cup = cupOf(it)
  const u = Math.min(1, it.since / 0.3)
  it.x = it.from[0] + (bench.x + it.side - it.from[0]) * u
  it.y = it.from[1] + (bench.y - seat + 4 - it.from[1]) * u - 10 * Math.sin(Math.PI * u)
  it.dir = -1
  // The tea is hers. It always was. If there is none, she looks into the cup and turns it over.
  const holds = it.since > 1 && it.since < 3.6 && (!!it.holds || isServed(it))
  if (holds !== !!it.holds) w.noise('porcelain', it.x, it.y)
  if (holds && !it.holds) it.holds = cup.full ? 'tea' : 'nothing'
  else if (it.holds && !holds) {
    if (it.holds === 'tea') cup.full = 0
    it.holds = null
  }
  cup.hidden = holds
  if (it.since < resting || it.stays) return
  bench.shared = 0
  // From where she stops her road goes on.
  const x = bench.x - it.land.left - it.off - 6
  const on = it.road.findIndex((one) => one.x <= x)
  if (on >= 0) it.u = on
  enter(it, 'walks')
}

function wonders(it, w) {
  if (it.since > 0.5 && !it.asked) {
    it.asked = true
    w.call('hum', it.x, it.y - 34, it, 260, { sound: 'glass-note' })
  }
  if (it.since < wondering) return
  it.asked = false
  it.road = plainly(it.land, xOf(it) / size, from, 130)
  it.u = 0
  enter(it, 'goes')
}

function goes(it, w, dt) {
  it.u += dt * rate
  place(it)
  if (it.u < it.road.length - 1 && Math.abs(it.x - w.hero.x) < 20 * size) return
  enter(it, 'away')
  it.back?.(it.land, w, it.wrong)
}

/** With her back to us, at the edge of the fog. She has time. */
function waits(it, w) {
  const h = w.hero
  const close = Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 6 * size
  if (it.since > 0.5 && (close || it.since > waiting)) {
    enter(it, 'turns')
    it.dir = Math.sign(h.x - it.x) || 1
  }
}

function turns(it, w) {
  const h = w.hero
  it.dir = Math.sign(h.x - it.x) || 1
  if (it.since > turning) enter(it, 'waves')
}

function waves(it, w) {
  if (it.since < waving) return
  enter(it, 'fades')
  w.call('bell', it.x, it.y - 30, null, 260, { note: 4 })
}

function fades(it, w) {
  it.shows = Math.max(0, 1 - it.since / fading)
  if (it.since < fading) return
  enter(it, 'away')
  it.arrived?.(it.land, w, it)
}

// ---- on somebody else's bench

function stops(it, w) {
  it.dir = -1
  if (!it.taken(it.land, w)) return again(it)
  if (it.since > 1.8) enter(it, 'grass')
}
const again = (it) => {
  it.sat = true
  enter(it, 'walks')
}
/** She sits in the grass, and waits until somebody makes room. */
function grass(it, w) {
  if (!it.taken(it.land, w)) return again(it)
  const { ride } = w.hero
  if (it.since < 0.6 || !ride.moved) return
  sitDown(it, w, ride.off > 0 ? -13 : 13)
  it.stays = true
}

const phases = { steps, walks, sits, wonders, goes, waits, turns, waves, fades, stops, grass }

const kind = {
  always: true,
  ringed: true,
  layer: 2,
  start(it) {
    Object.assign(it, {
      phase: 'away',
      since: 0,
      off: 0,
      shows: 1,
      road: [],
      u: 0,
      dir: -1,
      stays: false,
      holds: null,
    })
  },
  // The hill has gone round once more, and she with it.
  shifted: (it, _, dx) => (it.off += dx),
  step(it, w, dt) {
    if (it.phase === 'away') return
    it.since += dt
    phases[it.phase](it, w, dt)
  },
  paint(it, b, w) {
    if (it.phase === 'away' || it.phase === 'steps') return
    b.ctx.globalAlpha = Math.ceil(it.shows * 4) / 4
    // Where nothing may move smoothly she is seen at every second square of her way.
    const x = w.reduced && it.phase === 'walks' ? R(it.x / 32) * 32 : it.x
    drawHer(b, x, it.y, it.dir, poseOf(it, w))
    b.ctx.globalAlpha = 1
    if (it.holds) inHand(b, R(it.x) - 10, R(it.y) - 24, it)
  },
}

function poseOf(it, w) {
  const breath = w.reduced || Math.sin(w.time * 2.7) < 0.3 ? 0 : 1
  switch (it.phase) {
    case 'sits':
      return it.holds ? holding(isDeep(it), it.holds) : as.ride({ breath, face: 'up' })
    case 'wonders':
    case 'stops':
      return { ...as.stand(breath), tilt: it.since > 0.35 ? 2 : 0 }
    case 'grass':
      return as.sit({ breath, face: it.since % 5 > 3 ? 'up' : 'open' })
    case 'waits':
      return as.stand(breath)
    case 'turns':
    case 'waves':
    case 'fades':
      return greeting(it.phase === 'turns' ? 0 : Math.min(1, it.since * 3))
  }
  if (it.doing === doing.low) return as.sit({ breath })
  if (it.doing === doing.air) return as.moving('', it.falls ? 'fall' : 'up', 0)
  if (it.doing === doing.still || w.reduced) return as.stand(breath)
  if (it.pace > 100) return as.moving('', 'run', Math.floor(w.time * 14) % 8)
  return as.walking('', (Math.floor(it.x / 4) % 12) / 12)
}

/** In the middle of it she drinks, or holds the cup upside down. */
const isDeep = ({ since }) => since > 2 && since < 3
const holding = (deep, what) => {
  const drinks = deep && what === 'tea'
  const pose = as.ride({ face: drinks ? 'shut' : 'open', lean: drinks ? 1 : 0 })
  if (!drinks) return { ...pose, arms: [pose.arms[0], as.arm([12, 26], [5, 27], [1, 22], 'palm')] }
  return { ...pose, arms: [pose.arms[0], as.arm([12, 26], [5, 27], [1, 19], 'palm')] }
}
function inHand({ d }, x, y, it) {
  const deep = isDeep(it)
  const over = deep && it.holds === 'nothing'
  const v = y - (deep && !over ? 3 : 0)
  d('#11172f', x - 4, v - 1, 9, 8)
  d('#fff3e4', x - 3, v + (over ? 1 : 0), 7, 5)
  d('#4f79b8', x - 3, v + 2, 7, 1)
  if (!over) return
  // Its foot is on top now, and out of it falls one drop.
  d('#a79fb3', x - 2, v, 5, 1)
  const falls = it.since - 2.25
  if (falls > 0 && falls < 0.4) d('#9f514b', x, v + 8 + R(90 * falls * falls), 1, 2)
}

/**
 * She is there once and comes when she is called. `right(land, name)` says whether something is as it was,
 * `back(land, w, name)` is told what had been wrong, `arrived(land, w, it)` that she has waved, and
 * `taken(land, w)` whether somebody sits on the bench whom she can see.
 */
export const newcomer = (hooks) => at(190, 27, { kind, id: 'newcomer', w: 14, h: 34, ...hooks })
