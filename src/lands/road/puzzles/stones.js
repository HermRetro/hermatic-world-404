import { emit } from '../../../lighting/lights.js'
import { ink, plum, violet, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { prints } from '../texts.js'
import { sitting, wind } from '../winding.js'
import { at, between, foggy, near, night } from '../secrets/watch.js'

// 10. Eight milestones that never stood in the order of the road. The upper half of each number is on the stone today,
// the lower half on the same stone on the old page. Whoever sits down at them from the first to the eighth lights them.
const R = Math.round
const patience = 3
const wharf = 'Sunken Wharf'
const places = [[3060], [-560], [7560], [1720], [-2460], [5940], [8900], [1090, wharf]].map(
  ([x, trail]) => ({ x: +x, y: at(x, trail) }),
)

const figures = [
  ['..##..', '.###..', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..', '######'],
  ['.####.', '##..##', '....##', '....##', '...##.', '..##..', '.##...', '##....', '##....', '######'],
  ['.####.', '##..##', '....##', '....##', '...##.', '....##', '....##', '....##', '##..##', '.####.'],
  ['...##.', '..###.', '.#.##.', '##.##.', '##.##.', '######', '...##.', '...##.', '...##.', '...##.'],
  ['######', '##....', '##....', '##....', '#####.', '....##', '....##', '....##', '##..##', '.####.'],
  ['######', '##....', '##....', '##....', '#####.', '##..##', '##..##', '##..##', '##..##', '.####.'],
  ['######', '....##', '....##', '...##.', '...##.', '..##..', '..##..', '..##..', '..##..', '..##..'],
  ['.####.', '##..##', '##..##', '##..##', '.####.', '##..##', '##..##', '##..##', '##..##', '.####.'],
]
const block = (dark, mid, light) =>
  still(20, 30, (b) => {
    const { d } = b
    d(ink, 0, 26, 20, 4)
    for (let v = 0; v < 27; v++) {
      const half = v < 5 ? 4 + v : 9
      d(ink, 10 - half, v, 2 * half)
      if (v > 0 && half > 1) d(mid, 11 - half, v, 2 * half - 2)
      if (v > 5) d(dark, 15, v, 3)
    }
    d(light, 4, 2, 10, 1)
    d(light, 2, 6, 1, 18)
    for (let n = 0; n < 9; n++) d(dark, 3 + R(12 * speck(n, 1)), 5 + R(19 * speck(n, 2)), 2, 1)
  })
const now = block('#4c4a68', '#6d6a88', '#a29fb8')
const then = block('#38524c', '#5d7a68', '#d2dcae')

function figure({ d }, x, y, n, from, to, dark, light) {
  for (let v = from; v < to; v++)
    for (let u = 0; u < 6; u++) {
      if (figures[n][v][u] !== '#') continue
      d(dark, x - 6 + u * 2, y - 23 + v * 2, 2, 2)
      d(light, x - 6 + u * 2, y - 22 + v * 2, 2, 1)
    }
}

const all = (it) => it.land.things.find(({ kind }) => kind === whole)
const lit = (it) => it.land.kept.stones

const milestone = {
  touchedBy:{
    ink(it,w){ it.rubbed = w.time },
    lens(it,w){ if(it.n===lit(it)-1) it.caught=w.time }
  },
  reach: 16,
  sign: { x: 0, y: -36 },
  start: (it) => Object.assign(it, { sat: 0, blown: -9, caught: -9, rubbed:-9, turned: false }),
  // Burning, all eight of them are one road: sitting at one she can wind on to the next.
  prompt: (it, w) => (lit(it) === 8 && sitting(w) ? prints.windOn : null),
  use: (it, w, h) => wind(w, h, { land: 'road', ...places[(it.n + 1) % 8] }),
  step(it, w, dt) {
    const h = w.hero
    // In a fog at midnight the one behind her back says something else, until she sits down to it.
    const odd = foggy(w) && between(w, 23.5, 0.5) && (it.x - h.x) * h.dir < 0
    it.turned = odd && !h.sit
    const here = h.sit > 0 && near(h, it.x, it.y, 24, 14)
    const before = it.sat
    it.sat = here ? it.sat + dt : 0
    if (before >= patience || it.sat < patience || lit(it) === 8 || it.n < lit(it)) return
    if (it.n === lit(it)) light(it, w)
    else if (lit(it) > 0) {
      // Only the last one goes out, and it takes its time.
      const last = it.land.things.find((one) => one.kind === milestone && one.n === lit(it) - 1)
      last.blown = w.time
      it.blown = w.time
      it.land.kept.stones--
      w.noise('fizzle', it.x, it.y - 20)
    } else w.noise('stone', it.x, it.y - 20, { soft: true })
  },
  light: (it) => (it.n < lit(it) ? { x: it.x, y: it.y - 32, radius: 54, hot: true } : null),
  atop(it, b, w, t) {
    const { d, ctx } = b
    const [x, y] = [R(it.x), R(it.y) + 2]
    now(ctx, x, y)
    figure(b, x, y, it.turned ? (it.n + 1) % 8 : it.n, 0, 5, '#2b2747', '#8a87a4')
    // Whatever was under it is weathered away.
    for (let n = 0; n < 7; n++) d('#5b5876', x - 6 + ((n * 5) % 12), y - 12 + (n % 5) * 2, 3, 1)
    if(w.time-it.rubbed<9) figure(b,x,y,it.n,5,10,ink,cream)
    // It has been somewhere wet, where the last one still stands.
    if (it.n === 6) {
      d(ink, x + 4, y - 10, 6, 5)
      d('#d8d2c4', x + 5, y - 9, 4, 3)
      d(ink, x + 6, y - 9, 2, 1)
    }
    if (it.n === 7) for (let u = -8; u < 8; u += 3) d('#4a9392', x + u, y - 3 - (u & 3), 2, 4)
    if (it.n < lit(it)) flame(b, x, y - 28, w.reduced ? 0 : t + it.n)
    else if (w.time - it.blown < 1.6)
      for (let n = 0; n < 4; n++)
        d('#8b8aa8', x + (n % 2), y - 31 - n * 4 - R((w.time - it.blown) * 6), 2, 2)
    if (w.time - it.caught < 7) grass(it, b, w)
  },
}
function light(it, w) {
  it.land.kept.stones++
  it.caught = w.time
  w.noise('fire', it.x, it.y - 24)
  ring(w, it.land, it.x, it.y - 28, { from: 4, to: 34 })
  if (lit(it) < 8) return
  const whole = all(it)
  whole.night = w.sky.day()
  done(w, whole, { x: it.x, y: it.y - 28 })
}
function flame({ d, ctx }, x, y, t) {
  const beat = Math.floor(t * 8) % 3
  d('#a45658', x - 4, y - 3, 8, 4)
  d('#ed965b', x - 3, y - 7 + (beat === 1 ? 1 : 0), 6, 7)
  d(peach, x - 2, y - 9 + beat, 4, 8 - beat)
  d(cream, x - 1, y - 5, 2, 4)
  emit(ctx, x, y - 4, 54, undefined, 1)
}
// The grass lies down in a spiral, and its last turn runs off towards the next one.
function grass(it, b, w) {
  if (lit(it) > 7) return
  const age = w.time - it.caught
  const way = Math.sign(places[it.n + 1].x - it.x)
  const reach = (w.reduced ? 1 : Math.min(1, age / 2.5)) * 150
  b.ctx.globalAlpha = Math.min(1, 7 - age)
  for (let u = 10; u < reach; u += 4) {
    const x = R(it.x + way * u)
    const y = R(it.y - 8 * Math.max(0, 1 - u / 60) * Math.abs(Math.sin(u * 0.11)))
    b.d(u % 12 ? '#ed965b' : cream, x, y - 2, 4, 1)
    b.d(peach, x + way * 3, y - 3)
  }
  b.ctx.globalAlpha = 1
}
/** The same stone as it was: there the lower half has kept. */
const older = {
  layer: 1,
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y) + 2]
    then(b.ctx, x, y)
    for (let n = 0; n < 6; n++) b.d('#4b675c', x - 6 + ((n * 5) % 12), y - 22 + (n % 4) * 2, 3, 1)
    figure(b, x, y, it.n, 5, 10, '#1b2a2c', '#8da685')
  },
}

// ---- eight strokes, scratched where somebody has rested

const scratches = {
  layer: 1,
  paint(it, { d }) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 15, y - 11, 30, 12)
    d(ink, x - 12, y - 13, 24, 3)
    d(plum, x - 14, y - 10, 28, 10)
    d(violet, x - 11, y - 12, 22, 3)
    for (let n = 0; n < 8; n++) {
      const u = x - 11 + n * 3
      d(n < it.lit ? cream : ink, u, y - 7, 1, 5)
      if (n < it.lit) d('#ed965b', u - (n % 2), y - 9, 2, 2)
    }
  },
}

// ---- and that night

const walker = {
  always: true,
  start: (it, w) =>
    Object.assign(it, { night: null, x: null, over: w.found.has('on:road/stones-walked') }),
  step(it, w, dt) {
    if (it.over || lit(it) < 8 || !night(w)) return
    const h = w.hero
    if (it.at === undefined) {
      if (!near(h, h.x, at(h.x), 9, 60) || h.ride) return
      it.at = h.x - 430
      it.way = 1
    }
    // It comes past her, on her side of the lake for once, and does not stop.
    it.at += 46 * dt
    it.x = it.at
    it.y = at(it.at)
    if (it.at < h.x + 440) return
    it.over = true
    w.set(it.land, 'stones-walked', true, true)
  },
  paint(it, b, w, t) {
    if (it.over || it.at === undefined) return
    const x = R(it.at)
    const y = at(it.at) - 6
    const swing = w.reduced ? 0 : R(2 * Math.sin(t * 3))
    b.ctx.globalAlpha = 0.6
    b.d('#1b2140', x - 6, y - 32, 10, 32)
    b.d('#1b2140', x - 4, y - 39, 7, 8)
    b.d('#1b2140', x + 2, y - 26, 10, 3)
    b.ctx.globalAlpha = 1
    b.d(ink, x + 9 + swing, y - 23, 6, 9)
    b.d(peach, x + 10 + swing, y - 22, 4, 7)
    b.d(cream, x + 11 + swing, y - 20, 2, 3)
    emit(b.ctx, x + 12 + swing, y - 19, 78, undefined, 1.1)
  },
}
const whole = {}

export const stones = [
  { kind: whole, id: 'stones', x: 1090, y: 660, w: 8, h: 8, free: true },
  ...places.map((place, n) => ({
    kind: milestone,
    id: 'milestone-' + (n + 1),
    n,
    ...place,
    w: 20,
    h: 30,
  })),
  ...places.map((place, n) => ({
    kind: older,
    id: 'milestone-then-' + (n + 1),
    era: 'then',
    n,
    ...place,
    w: 20,
    h: 30,
  })),
  ...[-1632, 2752, 6262].map((x, n) => ({
    kind: scratches,
    id: 'strokes-' + (n + 1),
    lit: n + 1,
    x,
    y: at(x) + 1,
    w: 30,
    h: 14,
  })),
  { kind: walker, id: 'stones-lantern', x: 1090, y: at(1090), w: 12, h: 40, free: true },
]
