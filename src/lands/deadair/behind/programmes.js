import { alongOf, behindOf, lift } from '../../kit/behind/stage.js'
import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { speck } from '../../kit/paint/raster.js'
import { noisy } from '../look/ghosts.js'
import { sun } from '../look/far.js'
import { channel, heard, lookOf, onStrip, stood } from './where.js'

// Each programme has somebody of its own far back in its picture. They lie on the layer of their programme, so they
// are there exactly while it is on.
const S = Math.sin

// The Weather. The sun is as large as a house, and after a while it opens an eye.
const eye = noisy(112, 60, ({ disk, d }, n) => {
  const open = [2, 8, 18, 27][n]
  disk(1, 56, 30, 54, open + 4)
  disk(9, 56, 30, 50, open)
  // The heavy lid.
  if (n < 3)
    for (let x = 6; x < 106; x += 4) d(4, x, 30 - open * Math.sqrt(1 - ((x - 56) / 52) ** 2) - 3, 4, 4)
})
const pupil = noisy(28, 36, ({ disk }) => {
  disk(3, 14, 18, 13, 17)
  disk(1, 14, 18, 8, 12)
  disk(9, 10, 11, 3, 4)
})
export const sunEye = {
  on: 'map',
  act: {
    name: 'sun-eye',
    passes: true,
    start(it) {
      it.open = 0
    },
    step(it, w, dt) {
      const before = it.open
      // It does not look while somebody reads the weather before it.
      const read = it.land.state.behind.far.some((one) => one.act.name === 'announcer' && one.shown > 0)
      const calm = stood(it, w) > 1 && !read
      it.open = toward(it.open, calm && stood(it, w) > 7 ? 1 : 0, dt * (calm ? 0.45 : 1.6))
      Object.assign(it, onStrip(it, w, sun))
      if (before < 0.5 && it.open >= 0.5) heard(it, w, 'great-breath', { volume: 0.4 })
    },
    hold(it, w, dt) {
      this.step(it, w, dt)
    },
    paint(it, { ctx }, { w }) {
      if (it.open < 0.05) return
      const n = Math.min(3, Math.floor(it.open * 4))
      const look = lookOf(it, w)
      eye(ctx, it.x, it.y + 30, { n, look })
      if (n < 2) return
      const u = Math.max(-26, Math.min(26, (alongOf(it, w) * it.layer.rate - it.x) * 0.15))
      const v = Math.max(-5, Math.min(7, ((w.hero.y - lift) * it.layer.rate - it.y) * 0.1))
      ctx.save()
      ctx.beginPath()
      ctx.rect(it.x - 56, it.y - (n === 3 ? 24 : 15), 112, n === 3 ? 48 : 30)
      ctx.clip()
      pupil(ctx, it.x + u, it.y + v + 18, { look })
      ctx.restore()
    },
  },
}

// The Serial. In one of the windows across the street somebody does what she does, half a second later. Whenever
// she has turned her back on them for a while, they stand one window nearer.
const late = 0.5
const [stand, walk, jump, sit] = [0, 1, 3, 4]
const neighbour = noisy(
  36,
  60,
  ({ d, disk, line }, n) => {
    const low = n === sit ? 14 : 0
    if (n === sit) line(8, 14, 54, 30, 56, 6)
    else if (n === jump) {
      line(8, 15, 42, 9, 52, 4)
      line(8, 20, 42, 25, 50, 4)
    } else {
      const step = [2, 8, -6][n]
      line(8, 16, 42, 16 - step, 58, 4)
      line(8, 20, 42, 20 + step, 58, 4)
    }
    // Her coat, her white face and her hair, as far as one can tell from here.
    d(8, 10, 22 + low, 16, 24)
    d(2, 17, 26 + low, 3, 18)
    disk(2, 18, 12 + low, 13, 12)
    disk(8, 21, 14 + low, 7, 8)
    d(2, 20, 12 + low, 2, 4)
    d(2, 25, 12 + low, 2, 4)
    if (n === jump) for (const x of [6, 28]) d(8, x, 14, 4, 12)
  },
  { small: true },
)
// The frame of a window with light in it.
const frame = noisy(
  52,
  72,
  ({ d }) => {
    d(6, 2, 0, 48, 3)
    d(2, 2, 3, 48, 2)
    for (const x of [2, 47]) d(6, x, 0, 3, 66)
    d(7, 0, 66, 52, 4)
  },
  { small: true, seed: 3 },
)
const windows = Array.from({ length: 75 }, (_, k) => {
  const [n, i, j] = [Math.floor(k / 15), Math.floor(k / 5) % 3, k % 5]
  return [n * 256 + 42 + i * 58 + 20, -640 + 24 + j * 128 + 64, speck(n * 3 + i, j, 64)]
}).filter(([, , lamp]) => lamp >= 0.4)

function choose(it, w, close) {
  const middle = [alongOf(it, w) * it.layer.rate, (w.hero.y - lift) * it.layer.rate]
  const { dir } = w.hero
  let best = null
  for (const [x, y] of windows) {
    const at = onStrip(it, w, [x, y])
    const [u, v] = [(at.x - middle[0]) * dir, at.y - middle[1]]
    // Never where she looks, or it would be no surprise, and never over her.
    const far = Math.abs(Math.hypot(u, v) - close)
    if (u > -36 || Math.abs(v) > 150) continue
    if (!best || far < best.far) best = { ...at, far }
  }
  if (best) Object.assign(it, { x: best.x, y: best.y, close })
}
const poseOf = (h) =>
  h.sit ? sit : !h.ground ? jump : Math.abs(h.vx) > 20 ? walk + (Math.floor(h.x / 18) & 1) : stand
export const copy = {
  on: 'street',
  act: {
    name: 'neighbour',
    passes: true,
    start(it) {
      Object.assign(it, { past: [], pose: stand, dir: 1, close: 0, turned: 0 })
    },
    step(it, w, dt) {
      const h = w.hero
      const away = Math.abs(it.x - alongOf(it, w) * it.layer.rate) > 330 || !it.close
      if (away || Math.abs(it.y - (h.y - lift) * it.layer.rate) > 240) choose(it, w, 220)
      // It has to be out of the corner of her eye, and it takes its time.
      const back = (it.x - alongOf(it, w) * it.layer.rate) * h.dir < 0
      it.turned = back && !h.sit ? it.turned + dt : 0
      if (it.turned > 6 && it.close > 90) {
        choose(it, w, it.close - 58)
        it.turned = 0
        heard(it, w, 'curtain', { volume: 0.5 })
      }
      if (w.ticks % 6) return
      it.past.push([poseOf(h), h.dir])
      if (it.past.length > late * 20) [it.pose, it.dir] = it.past.shift()
    },
    paint(it, b, { w }) {
      if (!it.close) return
      const look = lookOf(it, w)
      // Their window is lit, but only a little.
      b.d('#5a4555', it.x - 20, it.y - 64, 40, 64)
      frame(b.ctx, it.x, it.y + 5, { look })
      const up = it.pose === jump ? 8 : 0
      neighbour(b.ctx, it.x, it.y - up, { n: it.pose, dir: it.dir, look })
    },
  },
}

// Nature. Whoever sits down for a while is looked at from above.
const neck = noisy(176, 372, ({ d, disk, line }) => {
  let last = [150, 0]
  for (let n = 1; n <= 40; n++) {
    const a = n / 40
    const at = [150 - 34 * S(a * 2.6) - 30 * a, 300 * a]
    line(4, last[0], last[1], at[0], at[1], 46 - 14 * a)
    line(7, last[0] - 10, last[1], at[0] - 9 + 4 * a, at[1], 12)
    last = at
  }
  // The mane hangs in strands of grass.
  for (let n = 0; n < 34; n++) {
    const a = n / 34
    const x = 170 - 34 * S(a * 2.6) - 34 * a
    line(n % 3 ? 2 : 6, x, 300 * a, x + 6 - (n % 5), 300 * a + 26 + (n % 7) * 3, 3)
  }
  disk(5, 100, 312, 36, 26)
  disk(6, 66, 330, 40, 20)
  disk(7, 60, 324, 34, 12)
  disk(6, 34, 336, 26, 17)
  disk(1, 20, 332, 4, 5)
  line(2, 16, 346, 62, 346, 3)
  // One eye with a long lash, half shut.
  disk(9, 88, 308, 10, 8)
  disk(1, 87, 310, 6, 6)
  d(3, 78, 299, 21, 5)
  line(1, 78, 304, 68, 309, 2)
  // An ear like a leaf, turned to her.
  for (let y = 0; y < 24; y += 2) d(6, 118 + y * 0.9, 294 - y * 0.6, 16 - y * 0.5, 4)
})
export const looksDown = {
  on: 'moor',
  comes: { when: (w) => w.hero.sit > 3, rest: 45 },
  act: {
    name: 'looks-down',
    large: true,
    passes: true,
    fade: 0.4,
    begin(it, w) {
      it.down = w.reduced ? 1 : 0
      it.side = -w.hero.dir
      Object.assign(it, behindOf(it, w, { x: w.hero.x + w.hero.dir * 64, y: w.hero.y + 18 }))
    },
    hold(it, w) {
      if (!w.hero.sit) it.over = true
    },
    step(it, w, dt) {
      const before = it.down
      it.down = toward(it.down, w.hero.sit ? 1 : 0, dt / (w.hero.sit ? 4 : 1.6))
      if (before < 1 && it.down === 1) heard(it, w, 'great-breath', { volume: 0.7 })
      if (!w.hero.sit && it.down === 0) it.over = true
    },
    paint(it, { ctx }, { w, t }) {
      const breath = w.reduced ? 0 : 3 * S(t * 0.9)
      const y = it.y - (1 - smooth(it.down)) * 380 + breath
      neck(ctx, it.x, y, { dir: it.side > 0 ? -1 : 1, look: lookOf(it, w) })
    },
  },
}

// The Quiz. A lamp looks for her on the curtain, and when it has her there is applause from somewhere.
// Only its rim, or whoever sits before it would melt into the light.
const beam = noisy(132, 132, ({ disk }) => {
  disk(4, 66, 66, 66)
  disk(0, 66, 66, 60)
})
const searches = 46
export const lamp = {
  on: 'curtain',
  act: {
    name: 'lamp',
    passes: true,
    start(it) {
      it.found = 0
    },
    step(it, w, dt) {
      const { rate } = it.layer
      const still = stood(it, w) > 1.5
      const goal = still
        ? { x: alongOf(it, w) * rate, y: (w.hero.y - lift) * rate + 20 }
        : {
            x: alongOf(it, w) * rate + 210 * S(w.time * 0.21),
            y: (w.hero.y - lift) * rate - 40 + 70 * S(w.time * 0.33),
          }
      const [u, v] = [goal.x - it.x, goal.y - it.y]
      const gap = Math.hypot(u, v)
      if (gap > 700) Object.assign(it, goal)
      const go = Math.min(1, ((still ? 90 : searches) * dt) / Math.max(1, gap))
      it.x += u * go
      it.y += v * go
      const has = still && gap < 6
      if (has && it.found === 0) heard(it, w, 'applause', { volume: 0.45 })
      it.found = has ? 1 : stood(it, w) < 0.3 ? 0 : it.found
    },
    hold(it, w) {
      Object.assign(it, {
        x: alongOf(it, w) * it.layer.rate + 150,
        y: (w.hero.y - lift) * it.layer.rate - 50,
      })
    },
    paint(it, { ctx }, { w }) {
      beam(ctx, it.x, it.y + 66, { look: lookOf(it, w) })
    },
  },
}

// The fifth channel. Far down there is one lit window. Whoever sits sees it go out, and then it says something:
// two short, one long.
const sign = [
  [1.2, 1.5],
  [2, 2.3],
  [2.8, 4.4],
]
export const farWindow = {
  on: 'night',
  act: {
    name: 'far-window',
    passes: true,
    start(it) {
      it.dir = 1
      it.dark = 0
    },
    step(it, w, dt) {
      // Only its own programme has it, and the snow round it is away as long.
      it.clears = channel(it) === 5 ? 15 : 0
      it.dark = w.hero.sit > 1 ? it.dark + dt : 0
      if (it.dark > 9) it.dark = 0.01
      const lit = !it.dark || w.reduced || sign.some(([from, to]) => it.dark > from && it.dark < to)
      it.lit = lit
      const at = onStrip(it, w, [470, -110])
      Object.assign(it, { x: at.x, y: at.y })
    },
    hold(it, w, dt) {
      this.step(it, w, dt)
    },
    paint(it, { d }, s) {
      d('#0b0f22', it.x - 8, it.y - 13, 22, 19)
      d('#38426e', it.x - 3, it.y - 11, 12, 15)
      d(it.lit ? '#ffcc87' : '#11172f', it.x - 2, it.y - 10, 10, 13)
      d('#38426e', it.x + 2, it.y - 10, 2, 13)
      d('#38426e', it.x - 2, it.y - 5, 10, 1)
      if (it.lit) s.shine(it.x + 3, it.y - 4, 34, '#ffb066', 0.5)
    },
  },
}
