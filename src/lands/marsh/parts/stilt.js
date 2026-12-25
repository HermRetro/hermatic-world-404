import { apart, taken } from '../../kit/behind/apart.js'
import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { seen } from '../../kit/paint/flood.js'
import { openings } from '../../kit/paint/openings.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, release } from '../../kit/parts/loads/holders.js'
import { mount, stand } from '../../kit/parts/rides/motion.js'
import { foggy } from './sight.js'
import { edgeOf, middleOf } from './spot.js'
import { layIn, lyingIn, hollowsOf, rememberTraded } from './tidythings.js'
import { fetchesUnseen, findHer, places, reaches, standFor, wanted } from './stilteye.js'
import * as look from './stiltlook.js'

// Stilt, the only heron there is. In clear weather she stands in the lake and is two grey trunks with nothing
// to say. In fog she walks, one leg at a time, and tidies: whatever belongs here least she takes up with her
// beak and puts into the nest, with the other things that belonged nowhere. That may be a girl.
const R = Math.round
const S = Math.sin
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

const [ownStand, nestStand] = [1, 3]
const hipRow = 1
const kneeRow = 14.4
const surfaceRow = 30
const seconds = { step: 3.8, eager: 2.6, laden: 1.9 }
/** How far under the tip of her beak the feet of a girl are whom she holds by the collar. */
const collar = 27

// ---- where everything is

const footX = (it, n) => middleOf(it.land, places[n])
function bedUnder(it, w, n) {
  it.beds ??= []
  if (it.beds[n]) return it.beds[n]
  const x = footX(it, n)
  let y = edgeOf(it.land, surfaceRow + 2)
  const lowest = edgeOf(it.land, 58)
  while (y < lowest && !w.plane.filled(x, y, y + 2)) y += 2
  return (it.beds[n] = y)
}

/** Both feet, the one that is in the air last, and how far that step has come. */
function legsOf(it, w) {
  const part = it.phase === 'step' ? clamp(it.t / it.lasts, 0, 1) : 0
  // With reduced motion she is seen in held poses.
  const u = w.reduced ? Math.floor(part * 4) / 4 : part
  const [still, from, to] = it.way > 0 ? [it.at + 1, it.at, it.at + 2] : [it.at, it.at + 1, it.at - 1]
  const down = { x: footX(it, still), y: bedUnder(it, w, still) }
  if (it.phase !== 'step') return { down, up: { x: footX(it, from), y: bedUnder(it, w, from) }, u: 0 }
  const along = smooth(clamp((u - 0.22) / 0.56, 0, 1))
  const high = smooth(clamp(u / 0.36, 0, 1)) * smooth(clamp((1 - u) / 0.36, 0, 1))
  const [a, z] = [footX(it, from), footX(it, to)]
  const [low, end] = [bedUnder(it, w, from), bedUnder(it, w, to)]
  const y = low + (end - low) * along - high * 36 * 16
  return { down, up: { x: a + (z - a) * along, y }, u }
}
const middleOfLegs = ({ down, up }) => (down.x + up.x) / 2

// ---- from one thing she does to the next

const go = (it, phase, more) => Object.assign(it, { phase, t: 0 }, more)
/** @param {any} it @param {number[]} place */
const headFor = (it, [x, y]) => Object.assign(it, { goalX: x, goalY: y })
const upThere = (it) => [it.mid + it.side * 62, edgeOf(it.land, hipRow) - 62]

function follows(it, dt) {
  const [dx, dy] = [it.goalX - it.x0, it.goalY - it.y0]
  const far = Math.hypot(dx, dy)
  // She lifts slowly.
  const most = it.full ? (it.phase === 'rest' ? 270 : 480) : 430
  const step = Math.min(far, far * (1 - Math.exp(-dt * 5)), most * dt)
  if (far > 0.01) {
    it.x0 += (dx / far) * step
    it.y0 += (dy / far) * step
  }
  return far < 5
}

/** The tip of her beak, and where her head has to be for it to be there. */
const tipOf = (it) => {
  const [u, v] = look.tips[it.down ? 'down' : 'level']
  return { x: it.x0 + it.side * u, y: it.y0 + v }
}
const headAt = (it, x, y) => [x - it.side * look.tips.down[0], y - look.tips.down[1]]

function rings(it, w) {
  const n = it.next > it.at ? it.at : it.at + 1
  w.call('splash', footX(it, n), edgeOf(it.land, surfaceRow), it, 200, { sound: 'drip' })
}

const phases = {
  // Nothing in her beak and nothing in mind, or on her way with something.
  rest(it, w, dt, mark) {
    it.down = !!it.full
    it.lid = it.fog ? 'calm' : 'shut'
    headFor(it, it.full ? carriedAt(it) : upThere(it))
    if (it.full ? it.t < 0.3 || !it.near : it.t < (mark ? 1 : 3.4)) return
    if (mark && reaches(it, mark)) return go(it, 'look', { mark, side: sideTo(it, mark) })
    if (it.full && it.at === nestStand) return go(it, 'set', { hollow: goalHollow(it) })
    const goal = it.full ? nestStand : mark ? standFor(it, mark) : it.fog ? patrol(it) : ownStand
    if (goal !== it.at) {
      it.next = it.at + Math.sign(goal - it.at)
      return go(it, it.full ? 'step' : 'warn', {
        way: Math.sign(goal - it.at),
        rung: 0,
        ...paceOf(it, mark),
      })
    }
    if (!it.fog && it.land.kept.bow === 1 && findHer(it, w)) return go(it, 'bow')
    // Somebody sits there. She looks all along the boards, and sees a tussock.
    const her = it.fog && it.puzzled < 1 && !mark && findHer(it, w)
    if (her) go(it, 'puzzle', { mark: her, side: sideTo(it, her), puzzled: 1 })
  },
  // Three rings run over the water before she moves.
  warn(it, w) {
    const state = it.land.state
    if (!it.rung && Math.abs(w.hero.x - it.mid) < 420 && w.time >= (state.footDown ?? -14) + 14) {
      state.footDown = w.time + 1.4 + it.lasts
      state.beforeStep = state.footDown - (w.barLong || 4)
    }
    if (it.rung < 3 && it.t > it.rung * 0.42) {
      it.rung++
      rings(it, w)
    }
    if (it.t > 1.4) go(it, 'step')
  },
  step(it, w) {
    headFor(it, it.full ? carriedAt(it) : upThere(it))
    const u = it.t / it.lasts
    const old = it.last ?? 0
    it.last = u
    const { up } = legsOf(it, w)
    const surface = edgeOf(it.land, surfaceRow)
    if ((old < 0.16 && u >= 0.16) || (old < 0.86 && u >= 0.86)) {
      w.call('splash', up.x, surface, it, 260, { sound: 'pour' })
      w.puff({
        x: up.x,
        y: surface,
        count: 16,
        wide: 26,
        vy: -80,
        spread: 60,
        gravity: 300,
        colors: drops,
      })
    } else if (u > 0.2 && u < 0.7 && w.ticks % 9 === 0)
      w.puff({
        x: up.x,
        y: Math.min(up.y, surface - 40),
        count: 1,
        wide: 14,
        gravity: 420,
        life: 1.3,
        colors: drops,
      })
    if (u < 1) return
    it.land.state.footDown = w.time
    w.noise('land', up.x, bedUnder(it, w, it.way > 0 ? it.at + 2 : it.at - 1), {
      material: 'mud',
      weight: 2,
      range: 720,
    })
    it.last = 0
    it.at += it.way
    it.puzzled = 0
    go(it, 'rest')
  },
  // One pale eye. Whoever does not want to be tidied away has this long to sit down.
  look(it, w, dt, mark) {
    const { mark: seen } = it
    if (!mark || mark.thing !== seen.thing || !reaches(it, mark)) return go(it, 'puzzle')
    it.mark = mark
    it.down = false
    it.lid = it.t > 1.1 ? 'wide' : 'calm'
    headFor(it, beside(it, mark))
    if (it.t < (it.land.kept.stilt ? 2.6 : 4.4)) return
    if (it.land.kept.stilt) return go(it, 'reach')
    // The very first time she only looks.
    it.land.kept.stilt = 1
    w.call('creak', it.x0, it.y0, it, 160, { sound: 'heron' })
    go(it, 'rest', { sated: 3 })
  },
  // What was there a moment ago is not there any more.
  puzzle(it, w) {
    it.down = false
    it.lid = Math.floor(it.t / 0.55) % 4 === 3 ? 'shut' : 'calm'
    if (it.mark) {
      const swing = w.reduced ? 0 : 30 * S(it.t * 2.1)
      const [x, y] = beside(it, it.mark)
      headFor(it, [x + swing, y - 6])
    }
    if (it.t > 3) go(it, 'rest', { mark: null })
  },
  reach(it, w, dt, mark) {
    if (!mark || mark.thing !== it.mark.thing) return go(it, 'puzzle')
    it.mark = mark
    it.down = true
    it.lid = 'open'
    headFor(it, headAt(it, mark.x, mark.y - (mark.her ? collar : mark.thing.h)))
    const tip = tipOf(it)
    if (Math.hypot(tip.x - mark.x, tip.y - mark.y + (mark.her ? collar : mark.thing.h)) < 9)
      takes(it, w, mark)
    else if (it.t > 1.6) go(it, 'puzzle')
  },
  set(it, w) {
    it.down = true
    it.lid = 'calm'
    if (!it.full) return go(it, 'rest')
    const { hollow } = it
    headFor(it, headAt(it, hollow.x, hollow.y - 5 - (it.full === 'her' ? collar : it.has.h)))
    if (it.t > 0.7 && it.near) lays(it, w)
  },
  // From hollow to hollow with her beak. Whatever is missing she looks at for longer.
  count(it, w) {
    it.down = true
    const all = hollowsOf(it.land)
    const one = all[it.counted]
    if (!one) return go(it, 'rest')
    const missing = one.of && !lyingIn(one, w)
    headFor(it, headAt(it, one.x, one.y - (missing ? 12 : 44)))
    it.lid = missing ? 'wide' : 'calm'
    if (it.t < (missing ? 1.5 : 0.5)) return
    w.noise('knock', one.x, one.y, { volume: 0.3 })
    go(it, 'count', { counted: it.counted + 1 })
  },
  // On top of the Needle somebody sits in the chair, and it is just as high as she is.
  visit(it, w, dt, mark) {
    if (!mark?.chair) return go(it, 'rest')
    it.down = false
    it.lid = Math.floor(it.t) % 5 === 4 ? 'shut' : 'calm'
    headFor(it, [mark.x - it.side * 66, mark.y - 24])
  },
  // For something in exchange she bows, once, by daylight, and is never seen to do so again.
  bow(it, w) {
    const her = findHer(it, w)
    if (!her || it.fog) return go(it, 'rest')
    if (it.t < 0.1) it.side = sideTo(it, her)
    it.down = false
    it.lid = it.t > 2.2 && it.t < 3.4 ? 'shut' : 'calm'
    const [x, y] = beside(it, her)
    headFor(it, [x, y + (it.t > 2 && it.t < 3.6 ? 20 : 0)])
    if (it.t < 4) return
    it.land.kept.bow = 2
    done(w, it, { x: it.x0, y: it.y0, sets: 'trade' })
    go(it, 'rest')
  },
}
const drops = ['#a9cfc4', '#66a6a2', '#dff2d2']

const paceOf = (it, mark) => ({ lasts: it.full ? seconds.laden : mark ? seconds.eager : seconds.step })
function patrol(it) {
  if (it.at === 0) it.round = 1
  if (it.at === places.length - 2) it.round = -1
  return it.at + it.round
}
const sideTo = (it, mark) => Math.sign(mark.x - it.mid) || 1
const carriedAt = (it) => headAt(it, it.mid + it.side * 14, edgeOf(it.land, 5.4))
const beside = (it, mark) => [mark.x - it.side * 62, mark.y - 34]

// ---- what she has in her beak

function goalHollow(it) {
  const all = hollowsOf(it.land)
  if (it.full === 'her') return all.at(-1)
  return all.find((one) => one.of === it.has.name) ?? it.free ?? all.at(-1)
}

function takes(it, w, mark) {
  const { hero: h } = w
  w.noise('snap', mark.x, mark.y - 20)
  if (mark.her) {
    const trip = {
      land: it.land.id,
      stance: 'sit',
      spent: 0,
      rewound: h.rewound,
      step: (hero, input, dt) => dangles(it, w, hero, input, dt),
    }
    mount(h, trip)
    return go(it, 'rest', { full: 'her', trip })
  }
  if (w.carried === mark.thing) {
    w.carried = null
    h.carry = false
  }
  it.free = mark.hollow
  entrust(w, mark.thing, it)
  go(it, 'rest', { full: 'load' })
}

// Held by the collar she swings a little. Whoever struggles is let go.
function dangles(it, w, h, input, dt) {
  const { trip } = it
  if (it.full !== 'her' || h.ride !== trip || h.rewound !== trip?.rewound) return letGo(it, w, h)
  trip.spent += dt
  const tip = tipOf(it)
  const swing = w.reduced ? 0 : 3 * S(trip.spent * 2.6)
  h.x = tip.x + swing
  h.y = h.lastFloor = tip.y + collar
  h.vx = h.vy = 0
  if (input.left || input.right) h.dir = input.right ? 1 : -1
  if (input.jump && trip.spent > 0.5) letGo(it, w, h)
}
function letGo(it, w, h) {
  if (h.ride === it.trip) h.ride = null
  Object.assign(it, { full: null, trip: null, sated: 6 })
}

function lays(it, w) {
  const { hollow } = it
  if (it.full === 'her') {
    it.trip = null
    stand(w, w.hero, { x: hollow.x, y: hollow.y })
    w.set(it.land, 'nest', true, true)
  } else {
    const one = it.has
    release(w, one)
    layIn(hollow, w, one)
  }
  w.noise('rustle', hollow.x, hollow.y)
  go(it, 'count', { full: null, sated: 20, counted: 0 })
}

// ---- the thing

const kind = {
  always: true,
  layer: 0,
  seat: (it, one) => [R(tipOf(it).x), R(tipOf(it).y) + one.h],
  fast: true,
  start(it) {
    if (it.trip) it.trip = null
    Object.assign(it, { at: ownStand, way: 1, round: 1, side: 1, full: null, free: null, has: null })
    Object.assign(it, { mark: null, puzzled: 0, sated: 0, near: false, lasts: 4, last: 0, down: false })
    Object.assign(it, { lid: 'shut', here: 0, fog: false, hollow: null })
    it.x = it.mid = (footX(it, it.at) + footX(it, it.at + 1)) / 2
    it.y = edgeOf(it.land, surfaceRow)
    ;[it.x0, it.y0] = upThere(it)
    go(it, 'rest')
    headFor(it, upThere(it))
  },
  // Something loud, close to her ear.
  hear(it, w, { name }) {
    if (['bell', 'crack', 'roar', 'whistle'].includes(name) && ['look', 'reach'].includes(it.phase))
      go(it, 'puzzle', { sated: 5 })
  },
  step(it, w, dt) {
    const h = w.hero
    const { land } = it
    const present = h.x > land.left - 400 && h.x < land.right + 100
    const elsewhere = taken('stilt', w, land.id)
    if (present && !elsewhere) apart('stilt', w, land.id)
    it.here = toward(it.here, elsewhere && !it.full ? 0 : 1, dt * 0.5)
    if (it.here < 1 && !it.full) return
    it.fog = foggy(land)
    if (w.ticks % 60 === 0) rememberTraded(land, w)
    // What is missing far from here is back again before anybody comes to see.
    if (it.fog && w.ticks % 120 === 0) fetchesUnseen(it, w)
    // In the nest she is where she belongs. Out of it there is a while in which she is left alone.
    if (h.y > edgeOf(land, 12) || !present) it.sated = Math.max(0, it.sated - dt)
    it.t += dt
    it.mid = middleOfLegs(legsOf(it, w))
    const mark = it.fog && !it.full ? wanted(it, w) : null
    if (mark?.chair && it.phase === 'rest' && it.at === 0) go(it, 'visit', { side: -1 })
    phases[it.phase](it, w, dt, mark)
    it.near = follows(it, dt)
    it.x = it.mid
  },
  paint(it, b, w) {
    if (it.here <= 0.02) return
    const { ctx } = b
    ctx.save()
    ctx.globalAlpha *= it.here
    const { land } = it
    const legs = legsOf(it, w)
    const hip = edgeOf(land, hipRow) + (w.reduced ? 0 : R(2 * S(w.time * 0.7)))
    // She stands behind everything solid: the Needle, the nest, the bed of the lake.
    const view = seen(b)
    ctx.save()
    ctx.beginPath()
    openings(w, view, (left, top, right, bottom) => ctx.rect(left, top, right - left, bottom - top))
    ctx.clip()
    const band = [edgeOf(land, 28), edgeOf(land, 28) + 9]
    // The branches of the nest are painted farther out than its solid squares.
    const rim = [edgeOf(land, 8) - 2, edgeOf(land, 10) + 4]
    for (const [n, foot] of [legs.up, legs.down].entries()) {
      const lift = bedUnder(it, w, 0) - foot.y
      const raised = !n && legs.u > 0
      // Its knee bends backwards. In the air the leg is folded under her.
      const knee = {
        x: foot.x - it.side * 5,
        y: raised ? Math.min(edgeOf(land, kneeRow), foot.y - 19 * 16) : edgeOf(land, kneeRow),
      }
      // Higher than this the feathers would hide where the leg hangs on.
      if (raised) knee.y = Math.max(knee.y, hip + 48)
      look.thigh(b, knee, { x: it.mid + (foot.x > it.mid ? 16 : -16), y: hip + 10 }, it.side)
      const boards = w.plane.boards(foot.x, band[0] + 1) || lift === 0
      const atRim = Math.abs(foot.x - footX(it, nestStand + 1)) < 24
      look.shank(b, foot.x, knee.y, foot.y, atRim ? rim : boards ? band : null)
    }
    ctx.restore()
    look.body(b, it.mid, hip - 16, it.side)
    look.neck(
      b,
      { x: it.mid + it.side * 58, y: hip - 18 },
      { x: it.x0 - it.side * 6, y: it.y0 },
      it.side,
    )
    look.head(b, it.x0, it.y0, it.side, { down: it.down, lid: it.lid, look: gaze(it) })
    ctx.restore()
  },
}
function gaze(it) {
  const { mark } = it
  if (!mark) return [0, 1]
  return [clamp(((mark.x - it.x0) * it.side) / 60, -1, 1), clamp((mark.y - 20 - it.y0) / 40, -1, 1)]
}

export const stilt = {
  id: 'stilt',
  kind,
  free: true,
  x: 0,
  y: 0,
  w: 560,
  h: 660,
  // From far above the lake to its surface; the water shows a whole bird.
  twin(it, b, w) {
    if (it.here < 0.5) return
    const { down, up, u } = legsOf(it, w)
    const surface = edgeOf(it.land, surfaceRow) + 3
    const legs = u > 0.16 && u < 0.86 ? [down.x] : [down.x, up.x]
    const near = it.mark && ['look', 'puzzle', 'reach', 'bow'].includes(it.phase)
    look.below(b, legs, R(it.mid), surface, it.side, near ? 1 : 0.35)
  },
}
