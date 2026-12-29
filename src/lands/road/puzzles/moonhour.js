import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { ink, plum, violet, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { prints } from '../texts.js'
import { at, clear, near } from '../secrets/watch.js'

// 7. The sundial of the ruins goes by the moon as well. On a clear night its shadow moves over five stones in the road,
// and touches three of them at nine, at eleven and at one. The other two belong to the sun and will have none of it.
const R = Math.round
const dial = 3210
// The dial has a cellar of its own right below it. These steps go down beside the road, a little before.
const hatch = 3092
const stonesAt = [
  { x: 3130 },
  { x: 3170, hour: 25, bit: 4 },
  { x: 3250, hour: 23, bit: 2 },
  { x: 3290, hour: 21, bit: 1 },
  { x: 3345 },
]
const [first, last] = [20, 26]
// The shadow stands for a while on each of them, and hurries in between.
const way = [
  [20, 3312],
  [20.5, 3290],
  [21.5, 3290],
  [22.5, 3250],
  [23.5, 3250],
  [24.5, 3170],
  [25.5, 3170],
  [26, 3150],
]
const late = (w) => (w.hour() < 12 ? w.hour() + 24 : w.hour())
export function shadowAt(hour) {
  if (hour < first || hour > last) return null
  const n = way.findIndex(([to]) => to >= hour)
  if (!n) return way[0][1]
  const [[a, x], [b, y]] = [way[n - 1], way[n]]
  return x + ((y - x) * (hour - a)) / (b - a)
}

const slab = still(26, 8, (b) => {
  const { d } = b
  d(ink, 0, 0, 26, 8)
  d(violet, 1, 1, 24, 5)
  d('#8b8aa8', 1, 1, 24, 1)
  d(plum, 1, 6, 24, 1)
})
const stone = {
  layer: 1,
  touchedBy:{
    key(it,w) {
      const whole=it.land.things.find(({kind})=>kind===under)
      if(!w.kept(whole)) press(it,w,whole)
    },
    lens(it,w){ it.shone = w.time }
  },
  start: (it) => Object.assign(it, { shone:-9, air: false, sprung: -9, fell: -9 }),
  step(it, w) {
    const h = w.hero
    const whole = it.land.things.find(({ kind }) => kind === under)
    if (!h.ground) it.air ||= h.vy < -60
    if (!h.ground || !it.air) return
    it.air = false
    if (w.kept(whole) || !near(h, it.x, it.y, 13, 8)) return
    // Until the race is loaded this slab is under the winch. Jumping to
    // load it must never erase a moon already pressed on another night.
    if(it.x === 3130 && w.game?.errands.has('race-chain') && !w.game.errands.has('race-weight')) return
    press(it, w, whole)
  },
  atop(it, b, w) {
    const whole = it.land.things.find(({ kind }) => kind === under)
    const down = w.kept(whole) || !!(it.land.kept.moon & it.bit)
    const jumps = w.time - it.sprung < 0.3 && !w.reduced ? 3 : 0
    const y = R(it.y) + 5 - jumps + (down ? 3 : 0)
    slab(b.ctx, it.x, y)
    if (!it.bit) return
    // A very small moon, worn nearly away. It is sharp again once the other dial has been set.
    const sharp = w.on(null, 'undercroft/sundial') || down || w.time-it.shone<6
    const [x, v] = [R(it.x), y - 5]
    b.d(sharp ? cream : '#76739a', x - 2, v - 1, 4, 1)
    b.d(sharp ? cream : '#76739a', x - 3, v, 3, 2)
    if (sharp) b.d(cream, x - 2, v + 2, 4, 1)
    if (down) emit(b.ctx, x, v, 22, cool, 0.7)
  },
}
function press(it, w, whole) {
  const { kept } = it.land
  const hour = late(w)
  const right = it.bit && clear(w) && Math.abs(hour - it.hour) <= 0.5
  if (kept.moon & it.bit) return
  if (right) {
    kept.moon |= it.bit
    w.noise('stone', it.x, it.y)
    w.noise('crystal', it.x, it.y, { note: [0, 1, 2, 2, 4][it.bit] })
    if (kept.moon === 7) done(w, whole, { x: hatch, y: at(hatch) - 10 })
    return
  }
  it.sprung = w.time
  w.noise('settle', it.x, it.y)
  if (it.bit || !kept.moon) return
  // A stone of the sun takes everybody else with it.
  kept.moon = 0
  for (const one of it.land.things) if (one.kind === stone) one.sprung = w.time
  w.noise('thud', it.x, it.y, { soft: true })
}

// ---- the shadow of the moon, and what lies under the dial

const under = {
  reach: 13,
  layer: 0,
  sign: { x: 0, y: -40 },
  start: (it, w) => Object.assign(it, { open: w.kept(it) ? 1 : 0, looks: -99 }),
  prompt: (it, w) => (it.open === 1 && w.time - it.looks > 7 ? prints.look : null),
  use(it, w) {
    it.looks = w.time
    w.noise('great-breath', it.x, it.y, { soft: true })
    return 'operate'
  },
  step(it, w, dt) {
    if (w.kept(it)) it.open = Math.min(1, it.open + dt / 1.5)
  },
  light: (it) => (it.open === 1 ? { x: it.x, y: it.y - 6, radius: 46 } : null),
  atop(it, b, w, t) {
    const { d, ctx } = b
    const shadow = clear(w) ? shadowAt(late(w)) : null
    if (shadow !== null) {
      ctx.globalAlpha = 0.5
      const to = R(shadow)
      const step = Math.sign(to - dial) || 1
      for (let x = dial; x !== to; x += step) d('#0d1230', x, at(x) + 1, 1, 3)
      d('#0d1230', to - 6, at(to), 13, 5)
      ctx.globalAlpha = 1
      d('#a9d0e4', to - 7, at(to) - 1, 2, 1)
      d('#a9d0e4', to + 6, at(to) - 1, 2, 1)
    }
    if (!it.open) return
    // Steps, a rail, and warm light from a long way below.
    const [x, y] = [R(it.x), R(it.y)]
    const half = R(17 * (w.reduced ? 1 : it.open))
    d(ink, x - half - 1, y, 2 * half + 2, 20)
    d('#1b1836', x - half, y + 1, 2 * half, 18)
    for (let n = 0; n < 4; n++)
      d(n ? plum : violet, x - half, y + 2 + n * 4, R((2 * half * (4 - n)) / 5), 3)
    for (const side of [-1, 1]) d('#a45658', x + side * half, y - 11, 2, 12)
    d('#d48a59', x - half, y - 11, 2 * half + 2, 1)
    emit(ctx, x + 6, y + 12, 46, undefined, 0.9 * it.open)
    const age = w.time - it.looks
    if (age < 6) below(b, x, y - 74, w, t, Math.min(1, age * 2, (6 - age) * 2))
  },
}
/** The Round Room as it looks from its balcony: rings in the floor, a ring of niches, a lamp. */
function below({ d, disk, ctx }, x, y, w, t, u) {
  ctx.globalAlpha = u
  disk(ink, x, y, 37, 27)
  disk('#2b2747', x, y, 35, 25)
  for (const [r, tone] of /** @type {[number, string][]} */ ([
    [30, '#4a3f68'],
    [23, '#5f5480'],
    [15, '#7a6a90'],
    [7, '#a08aa0'],
  ]))
    disk(tone, x, y + 6, r, R(r * 0.42))
  for (let n = 0; n < 7; n++) {
    d(ink, x - 28 + n * 9, y - 12 - R(4 * Math.sin((n / 6) * Math.PI)), 5, 9)
    d(n % 3 === 1 ? peach : '#3a3656', x - 27 + n * 9, y - 11 - R(4 * Math.sin((n / 6) * Math.PI)), 3, 7)
  }
  const a = w.reduced ? 0.6 : t * 0.4
  d(cream, x + 12 * Math.cos(a), y + 6 + 5 * Math.sin(a), 2, 2)
  ctx.globalAlpha = 1
  emit(ctx, x, y, 60, undefined, 0.6 * u)
}

export const moonhour = [
  { kind: under, id: 'moonhour', x: hatch, y: at(hatch), w: 30, h: 40 },
  ...stonesAt.map((one, n) => ({
    kind: stone,
    id: 'moon-stone-' + n,
    ...one,
    y: at(one.x),
    w: 26,
    h: 10,
  })),
]
