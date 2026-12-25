import { ink } from '../../../art/brush.js'
import { boxFits } from '../../kit/boxes.js'
import { done } from '../../kit/parts/finds/done.js'
import { boundsOf, drawing, inkOn, pixelsOf } from '../../kit/parts/instruments/line.js'
import { entrust, holderOf, release } from '../../kit/parts/loads/load.js'
import { footing, leap, room, stand, walkTo } from '../../kit/steer.js'
import { deep, hound as show, line, nose } from '../look/hound.js'
import { inked } from './ink.js'
import { potsOf } from './pot.js'

// The dog in one line has a ring on its nose and no belly. Ink poured into it runs out below in four streams, and where
// they reach a floor soon enough they are its legs. Its belly is always as high as her feet, so how long they get is
// for her to say, by standing somewhere. From then on it is a dog like any other: it goes behind her wherever there is a
// floor, waits where it is told to, and when she sits down it fetches her the pots that lie about.
const size = 16
/** What it takes up, from belly to back, and so what can be stood on. */
const back = deep
const paces = [0, 105, 150]
const jumps = 52
const runs = 1.2
const R = Math.round

const some = (it, name) => it.land.things.find((one) => one.name === name)

/** How many squares below its belly a floor is: 0, 1 or 2. Null if there is none so near, or no room for a dog. */
function measure(w, { x, y }) {
  for (const u of [-13, 0, 13]) if (w.plane.filled(R(x + u), R(y) - 12, R(y) - 2)) return null
  for (let n = 0; n < 3 * size - 4; n++)
    if (footing(w, { w: 24, h: 8 }, x, R(y) + n)) return { legs: R(n / size), floor: R(y) + n }
  return null
}

// The same drawing for both ways it may look, for the ink that runs along it.
const sides = [1, -1].map((dir) => {
  const lines = [line.map(([x, y]) => [x * dir, y])]
  const from = [nose[0] * dir, nose[1]]
  const pixels = pixelsOf(lines, from)
  return { lines, bounds: boundsOf(lines), empty: drawing(lines, pixels), wet: inkOn(pixels) }
})
const nothing = () => {}
const sideOf = (dir) => sides[dir > 0 ? 0 : 1]

function tell(it, w, legs) {
  w.set(it.land, 'dog-lies', legs === 0)
  w.set(it.land, 'dog-short', legs === 1)
  w.set(it.land, 'dog-tall', legs === 2)
}

const jaws = {
  fast: true,
  seat: ({ dog: it }, pot) => [R(it.x + it.dir * 25), R(it.y - size * it.legs - 13 + pot.h / 2)],
}

const kind = {
  always: true,
  layer: 1,
  reach: 2,
  start(it, w) {
    it.jaws = { kind: jaws, land: it.land, dog: it, has: null }
    it.real = false
    it.legs = 0
    it.dir = 1
    it.vx = it.vy = it.walk = it.wag = it.idle = it.tried = 0
    it.stays = false
    it.job = null
    it.skip = new Set()
    it.prints = []
    // As it was saved. It is at home then, and comes after her from there.
    if (!it.land.kept.fills.some((one) => one.startsWith(it.lines + '<'))) return
    Object.assign(it, { x: it.homeX, y: it.homeY, real: true, legs: it.land.kept.legs })
    tell(it, w, it.legs)
  },
  prompt(it) {
    if (!it.real || it.job) return null
    if (!it.legs) return 'Pet'
    return it.stays ? 'Call' : 'Stay'
  },
  use(it, w) {
    if (it.legs) it.stays = !it.stays
    it.petted = w.time
    w.noise('dog', it.x, it.y)
    return 'operate'
  },
  box: (it) =>
    it.real
      ? {
          left: it.x - 17,
          right: it.x + 15,
          top: it.y - size * it.legs - back,
          bottom: it.y - size * it.legs - back + 6,
          ledge: true,
        }
      : null,
  step(it, w, dt) {
    const lines = some(it, it.lines)
    const dog = some(it, it.dog)
    if (lines.real && !it.real) rise(it, w, dog)
    if (!lines.real && it.real) sink(it, w, dog)
    if (it.real) {
      dog.busy = true
      live(it, w, dt)
    } else follow(it, lines, dog)
    dress(it, lines, dog)
    prints(it, w)
  },
  paint(it, b, w, t) {
    for (const { x, y, at } of it.prints) print(b, x, y, (w.time - at) / 9)
    const lines = some(it, it.lines)
    if (!it.real) return lines.turn === 'in' && streams(it, b, w, w.time - lines.poured)
    const glad = it.legs === 0 || w.time - (it.petted ?? -9) < 2 || it.job
    show(b, it.x, it.y, {
      dir: it.dir,
      legs: it.legs,
      walk: it.vx && !w.reduced ? it.walk : null,
      wag: w.reduced ? 0 : Math.sin(t * (glad ? 14 : 5)),
      rest: it.stays && t % 6 < 3 && !w.reduced,
      wet: some(it, it.dog).wet,
    })
  },
}

// Still in one line it is wherever that dog is. Where it stands when somebody pours, there it stays until it is done.
function follow(it, lines, dog) {
  if (lines.turn !== 'in') dog.busy = false
  else if (!dog.busy) {
    dog.busy = true
    dog.vx = dog.vy = 0
  }
  it.x = dog.x
  it.y = dog.y
  it.dir = dog.dir
}

function rise(it, w, dog) {
  const { legs, floor } = measure(w, dog) ?? { legs: 0, floor: dog.y }
  Object.assign(it, { real: true, legs, x: dog.x, y: floor, dir: dog.dir, vx: 0, vy: 0, stays: false })
  it.land.kept.legs = legs
  tell(it, w, legs)
  w.noise('dog', it.x, it.y)
  done(w, it, { x: it.x, y: it.y - size * legs - 8 })
}

function sink(it, w, dog) {
  if (it.jaws.has) release(w, it.jaws.has)
  Object.assign(dog, { x: it.x, y: it.y - size * it.legs, dir: it.dir, vx: 0, vy: 0, busy: false })
  it.real = false
  it.job = null
  it.y = dog.y
  tell(it, w, null)
}

// Which drawing the outline has now, and where its ring is.
function dress(it, lines, dog) {
  const { lines: shape, bounds, empty, wet } = sideOf(it.dir)
  const shown = lines.turn === 'in'
  Object.assign(lines, { dir: it.dir, lines: shape, bounds, wet, empty: shown ? empty : nothing })
  const low = !it.real && !shown && (it.dog && dog.mood === 'plug' ? 18 : dog.mood === 'nose' ? 14 : 0)
  const up = it.real ? size * it.legs : 0
  lines.ring = [nose[0] * it.dir, nose[1] + low - up]
}

function live(it, w, dt) {
  const h = w.hero
  it.under = null
  if (!stand(w, it, dt)) {
    // Stopped by the side of what it jumps over, it goes on as soon as it is high enough.
    if (it.hop && !it.vx && Math.abs(it.hop - it.x) > 3) it.vx = Math.sign(it.hop - it.x) * 80
    return
  }
  it.vx = 0
  it.y = R(it.y)
  it.hop = null
  it.tried -= dt
  if (!it.legs || it.stays || h.ground === it || !boxesKeep(it, w)) return
  if (fetch(it, w, dt)) return
  if (Math.abs(h.x - it.x) > 760 || Math.abs(h.y - it.y) > 480) return void catchUp(it, w)
  if (!h.ground) return
  const far = Math.abs(h.x - it.x)
  const up = it.y - h.y
  if (Math.abs(up) < 5) {
    if (far > 62) it.goes = true
    if (far < 38) it.goes = false
    if (it.goes) go(it, w, h.x - Math.sign(h.x - it.x) * 34, dt)
    return
  }
  // On another floor. It goes until it stands below or above her, and jumps.
  if (far > 58) return void go(it, w, h.x, dt)
  if (it.tried > 0 || up > jumps || up < -160) return
  it.tried = 0.9
  const side = Math.sign(it.x - h.x) || 1
  for (const u of [side * 34, -side * 34, side * 12])
    if (footing(w, it, h.x + u, h.y)) return hop(it, h.x + u, h.y, 10)
}
// Nobody may stand on it while it goes: a pot, or she herself.
const boxesKeep = (it, w) => !w.awake.some((one) => one.under === it)

function go(it, w, x, dt) {
  const from = it.x
  const haste = Math.abs(x - it.x) > 140 ? 1.7 : 1
  const there = walkTo(w, it, x, paces[it.legs] * haste, dt)
  it.vx = (it.x - from) / dt
  it.walk += Math.abs(it.x - from) * (it.legs === 1 ? 0.42 : 0.2)
  if (there || !it.stopped || it.tried > 0) return there
  it.vx = 0
  it.tried = 0.5
  // Over whatever stands or gapes there, or onto it, by turns, to the next place with a footing.
  const wall = it.stopped === 'wall'
  it.onto = !it.onto
  const heights = !wall ? [0, 16, -16, 32, 48, 64, 96] : it.onto ? [0] : [-16, -32, -48]
  for (let u = 24; u < 90; u += 6)
    for (const v of heights) {
      const [X, Y] = [it.x + it.dir * u, it.y + v]
      if (!footing(w, it, X, Y) || !room(w, it, X, Y)) continue
      hop(it, X, Y, wall ? 26 : 8)
      return false
    }
  return false
}

function hop(it, x, y, over) {
  it.hop = x
  leap(it, x, y, over)
}

// Out of sight it takes a way of its own, and comes in where the picture ends.
function catchUp(it, w) {
  const h = w.hero
  if (!h.ground || it.tried > 0) return
  it.tried = 0.5
  const side = Math.sign(it.x - h.x) || 1
  for (const s of [side, -side])
    for (const y of [h.y, h.y + 16, h.y - 16, h.y + 48, h.y - 48]) {
      const x = R(h.x + s * 400)
      const tall = size * it.legs + back
      if (!footing(w, it, x, y) || !boxFits(w, it, x - 14, y - tall, x + 14, y - 2)) continue
      Object.assign(it, { x, y, vx: 0, vy: 0 })
      return
    }
}

const lies = (it, pot, w) =>
  pot !== w.carried &&
  !pot.gone &&
  !holderOf(pot) &&
  !it.skip.has(pot) &&
  !!it.land.kept.pots[pot.number - 1] &&
  Math.abs(pot.x - pot.homeX) > 20 &&
  Math.abs(pot.x - it.x) < 420 &&
  Math.abs(pot.y - it.y) < jumps &&
  Math.abs(pot.x - w.hero.x) > 56

/** Sitting down asks for whatever she has left lying about. True while it is on its way. */
function fetch(it, w, dt) {
  const h = w.hero
  if (!it.job) {
    if (!(h.sit > 0.8) || Math.abs(h.y - it.y) > jumps) return false
    const pot = potsOf(it.land).find((one) => lies(it, one, w))
    if (!pot) return false
    it.job = { pot, age: 0 }
    w.noise('dog', it.x, it.y)
  }
  const { job } = it
  const has = it.jaws.has === job.pot
  job.age += dt
  // Somebody else has it now, or there is no way to it.
  if (job.age > 14 || (!has && (holderOf(job.pot) || job.pot === w.carried))) {
    if (has) release(w, job.pot)
    if (job.age > 14) it.skip.add(job.pot)
    it.job = null
    return false
  }
  const goal = has
    ? h.x + (Math.sign(it.x - h.x) || 1) * 40
    : job.pot.x - Math.sign(job.pot.x - it.x) * 20
  const floor = has ? h.y : job.pot.y
  if (Math.abs(floor - it.y) > 5 && Math.abs(goal - it.x) < 58) {
    if (it.tried > 0) return true
    it.tried = 0.5
    const u = [0, -10, 10, -20, 20].find((one) => footing(w, it, goal + one, floor))
    if (u !== undefined) {
      hop(it, goal + u, floor, 10)
      return true
    }
  }
  if (!go(it, w, goal, dt) || Math.abs(goal - it.x) > 4) return true
  if (!has) {
    it.dir = Math.sign(job.pot.x - it.x) || it.dir
    entrust(w, job.pot, it.jaws)
    w.noise('clack', it.x, it.y)
    return true
  }
  it.dir = Math.sign(h.x - it.x) || it.dir
  release(w, job.pot)
  w.noise('clack', it.x, it.y)
  it.job = null
  return true
}

// The dog is beside her wherever she goes, and its ring with it. What she carries goes to the drawing that stands
// there, and a pot at her feet comes before both.
function elsewhere(it, w) {
  const h = w.hero
  const near = ({ x, y }, far) => Math.abs(x - h.x) < far && Math.abs(y - h.y) < 56
  if (!w.carried) return potsOf(it.land).some((pot) => !pot.gone && !holderOf(pot) && near(pot, 40))
  return it.land.things.some(
    (one) =>
      one.kind.outline &&
      one.mouth &&
      !one.last &&
      !one.real &&
      near(one, 72) &&
      w.meets(one) &&
      (!one.seen || one.seen(one, w)),
  )
}

// The four streams, as long as they are still ink.
function streams(it, b, w, age) {
  const to = measure(w, it)
  if (!to) return
  const u = w.reduced ? Math.floor((age / runs) * 4) / 4 : Math.min(1, age / runs)
  const long = (to.floor - it.y) * Math.min(1, u * 1.6)
  for (const [n, x] of [-14, -8, 7, 12].entries()) {
    const v = Math.max(0, long - (n % 2 ? 3 : 0))
    b.d(ink, R(it.x + x * it.dir) - 2, it.y - 2, 5, v + 2)
    b.d('#234a83', R(it.x + x * it.dir) - 1, it.y - 2, 3, v + 1)
    b.d('#5b92c4', R(it.x + x * it.dir) - 1, it.y - 2, 1, v)
  }
}

// Since then the pencil cannot help leaving paws behind itself.
function prints(it, w) {
  if (!w.kept(it) || w.ticks % 6) return
  const pencil = some(it, it.pencil)
  const last = it.prints.at(-1)
  if (!pencil || (last && Math.hypot(pencil.x - last.x, pencil.y - last.y) < 18)) return
  it.prints.push({ x: R(pencil.x), y: R(pencil.y), at: w.time })
  if (it.prints.length > 14) it.prints.shift()
}
function print({ d }, x, y, age) {
  if (age > 1) return
  const tone = age > 0.6 ? '#555d80' : '#8b8fa8'
  d(tone, x - 1, y - 6, 3, 2)
  for (const [u, v] of [
    [-3, -7],
    [-1, -9],
    [1, -9],
    [3, -7],
  ])
    d(tone, x + u, y + v, 1, 1)
}

/** `lines` the outline on its nose, `dog` the one it was, `pencil` who draws its paws from then on. */
export const hound = (options) => ({ kind, w: 32, h: 16, ...options })

/** Its outline. The ink stays in as long as there is a floor for the legs. `of` names the hound. */
export const unborn = ({ of, dog, ...more }) =>
  inked({
    lines: sides[0].lines,
    ring: nose,
    reach: 26,
    last: true,
    becomes: {
      paint(it, b) {
        if (!it.real) show(b, it.x, it.y, { dir: it.dir, legs: 0 })
      },
    },
    gaps: [{ at: [0, 0], wide: 2, shut: (w, it) => !!measure(w, some(it, dog)) }],
    on: of,
    at: [0, 0],
    // Only when both of them stand still, or she could never lay a pot down again.
    when(w, it) {
      const one = some(it, dog)
      const h = w.hero
      if (it.real || it.cup.has) return true
      if (!w.carried && !(h.sit > 0.5 && one.mood === 'beside')) return false
      if (elsewhere(it, w)) return false
      return one.met && one.mood !== 'plug' && one.still > 0.5 && Math.abs(one.vx) < 10
    },
    ...more,
  })
