import { emit } from '../../../lighting/lights.js'
import { ink, violet, rose, peach, cream } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { outline } from '../../kit/parts/instruments/index.js'
import { fires } from '../../fires.js'
import { at, between, eased, near, night, sits } from './watch.js'
import { mitten, trinket } from './trinket.js'

// The secrets of the snow and of the ridge: 22 a second bench, 25 a mitten, 32 every light she has lit.
const R = Math.round

// ---- 25

const thread = { x: 6832, y: at(6832) - 34 }
const frozen = {
  layer: 2,
  start: (it, w) => (it.melt = w.kept(it) ? 1 : 0),
  step(it, w, dt) {
    if (it.melt === 1 || !w.found.has('road/snow')) return
    const warm = w.gear.tools.stick.lit && near(w.hero, it.x, at(it.x), 26, 30)
    const before = it.melt
    it.melt = Math.max(it.melt, Math.min(1, it.melt + (warm ? dt / 2.2 : 0)))
    if (warm && w.ticks % 40 === 0) {
      w.noise('drip', it.x, it.y)
      w.puff({ x: it.x, y: it.y, count: 2, vy: 10, gravity: 200, colors: ['#bfe6f6', '#83bfe0'] })
    }
    if (before < 1 && it.melt === 1) {
      w.keep(it)
      w.set(it.land, 'mitten-free', true, true)
      w.noise('thaw', it.x, it.y)
    }
  },
  atop(it, b, w) {
    if (!w.found.has('road/snow') || it.melt === 1) return
    const { d, ctx } = b
    const [x, y] = [R(it.x), R(it.y) + 8]
    // Red in the blue wall, and a thread of the same that hangs out of it.
    ctx.globalAlpha = 0.55 + 0.45 * it.melt
    mitten(b, x, y)
    ctx.globalAlpha = 1
    for (let v = 0; v < 13; v++) d('#d9565c', x - 2 + R(Math.sin(v * 0.6)), y + v, 1, 1)
    const wall = R(9 * (1 - it.melt))
    for (let u = -wall; u <= wall; u += 3) d('#bfe6f6', x + u, y - 14 + ((u * 5) % 9), 1, 3)
  },
}
const pair = {
  layer: 1,
  // In the hut on the peak hangs the other one.
  paint: (it, b) => {
    b.d(ink, it.x - 1, it.y - 15, 3, 3)
    mitten(b, R(it.x), R(it.y))
  },
}

// ---- 22

const seat = { x: 9440, y: at(9440) }
const lines = [
  [
    [-17, -9],
    [17, -9],
    [17, -13],
    [-17, -13],
    [-17, -9],
  ],
  [
    [-13, -9],
    [-13, 2],
  ],
  [
    [13, -9],
    [13, -1],
  ],
  [
    [-16, -26],
    [16, -26],
    [16, -21],
    [-16, -21],
    [-16, -26],
  ],
  [
    [-14, -21],
    [-14, -13],
  ],
  [
    [14, -21],
    [14, -13],
  ],
]
const bench = {
  paint(it, b) {
    const { d } = b
    const [x, y] = [R(it.home.x), R(it.home.y)]
    for (const u of [-14, 13]) {
      d(ink, x + u - 1, y - 26, 4, 28)
      d(violet, x + u, y - 25, 2, 26)
    }
    for (const [v, tall] of [
      [-27, 7],
      [-14, 6],
    ]) {
      d(ink, x - 18, y + v, 37, tall)
      d(rose, x - 17, y + v + 1, 35, tall - 2)
      d(peach, x - 17, y + v + 1, 35, 1)
    }
  },
}
/** The night after somebody has poured the bench full, whoever it was for has been there. */
const warmth = {
  layer: 1,
  step(it, w) {
    // It takes a day in between.
    if (w.found.has('road/seat') && between(w, 8, 18)) w.set(it.land, 'seat-next', true, true)
  },
  light: (it, w) => (shows(it, w) ? { x: it.x + 8, y: it.y - 20, radius: 60 } : null),
  paint(it, b, w) {
    if (!shows(it, w)) return
    const [x, y] = [R(it.x) + 8, R(it.y) - 14]
    b.d(ink, x - 4, y - 11, 9, 11)
    b.d('#d2854d', x - 3, y - 10, 7, 9)
    b.d(cream, x - 1, y - 8, 3, 6)
    b.d(ink, x - 2, y - 14, 5, 1)
    b.d(ink, x - 3, y - 13, 1, 3)
    b.d(ink, x + 3, y - 13, 1, 3)
    emit(b.ctx, x, y - 5, 52, undefined, 0.9)
  },
}
const shows = (it, w) => night(w) && w.found.has('road/seat') && w.on(it.land, 'seat-next')

// ---- 32

const lookout = { x: 9470, y: at(9470) }
// The whole world, as small as it is from up here: 24 000 pixels in 420.
const place = ({ x, y }) => ({
  x: lookout.x - 150 + (x - 2400) / 57,
  y: lookout.y + 62 + Math.max(-34, Math.min(40, y / 62)),
})
const lights = {
  layer: -2,
  start: (it) => Object.assign(it, { sat: 0, shown: 0 }),
  step(it, w, dt) {
    const here = night(w) && sits(w.hero) && near(w.hero, it.x, it.y, 40, 20)
    it.sat = here ? it.sat + dt : 0
    it.shown = eased(it.shown, it.sat > 1.5, dt, 3)
    if (it.sat > 5) done(w, it, { y: it.y - 20 })
  },
  paint(it, b, w, t) {
    const { d, ctx } = b
    // One end of it is worn smooth.
    d(ink, it.x - 15, it.y - 10, 30, 5)
    d('#8a5262', it.x - 14, it.y - 9, 28, 3)
    d('#d8a58c', it.x - 11, it.y - 9, 11, 1)
    for (const u of [-11, 9]) d(ink, it.x + u, it.y - 5, 3, 6)
    if (!it.shown) return
    const lit = fires.filter(({ name }) => w.found.has(name))
    for (const [n, fire] of lit.entries()) {
      const own = Math.min(1, it.shown * 3 - (n / Math.max(1, lit.length)) * 2)
      if (own <= 0) continue
      const { x, y } = place(fire)
      ctx.globalAlpha = own
      const flickers = !w.reduced && (t * 3 + n) % 5 < 0.4
      d(flickers ? '#ffb066' : cream, x, y, 2, 2)
      d(peach, x - 1, y + 2, 4, 1)
      emit(ctx, x + 1, y + 1, 11, undefined, 0.8 * own)
      ctx.globalAlpha = 1
    }
  },
}

export const heightFinds = [
  { kind: frozen, id: 'mitten-ice', ...thread, w: 18, h: 18, free: true },
  trinket({
    id: 'mitten',
    draw: mitten,
    gives: 'item:mitten',
    when: 'mitten-free',
    x: thread.x,
    y: at(thread.x),
  }),
  { kind: pair, id: 'mitten-pair', x: 5085, y: 240, w: 12, h: 14, free: true },
  outline({
    id: 'seat',
    lines,
    ring: [0, -11],
    solid: [[-17, 18, -13]],
    becomes: bench,
    x: seat.x,
    y: seat.y,
  }),
  { kind: warmth, id: 'seat-warm', ...seat, w: 30, h: 30 },
  { kind: lights, id: 'lights', ...lookout, w: 30, h: 14 },
]
