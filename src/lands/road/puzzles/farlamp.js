import { emit } from '../../../lighting/lights.js'
import { ink, plum, violet, rose, peach, cream } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'
import { prints } from '../texts.js'
import { at, eased, near, night } from '../secrets/watch.js'

// 6. Since the signal of the Star Rail works again, somebody beyond the lake answers it at night: long, short, short.
// Whoever says the same back is asked twice more. After that every lamp over there is lit, and the piece of sky between
// the two pylons has gone over to the other half of the day.
const R = Math.round
const rail = 'Star Rail'
const codes = ['LSS', 'SLLS', 'LSLLS']
const [short, long, pause, rest] = [0.28, 0.95, 0.4, 2.6]
/** A press as long as this is a long one. */
const firm = 0.45
// A step past the old signal, which keeps its own handle.
const place = { x: 8506, y: at(8506, rail) }
const far = { x: 8372, y: at(8470, rail) - 29 }

/** Whether the far lamp burns so many seconds after it began with a code. */
export function burns(code, age) {
  let from = 0
  for (const mark of code) {
    const lasts = mark === 'L' ? long : short
    if (age >= from && age < from + lasts) return true
    from += lasts + pause
  }
  return false
}
const whole = (code) => [...code].reduce((sum, mark) => sum + (mark === 'L' ? long : short) + pause, 0)
const awake = (it, w) => !w.kept(it) && night(w) && !!w.game?.errands.has('path-signal')

const signal = {
  reach: 11,
  sign: { x: 0, y: -44 },
  start: (it, w) =>
    Object.assign(it, { n: 0, given: '', from: w.time + 1, last: -9, held: false, lit: 0 }),
  prompt: (it, w) => (awake(it, w) ? prints.pull : null),
  touchedBy:{ bobbin:true, lens:true },
  use(it, w, h, tool) {
    const since = w.time
    h.vx = 0
    it.held = true
    w.noise('lamp', place.x, place.y - 40)
    h.hold = {
      kind: 'signal',
      stance: 'crank',
      turn: 0,
      prompt: () => null,
      step(her, input) {
        if (tool ? input.holdTool : input.holdUse) return
        her.hold = null
        it.held = false
        it.last = w.time
        says(it, w, w.time - since > firm ? 'L' : 'S')
      },
    }
    return 'operate'
  },
  step(it, w, dt) {
    if (it.held && w.hero.hold?.kind !== 'signal') it.held = false
    const code = codes[it.n]
    const on = awake(it, w) && !it.given && !it.held && burns(code, w.time - it.from)
    if (on && !it.on) w.noise('tick', far.x, far.y, { soft: true, range: 500 })
    it.on = on
    it.lit = eased(it.lit, w.kept(it), dt, 4)
    if (it.held) return
    // Whoever stops in the middle is asked again, and so is whoever has not looked yet.
    if (it.given && w.time - it.last > 3) again(it, w, 0.4)
    else if (!it.given && w.time - it.from > whole(code) + rest) it.from = w.time
  },
  paint(it, b, w, t) {
    const { d, ctx } = b
    // Two dark hills and the shore they stand on, so small that nobody has ever looked at them.
    if (it.on) {
      d(peach, far.x - 1, far.y - 1, 4, 4)
      d(cream, far.x, far.y - 2, 2, 6)
      emit(ctx, far.x + 1, far.y + 1, 26, undefined, 1.2)
    } else if (awake(it, w)) d(violet, far.x, far.y, 2, 2)
    for (let n = 0; n < 23; n++) {
      const u = Math.min(1, it.lit * 5 - n * 0.17)
      if (u <= 0) continue
      const x = R(far.x + 82 - n * 10.4 + 5 * speck(n, 3))
      const y = R(far.y + 3 * speck(n, 5) + 3 * Math.sin(n * 0.8))
      const flickers = !w.reduced && (t * 2 + n * 1.3) % 6 < 0.2
      ctx.globalAlpha = u
      d(flickers ? '#ffb066' : cream, x, y, 2, 2)
      d('#8a5262', x, y + 5, 2, 1)
      emit(ctx, x + 1, y + 1, 11, undefined, 0.7 * u)
      ctx.globalAlpha = 1
    }
  },
  // A lamp with a shutter, and the key that lifts it.
  atop(it, b) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y) + 1]
    d(ink, x - 2, y - 24, 5, 25)
    d('#8a5262', x - 1, y - 24, 3, 24)
    d(ink, x - 7, y - 36, 15, 13)
    d(it.held ? peach : plum, x - 5, y - 34, 11, 9)
    if (it.held) d(cream, x - 2, y - 32, 5, 5)
    else for (let n = 0; n < 3; n++) d(violet, x - 5, y - 33 + n * 3, 11, 1)
    d('#d2854d', x - 7, y - 37, 15, 2)
    d(ink, x + 6, y - 16 + (it.held ? 2 : 0), 6, 4)
    d(rose, x + 7, y - 15 + (it.held ? 2 : 0), 4, 2)
    if (it.held) emit(b.ctx, x, y - 30, 62, undefined, 1.2)
    // The hot marks stay on the shutter so that the reply can be read back.
    for(let n=0;n<it.given.length;n++){
      d(ink,x-11+n*6,y-43,6,4)
      d(cream,x-10+n*6,y-42,it.given[n]==='L'?4:2,2)
    }
  },
}
function again(it, w, after) {
  it.given = ''
  it.from = w.time + after
}
function says(it, w, mark) {
  const code = codes[it.n]
  it.given += mark
  if (!code.startsWith(it.given)) {
    w.noise('settle', far.x, far.y, { soft: true, range: 500 })
    return again(it, w, 1.8)
  }
  if (it.given !== code) return
  if (it.n === codes.length - 1) return done(w, it, { x: it.x, y: it.y - 30 })
  it.n++
  w.noise('crystal', far.x, far.y, { note: it.n, range: 500 })
  again(it, w, 1.4)
}

/** One long mark and one short one, on a card nailed to the post of the lamp. */
const card = {
  layer: 1,
  atop(it, { d }) {
    const [x, y] = [R(it.x), R(it.y) - 30]
    d(ink, x - 7, y - 5, 14, 11)
    d('#d9c3b0', x - 6, y - 4, 12, 9)
    d(cream, x - 6, y - 4, 12, 1)
    d(plum, x - 4, y, 5, 2)
    d(plum, x + 3, y, 2, 2)
    d(rose, x, y - 6, 1, 2)
  },
}

// ---- the other half of the day

const [west, east, high, low] = [7979, 8206, -860, at(8080, rail)]
const days = ['#6fa9c9', '#8cc0d2', '#a9d3d6', '#c9e2d3', '#eadfc0', '#f6cfa4']
const nights = ['#101836', '#17224a', '#222e60', '#343a74', '#4c4684', '#6a5590']
const flowers = [8064, 8074, 8112, 8121, 8133]
const other = {
  layer: -3,
  start: (it, w) => (it.come = w.found.has('road/farlamp') ? 1 : 0),
  step(it, w, dt) {
    it.come = eased(it.come, w.found.has('road/farlamp'), dt, 5)
  },
  light: (it, w) => (it.come === 1 && night(w) ? { x: it.x, y: it.y - 60, radius: 120 } : null),
  paint(it, b, w, t) {
    if (!it.come) return
    const { d, disk, ctx } = b
    const dark = night(w)
    const tones = dark ? days : nights
    ctx.save()
    ctx.globalAlpha = it.come
    ctx.beginPath()
    for (let x = west; x < east; x += 4) ctx.rect(x, high, 4, at(x + 2, rail) - high + 3)
    ctx.clip()
    const tall = (low + 8 - high) / tones.length
    for (const [n, tone] of tones.entries())
      d(tone, west, R(high + n * tall), east - west, Math.ceil(tall))
    if (dark) {
      disk('#fff3d0', 8170, high + 38, 9)
      disk(cream, 8170, high + 38, 7)
      for (let n = 0; n < 3; n++) {
        const x = west + ((n * 97 + (w.reduced ? 0 : t * 2)) % (east - west + 40)) - 20
        d('#f3f1e4', R(x), high + 34 + n * 21, 26, 4)
        d('#f3f1e4', R(x) + 6, high + 31 + n * 21, 13, 4)
      }
    } else {
      for (let n = 0; n < 60; n++)
        d(n % 5 ? '#8996c0' : cream, west + R(speck(n, 1) * 227), high + R(speck(n, 2) * 90))
      disk('#fff8da', 8166, high + 36, 9)
      disk(nights[2], 8170, high + 34, 8)
    }
    // Hills that have the same light.
    for (let x = west; x < east; x++) {
      const v = R(12 + 6 * Math.sin(x * 0.04) + 3 * Math.sin(x * 0.11))
      d(dark ? '#7fae8f' : '#1d2448', x, low - v, 1, v + 12)
      d(dark ? '#b7d49a' : '#39406f', x, low - v)
    }
    ctx.restore()
    if (dark) emit(ctx, it.x, high + 80, 96, undefined, 0.55 * it.come)
  },
}
const chair = {
  layer: 1,
  paint(it, b, w) {
    if (!w.found.has('road/farlamp')) return
    const { d } = b
    const [x, y] = [R(it.x), R(it.y) + 1]
    // It leans back a good way.
    for (let n = 0; n < 24; n++) {
      d(ink, x - 20 + (n >> 1), y - 25 + n, 6, 2)
      d(n % 6 < 3 ? '#c95f5f' : cream, x - 19 + (n >> 1), y - 25 + n, 4, 1)
    }
    d(ink, x - 9, y - 8, 24, 4)
    d(peach, x - 8, y - 7, 22, 1)
    d('#8a5262', x - 8, y - 6, 22, 1)
    for (const u of [-6, 10]) d(ink, x + u, y - 5, 3, 6)
    const opens = !w.reduced && near(w.hero, it.x, it.y, 60) ? 1 : 0
    for (const u of flowers) {
      const v = at(u, rail)
      d('#4a9392', u, v - 9, 1, 10)
      d('#4a9392', u - 2, v - 4, 2, 1)
      d('#8f7fc4', u - 2 - opens, v - 13, 5 + 2 * opens, 3)
      d('#e6dcff', u - 1, v - 14, 3, 4)
      emit(b.ctx, u, v - 12, 12, '#bca8ff', 0.6)
    }
  },
}

export const farlamp = [
  { kind: signal, id: 'farlamp', ...place, w: 16, h: 38 },
  { kind: card, id: 'signal-card', x: place.x - 2, y: place.y + 14, w: 14, h: 14 },
  { kind: other, id: 'other-half', x: 8092, y: at(8092, rail), w: 230, h: 150 },
  { kind: chair, id: 'other-chair', x: 8092, y: at(8092, rail), w: 40, h: 28 },
]
