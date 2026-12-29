import { cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { heightOf } from '../../kit/body.js'
import { sense } from '../../kit/sense.js'
import { middleOf } from '../../kit/parts/water/sides.js'
import { holds } from '../../kit/world/water.js'
import { whole } from './whole.js'

// The moment she is turned over. Beforehand the line in the middle of the water gives way before her, to the side
// she is about to be on, and a breath is taken. Then it lets her through and rings like a string; whatever is
// loose about her falls to where her feet are now, and a phrase of two notes is heard the other way round.
const R = Math.round
const S = Math.sin
const near = 46
/** Farther than this in one step nobody falls. */
const leap = 60
/** Half as long as the piece of the line that bends, and how far it does. */
const [reach, give] = [52, 13]
const [rings, opens] = [1.5, 0.8]
/** The bend runs along the line to both sides so fast, in pixels a second. */
const runs = 210
const needles = ['#e0706a', '#ffb29a', '#fff3bb']

/** The line she is closest to: where it is, how far she is from it, and whether it stands. */
function lineAt(it, h, y) {
  const x = R(h.x)
  for (const water of it.sheets)
    for (const pool of water.pools)
      if (holds(pool, x, R(y))) {
        const at = middleOf(water, pool, x)
        return { at, gap: y - at, stands: false, from: pool.left, to: pool.right }
      }
  for (const one of it.falls) {
    const gap = h.x - one.x
    if (one.kind.wets(one, y) && Math.abs(gap) < near && y > one.y - one.h && y < one.y)
      return { at: R(one.x), gap, stands: true, from: one.y - one.h, to: one.y }
  }
  return null
}

const kind = {
  always: true,
  // After every water.
  layer: 8,
  start(it, w) {
    it.sheets = it.land.things.filter((one) => one.two && one.pools)
    it.falls = it.land.things.filter((one) => one.kind.overturns && one.flow !== undefined)
    it.was = !!w.hero?.turned
    it.since = -9
    it.push = 0
    it.high = it.last = w.hero?.y ?? 0
    it.line = null
    it.breath = false
    it.notes = []
  },
  step(it, w, dt) {
    const h = w.hero
    const { state } = it.land
    state.falling = false
    // The band holds its breath as long as she does.
    state.breath = it.breath && w.time - it.since > 0.35
    while (it.notes.length && it.notes[0].at <= w.time) {
      const { name, more } = it.notes.shift()
      w.noise(name, h.x, h.y - 17 * sense(h), more)
    }
    // Whoever was not here, or was put down somewhere else, has not fallen yet.
    const here = w.landOf(h.x, h.y) === it.land
    if (!here || Math.abs(h.y - it.last) > leap) it.high = h.y
    it.last = h.y
    if (!here) return void (it.was = !!h.turned)
    const y = h.y - (sense(h) * heightOf(w, h)) / 2
    if (it.was !== !!h.turned) {
      it.was = !!h.turned
      if (!h.ride) over(it, w, h, y)
    }
    const line = h.ride || h.looking ? null : lineAt(it, h, y)
    const goal = line ? Math.max(0, 1 - Math.abs(line.gap) / near) : 0
    // It gives way as fast as she comes and goes back slowly.
    it.push = goal > it.push ? goal : Math.max(goal, it.push - dt * 3)
    if (line) it.line = { ...line, along: line.stands ? y : h.x }
    if (!it.push) it.breath = false
    else if (goal > 0.42 && !it.breath && w.time - it.since > 1.2) {
      it.breath = true
      w.noise('inhale', h.x, y, { volume: 0.55 })
    }
    if (h.ground || h.swimming || h.ride || h.hold) it.high = h.y
    else falling(it, w, h)
  },
  over(it, b, w) {
    if (it.line) bend(it, b, w)
    const u = (w.time - it.since) / opens
    if (u < 1) ring(it, b, w, u)
  },
}

function over(it, w, h, y) {
  it.since = w.time
  Object.assign(it, { cx: h.x, cy: y, way: sense(h) })
  // Down and up again have the same two notes, one after the other or the other after the one.
  const notes = h.turned ? [4, 1] : [1, 4]
  it.notes = notes.map((note, n) => ({
    at: w.time + n * 0.17,
    name: 'glass-note',
    more: { note, volume: 0.62, pitch: h.turned ? 0.5 : 1 },
  }))
  it.notes.push({ at: w.time + 0.2, name: 'gust', more: { volume: 0.35, pitch: h.turned ? 0.7 : 1.2 } })
  if (w.reduced) return
  w.puff({
    x: h.x,
    y,
    vy: -40 * sense(h),
    spread: 90,
    wide: 34,
    tall: 30,
    count: 14,
    life: 1.5,
    gravity: 210 * sense(h),
    drag: 1.4,
    colors: needles,
  })
}

// Long falls belong to the wind, and to one glass that goes on ringing.
function falling(it, w, h) {
  const far = Math.abs(h.y - it.high)
  if (far < 160) return
  const { state } = it.land
  state.falling = true
  // Somebody far away dives after her.
  state.fell = w.time
  const loud = Math.min(1, (far - 120) / 260)
  w.hold('wind', { id: it.id + '-wind', pitch: 6 * loud, gain: 0.5 * loud })
  w.hold('glass', { id: it.id + '-glass', pitch: h.turned ? 9 : 4, gain: 0.22 * loud })
}

function bend(it, b, w) {
  const { at, gap, stands, from, to, along } = it.line
  const since = w.time - it.since
  const free = since < rings
  // Before: away from her. After: to and fro, less and less, and out to both sides.
  let far = -Math.sign(gap || 1) * give * it.push ** 2
  if (free) far = w.reduced ? 0 : it.way * give * Math.exp(-3.4 * since) * Math.cos(since * 17)
  const front = free && !w.reduced ? since * runs : 0
  if (Math.abs(far) < 0.6 && !front) return
  const { ctx } = b
  ctx.save()
  const ends = front + reach
  // It runs from where she went through, not after her.
  const middle = R(free ? (stands ? it.cy : it.cx) : along)
  for (let u = -2 * R(ends / 2); u < ends; u += 2) {
    const place = middle + u
    if (place < from || place + 2 > to) continue
    const bent = Math.abs(u) < reach ? far * Math.cos((u / reach) * (Math.PI / 2)) ** 2 : 0
    const wave = front ? 6 * (1 - since / rings) * Math.exp(-(((Math.abs(u) - front) / 11) ** 2)) : 0
    const off = R(bent + it.way * wave)
    if (!off && Math.abs(u) > reach) continue
    const v = at + off
    const [x, y, wide, tall] = stands ? [v, place, 1, 2] : [place, v, 2, 1]
    ctx.globalAlpha = 0.28
    if (stands) b.d('#ffcc87', x - 2, y, 5, tall)
    else b.d('#ffcc87', x, y - 2, wide, 5)
    ctx.globalAlpha = 1
    b.d(cream, x, y, wide, tall)
  }
  ctx.restore()
  const [x, y] = stands ? [at, middle] : [middle, at]
  emit(ctx, x, y, 40, 0xffcc87, 0.5 * (free ? 1 - since / rings : it.push))
}

// A ring of light opens round her. Its two halves change places while it does.
function ring(it, b, w, u) {
  const { ctx } = b
  const wide = w.reduced ? 30 : 12 + 52 * (1 - (1 - u) ** 3)
  const turn = w.reduced ? 0 : Math.PI * Math.min(1, u * 1.6)
  ctx.save()
  ctx.globalAlpha = (w.reduced ? 0.6 : 1) * (1 - u)
  for (let n = 0; n < 36; n++) {
    if (n % 3 === 2) continue
    const a = (n * Math.PI) / 18
    const [x, y] = [it.cx + wide * Math.cos(a + turn), it.cy + wide * S(a + turn)]
    const thick = u < 0.4 ? 3 : 2
    b.d(n < 18 ? cream : '#7a3357', R(x) - 1, R(y) - 1, thick, thick)
  }
  ctx.restore()
  emit(ctx, it.cx, it.cy, 40 + wide, 0xffcc87, 0.8 * (1 - u))
}

/** One for the whole land. */
export const overturning = (land) => ({
  id: 'over',
  kind,
  ...whole(land),
})
