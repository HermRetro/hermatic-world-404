import { once, poses, stamp } from '../../kit/behind/marks.js'
import { alongOf } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'
import { foggy } from '../parts/sight.js'

// Between her and whoever is watching: reeds that part, a moth, and once in deep fog a grey trunk she passes that is
// not there any more when she looks back.
const R = Math.round
const S = Math.sin
const X = (col) => -8400 + col * 16
const [dark, edge, rim] = ['#0a1220', '#16262f', '#27443f']

// ---- reeds

const tuft = poses(
  60,
  190,
  ({ d, rnd }, n) => {
    for (let i = 0; i < 9; i++) {
      const x = -20 + i * 5 + rnd() * 3
      const tall = 70 + rnd() * 100
      const bend = (rnd() - 0.5) * 30
      for (let v = 0; v < tall; v++) {
        const u = x + bend * (v / tall) ** 2
        d(dark, u, -v, v < tall * 0.6 ? 4 : 2)
        if (v % 7 < 5 && i % 2) d(edge, u, -v)
      }
      if ((i + n) % 3) continue
      d(dark, x + bend - 2, -tall - 15, 6, 18)
      d(rim, x + bend - 2, -tall - 14, 1, 14)
      d(dark, x + bend, -tall - 22, 1, 8)
    }
  },
  188,
)
/** They stand from one place in the world to another and lean out of her way as she comes. */
const parting = (from, to, step = 34) => ({
  name: 'parting',
  start(it) {
    it.tufts = []
    for (let x = from; x < to; x += step)
      it.tufts.push({ x: x + speck(R(x), 1, 41) * 20, bend: 0, v: 0 })
  },
  step(it, w, dt) {
    const { x, vx } = w.hero
    for (const one of it.tufts) {
      const away = one.x - x
      const push = Math.max(0, 1 - Math.abs(away) / 95)
      // Away from her to both sides, and a little along with her.
      const goal = (away < 0 ? -1 : 1) * push * 46 + push * vx * 0.05
      one.v += ((goal - one.bend) * 60 - one.v * 11) * dt
      one.bend += one.v * dt
    }
  },
  hold(it, w) {
    for (const one of it.tufts) {
      const away = one.x - w.hero.x
      one.bend = (away < 0 ? -1 : 1) * Math.max(0, 1 - Math.abs(away) / 95) * 46
    }
  },
  paint(it, { ctx }, s) {
    const middle = (s.left + s.right) / 2
    for (const [n, one] of it.tufts.entries()) {
      // What is nearer than she is goes by faster than the ground.
      const x = middle + (one.x - s.w.hero.x) * 1.3 + one.bend
      if (x < s.left - 40 || x > s.right + 40) continue
      tuft(
        ctx,
        x + 2 * S(s.t * 0.8 + n),
        s.bottom + 74 + (n % 3) * 9 + Math.abs(one.bend) * 0.5,
        n % 4,
        n % 2 > 0,
      )
    }
  },
})

// ---- a moth

const wings = poses(
  40,
  30,
  (b, n) =>
    stamp(
      b,
      [
        [
          '..KK......KK..',
          '.KrrK....KrrK.',
          'KrrrrK..KrrrrK',
          'KrrwrrKKrrwrrK',
          '.KrrrrKKrrrrK.',
          '..KKrrKKrrKK..',
          '...KrKKKKrK...',
          '....K.KK.K....',
        ],
        [
          '.....KKKK.....',
          '....KrKKrK....',
          '....KrKKrK....',
          '....KwKKwK....',
          '....KrKKrK....',
          '.....KKKK.....',
          '......KK......',
        ],
      ][n],
      { K: dark, r: edge, w: '#5d6f5f' },
      -7,
      -4,
    ),
  15,
)
const moth = {
  name: 'moth',
  fade: 0.6,
  lasts: 8,
  begin(it, w) {
    it.side = speck(R(w.time), 2, 48) > 0.5 ? 1 : -1
  },
  hold() {},
  step(it) {
    if (it.age > 9) it.over = true
  },
  paint(it, { ctx }, s) {
    const u = s.w.reduced ? 0.3 : it.age / 9
    const x = (s.left + s.right) / 2 + it.side * (-380 + 760 * u + 40 * S(u * 23))
    const y = s.top + 110 + 60 * S(u * 9) + 22 * S(u * 41)
    ctx.save()
    ctx.translate(R(x), R(y))
    ctx.scale(3, 3)
    wings(ctx, 0, 0, Math.floor(it.age * 9) % 2 && !s.w.reduced ? 1 : 0)
    ctx.restore()
  },
}

// ---- a trunk

const grey = once(120, 380, ({ d, rnd }) => {
  for (let v = 0; v < 380; v++) {
    const half = 30 + 5 * S(v * 0.02) + 2 * S(v * 0.11)
    d('#25343f', 60 - half, v, 2 * half)
    d('#33454f', 60 - half, v, half * 0.8)
    d('#566a6d', 60 - half, v, 2)
    if (v % 57 < 3) d('#1b2a3a', 60 - half, v, 1.5 * half)
  }
  for (let n = 0; n < 60; n++) d('#1b2a3a', 34 + rnd() * 50, rnd() * 380, 2, 9 + rnd() * 20)
})
// It stands where she will be in a moment. Once she is past it and looks round, there is only fog.
const trunk = {
  name: 'trunk',
  fade: 1.2,
  lasts: 5,
  begin(it, w) {
    it.way = w.hero.dir
    it.at = alongOf(it, w) + it.way * (w.reduced ? 90 : 330)
  },
  hold() {},
  step(it, w) {
    const past = (w.hero.x - it.at) * it.way
    if ((past > 70 && w.hero.dir !== it.way) || past > 330 || past < -700) it.over = true
  },
  paint(it, { ctx }, s) {
    const x = (s.left + s.right) / 2 + (it.at - s.w.hero.x) * 1.3
    ctx.drawImage(grey(), R(x) - 60, R(s.top) - 8)
  },
}

const above = ['the hill', 'the reeds', 'the still water', 'the long water', 'the long pier']
export const before = [
  { act: parting(X(38), X(60)), id: 'parting-west', depth: -0.3, x: 0, rooms: ['the reeds'] },
  { act: parting(X(78), X(82)), id: 'parting-pond', depth: -0.3, x: 0, rooms: ['the still water'] },
  {
    act: moth,
    id: 'moth',
    depth: -0.3,
    rooms: above,
    comes: { hour: [19, 6], after: 14, chance: 0.4, rest: 90 },
  },
  {
    act: trunk,
    id: 'grey-trunk',
    depth: -0.3,
    rooms: above,
    comes: {
      when: (w, { land }) => foggy(land) && Math.abs(w.hero.vx) > 120,
      once: true,
      after: 6,
    },
  },
]
