import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, cream, ink } from '../../../art/brush.js'
import { ring } from '../../kit/ring.js'
import { slide } from '../../kit/parts/movers/machinery.js'
import { held, rub, waits } from './pencil.js'
import { beside, ends, hop, roundAt, spot, usual } from './round.js'

// A block of rubber, three squares wide, worn round at one corner. It goes its round and takes away whatever is
// pencil. Ink it cannot take, but it does not know that: every blot calls it, and it scrubs there for a while.
const pace = 40
const scrubs = 6
// So long she has to stand still beside a line before it sees what she wants, and how much it hurries then.
const sees = 4
const hurries = 2.5
const wide = 48
const tall = 32
const crumbs = ['#c9747a', '#e8a08f', '#8b8fa8']
const R = Math.round

function block() {
  const image = canvas(wide, tall)
  const { d } = brush(image.getContext('2d'))
  for (let y = 0; y < tall; y++) {
    // Its lower front corner is used up, the others are only a little round.
    const worn = y > 14 ? R(((y - 14) / 17) ** 2 * 13) : 0
    const [a, z] = [y < 2 ? 2 - y : 0, y < 3 ? 3 - y : y > 29 ? y - 29 : 0]
    const [from, to] = [worn + a, wide - z]
    d(ink, from, y, to - from, 1)
    if (y < 1 || y > tall - 2) continue
    d('#a85566', from + 1, y, to - from - 2, 1)
    if (y < 25) d('#c9747a', from + 1, y, to - from - 6, 1)
    if (y < 5) d('#e8a08f', from + 1, y, to - from - 3, 1)
    if (y === 1) d('#ffcc87', from + 3, y, to - from - 8, 1)
    if (worn && y % 3) d('#75607c', from + 1, y, 2, 1)
  }
  // The rest of its paper sleeve.
  for (let y = 1; y < tall - 1; y++) {
    const torn = [0, 1, 1, 0, 2, 1, 0, 1][y % 8]
    d(ink, 19 - torn, y, 25, 1)
    d(y < 5 ? '#5b92c4' : '#2f649c', 20 - torn, y, 22, 1)
    d('#234a83', 38, y, 4, 1)
    if (y > 9 && y < 20) d(y < 12 ? cream : '#dcd9cf', 20 - torn, y, 22, 1)
  }
  for (const x of [24, 28, 31, 35]) d('#234a83', x, 13, 2, 4)
  return image
}
let image = null
/** What it looks like, for wherever else it sits. */
export const rubber = () => (image ??= block())

const pencils = (land) => land.things.filter((it) => it.kind.pencil)

function rubNear(it, w, reach) {
  // A sweep across several lines is one sound. Scrubbing has its own beat.
  let quiet = it.scrubbed > 0
  for (const one of pencils(it.land))
    if (Math.abs(one.x - it.x) < reach && Math.abs(one.y - it.y) < 24 && rub(one, w)) {
      if (!quiet) w.noise('scrape', one.x, one.y, { volume: 0.58, pitch: 0.64 })
      quiet = true
      shed(it, w, one.x)
      const s = roundAt(one.x, one.y)
      // It rubs a little farther than it goes. Whoever follows has to go there too.
      if (s !== null && (s - (it.beyond ?? it.s)) * it.way > 0) it.beyond = s
    }
}

// Over a line that ink holds it slips, and all that comes off is a little blue. Once for each time it passes.
function slip(it, w) {
  const line = pencils(it.land).find(
    (one) => Math.abs(one.x - it.x) < 16 && Math.abs(one.y - it.y) < 24 && held(one),
  )
  if (!line) return void (it.slips = null)
  if (it.slips === line) return
  it.slips = line
  it.slid = w.time
  w.noise('scrape', it.x, it.y, { volume: 0.4, pitch: 0.44 })
  w.puff({
    x: line.x,
    y: it.y - 3,
    wide: 8,
    vy: -18,
    vx: it.way * 20,
    spread: 18,
    count: 7,
    life: 0.9,
    gravity: 120,
    colors: ['#234a83', '#5b92c4', '#a9cdf0'],
  })
}

// Where the line is that she waits beside, or null.
function wished(it, w, dt) {
  const h = w.hero
  const called = pencils(it.land).find((one) => one.spring > w.time && waits(one, w))
  if (called) return roundAt(called.x, called.y)
  const line =
    h.ground &&
    h.ground !== it &&
    Math.abs(h.vx) < 5 &&
    pencils(it.land).find(
      (one) => Math.abs(one.x - h.x) < 100 && Math.abs(one.y - h.y) < 40 && waits(one, w),
    )
  it.waited = line ? it.waited + dt : 0
  return it.waited > sees ? roundAt(line.x, line.y) : null
}

function shed(it, w, x = it.x) {
  w.puff({
    x,
    y: it.y - 3,
    wide: 10,
    vy: -26,
    spread: 26,
    count: 6,
    life: 0.8,
    gravity: 160,
    colors: crumbs,
  })
}

// A blot on its round that it has not tried yet.
function calledTo(it) {
  for (const one of it.land.things) {
    const { blot } = one
    if (!one.kind.outline || !blot || it.tried.includes(blot)) continue
    const s = roundAt(blot.x, blot.y)
    if (s !== null) return { blot, s: Math.max(ends[0], Math.min(ends[1], s)), of: one }
  }
  return null
}

function turnTo(it, way) {
  if (it.way === way) return
  it.way = way
  it.turns.push(it.s)
  // Whoever follows and is kept waiting for very long is not asked to go every round again.
  if (it.turns.length > 24) it.turns.splice(2, 2)
}

function scrub(it, w, dt) {
  const { of, blot } = it.job
  it.scrubbed += dt
  if (it.scrubbed > scrubs || of.blot !== blot) {
    it.tried = [...it.tried.slice(-7), blot]
    it.job = null
    it.scrubbed = 0
    it.beat = -1
    if (it.beyond !== null) it.turns.push(it.beyond)
    it.beyond = null
    return
  }
  rubNear(it, w, 56)
  const beat = Math.floor(it.scrubbed / 0.5)
  if (beat === it.beat) return
  it.beat = beat
  shed(it, w, it.x - 16)
  w.noise('scrape', it.x, it.y, { volume: 0.66, pitch: 0.64 })
}

const kind = {
  always: true,
  layer: 2,
  reach: 10,
  first: () => -30,
  start(it) {
    // The stub comes behind it, so it does not begin at the end of its way.
    it.s = usual[0] + 330
    it.way = 1
    it.turns = []
    it.tried = []
    it.job = it.beyond = null
    it.scrubbed = 0
    it.beat = -1
    it.poked = it.slid = -9
    it.waited = 0
    it.slips = null
    const { x, y } = spot(it.s)
    Object.assign(it, { x, y })
  },
  box: (it) => ({
    left: R(it.x) - 23,
    right: R(it.x) + 24,
    top: R(it.y) - tall,
    bottom: R(it.y) - tall + 6,
    ledge: true,
  }),
  prompt: () => 'Touch',
  wants: () => null,
  use(it, w) {
    it.poked = w.time
    w.noise('spring', it.x, it.y)
    shed(it, w)
    return 'operate'
  },
  step(it, w, dt) {
    if (w.ticks % 12 === 0 && !it.job) {
      it.job = calledTo(it)
      if (it.job) ring(w, it.land, it.x, it.y - tall)
    }
    if (it.job && it.job.of.blot !== it.job.blot) it.job = null
    const { job } = it
    if (job && Math.abs(job.s - it.s) < 2) return scrub(it, w, dt)
    const wish = job ? null : wished(it, w, dt)
    if (wish !== null && Math.abs(wish - it.s) > 2) turnTo(it, Math.sign(wish - it.s))
    else if (job) turnTo(it, Math.sign(job.s - it.s))
    else if (it.s >= usual[1]) turnTo(it, -1)
    else if (it.s <= usual[0]) turnTo(it, 1)
    const over = hop(it.land, it.s)
    const s = it.s + it.way * dt * pace * (wish !== null ? hurries : job || over ? 2 : 1)
    const up = hop(it.land, s)
    const { x, y } = spot(s)
    // Whoever rides on it comes along, and it waits rather than press her against a roof.
    if (!slide(w, it, x, y - up)) return
    if (up && !over) w.noise('spring', x, y)
    if (!up && over) w.call('land', x, y, it, 200)
    Object.assign(it, { s, x, y: y - up })
    if (up) return
    rubNear(it, w, 20)
    slip(it, w)
  },
  paint(it, b, w) {
    const image = rubber()
    const busy = it.scrubbed > 0 && !w.reduced
    const poke = w.time - it.poked
    const flat = poke < 0.3 && !w.reduced ? R(4 * Math.sin((poke / 0.3) * Math.PI)) : 0
    const slid = w.time - it.slid
    const jerk = slid < 0.4 && !w.reduced ? R(it.way * 5 * Math.sin((slid / 0.4) * Math.PI)) : 0
    const x = R(it.x) + jerk + (busy ? R(9 * Math.sin(it.scrubbed * 11)) : 0) - wide / 2
    const up = spot(it.s).y - it.y
    // On the ruler it lies as the ruler lies: every two columns stand on their own piece of ground.
    for (let u = 0; u < wide; u += 2) {
      const foot = up > 0 ? R(it.y) : R(beside(it.s, x + u + 1 - it.x))
      b.ctx.drawImage(image, u, 0, 2, tall, x + u, foot - tall + flat, 2, tall - flat)
    }
  },
}

export const eraser = (options) => ({ kind, w: wide, h: tall, ...options })
