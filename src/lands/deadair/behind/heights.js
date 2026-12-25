import { alongOf, behindOf, lift } from '../../kit/behind/stage.js'
import { toward } from '../../kit/numbers.js'
import { speck } from '../../kit/paint/raster.js'
import { noisy } from '../look/ghosts.js'
import { xOf, yOf } from '../places.js'
import { heard, lookOf, names } from './where.js'

// What stands and drifts round the upper rooms, where the reception comes from.
const R = Math.round
const S = Math.sin
const loud = new Set(['thud', 'crack', 'bell', 'pop', 'roar', 'applause', 'clang', 'boom'])

// A forest of aerials on the next ridge. Now and then all of them turn at once, as if somebody had spoken there.
// `n` says how far they are turned: 0 is edge on, 4 is broadside. They stay darker than the aerials one can reach.
const tree = noisy(96, 170, ({ d }, n) => {
  d(3, 46, 0, 4, 170)
  d(4, 46, 0, 2, 170)
  for (const [y, reach] of [
    [8, 26],
    [30, 44],
    [54, 34],
  ]) {
    const half = Math.max(3, (reach * n) / 4)
    d(4, 48 - half, y, half * 2, 3)
    for (let k = -3; k <= 3; k++)
      d(k % 2 ? 3 : 4, 48 + (half * k) / 3 - 1, y - 8 + Math.abs(k), 3, 18 - Math.abs(k) * 2)
  }
  for (let y = 90; y < 170; y += 16) d(3, 40, y, 16, 2)
})
const stands = [-330, -236, -150, -52, 44, 150, 226, 330]
const rests = 24
/** `floor` is the row of the floor they stand behind, where they end. */
const ridge = (name, x, floor, rooms) => ({
  on: 'ridge',
  x,
  y: yOf(floor + 1),
  rooms,
  act: {
    name,
    start(it) {
      Object.assign(it, { turn: 0.4, goal: 0.4, wait: 6, count: 0 })
    },
    hear(it, what, w) {
      if (loud.has(what)) this.swing(it, w)
    },
    swing(it, w) {
      if (Math.abs(it.goal - it.turn) > 0.02) return
      it.count++
      it.goal = (it.goal + 0.35 + 0.3 * speck(it.count, 3, 69)) % 1
      it.wait = rests + 14 * speck(it.count, 4, 69)
      heard(it, w, 'creak', { volume: 0.7 })
    },
    step(it, w, dt) {
      if ((it.wait -= dt) < 0) this.swing(it, w)
      it.turn = toward(it.turn, it.goal, dt * 0.16)
    },
    hold(it) {
      it.turn = 0.4
    },
    paint(it, { ctx }, { w, dy, left, right, top }) {
      const look = lookOf(it, w)
      const n = R(4 * Math.abs(S(it.turn * Math.PI)))
      ctx.save()
      ctx.beginPath()
      ctx.rect(left, top, right - left, yOf(floor) + 6 - dy - top)
      ctx.clip()
      for (const [k, u] of stands.entries())
        tree(ctx, it.homeX + u, it.homeY + 30 + 46 * speck(k, 1, 69), { n, look, dir: k % 2 ? -1 : 1 })
      ctx.restore()
    },
  },
})

// A balloon of the weather people. Something loud bursts it, and what it carried comes down on a small umbrella,
// always towards the same place in the mast.
const balloon = noisy(
  48,
  88,
  ({ d, disk, line }) => {
    disk(5, 24, 24, 22, 24)
    disk(7, 19, 19, 14, 15)
    disk(9, 15, 13, 5, 6)
    d(4, 21, 47, 6, 4)
    line(4, 24, 50, 24, 74, 2)
    d(8, 17, 74, 14, 12)
    d(3, 20, 77, 4, 4)
  },
  { small: true },
)
const umbrella = noisy(
  48,
  58,
  ({ d, line }) => {
    for (let y = 0; y < 16; y += 2)
      d(y < 6 ? 9 : 7, 24 - 23 * Math.sqrt(y / 16), y, 46 * Math.sqrt(y / 16) + 2, 2)
    for (const x of [2, 16, 32, 46]) line(4, x, 16, 24, 44, 2)
    d(8, 17, 44, 14, 12)
    d(3, 20, 47, 4, 4)
  },
  { small: true },
)
const niche = { x: xOf(135), y: yOf(44) }
const balloons = {
  on: 'air',
  rooms: [names.deck, names.aerials, names.store],
  comes: { after: 8, chance: 0.7, rest: 50 },
  act: {
    name: 'balloon',
    passes: true,
    begin(it, w) {
      // Away from the mast, which would hide it.
      it.way = w.hero.x < xOf(140) ? -1 : 1
      it.burst = 0
      const x = w.hero.x - it.way * (w.reduced ? -90 : 170)
      Object.assign(it, behindOf(it, w, { x, y: w.hero.y - 60 }))
    },
    hold() {},
    hear(it, what, w) {
      if (!loud.has(what) || it.burst) return
      it.burst = 0.01
      heard(it, w, 'pop', { volume: 0.8 })
    },
    step(it, w, dt) {
      if (!it.burst) {
        it.x += it.way * 17 * dt
        it.y -= 3 * dt
        it.over = Math.abs(it.x - alongOf(it, w) * it.layer.rate) > 420
        return
      }
      it.burst += dt
      const goal = behindOf(it, w, niche)
      it.x += Math.max(-14, Math.min(14, goal.x - it.x)) * dt + 8 * S(it.burst * 1.3) * dt
      it.y += 16 * dt
      it.over = it.burst > 16 || it.y > (w.hero.y - lift) * it.layer.rate + 260
    },
    paint(it, { ctx }, { w }) {
      const look = lookOf(it, w)
      if (it.burst > 0.5) umbrella(ctx, it.x, it.y + 40, { look })
      else if (!it.burst) balloon(ctx, it.x + 3 * S(it.age * 0.8), it.y + 44, { look })
    },
  },
}

// Seven moons hang from the roof of the store to dry, one for every night of the week. Tonight's is the full one.
const moon = noisy(44, 44, ({ disk, d }, n) => {
  disk(3, 22, 22, 20)
  const lit = n / 6
  for (let y = -20; y < 20; y += 2) {
    const half = Math.sqrt(400 - y * y)
    const from = half - 2 * half * lit
    d(8, 22 + from, 22 + y, half - from, 2)
  }
  if (n > 3)
    for (const [x, y, r] of [
      [28, 14, 4],
      [32, 28, 3],
      [24, 32, 2],
    ])
      disk(5, x, y, r)
})
const lengths = [74, 40, 96, 56, 112, 48, 82]
const drying = {
  on: 'near',
  x: xOf(100),
  y: yOf(4),
  rooms: names.store,
  act: {
    name: 'drying-moons',
    paint(it, b, { w, t }) {
      const look = lookOf(it, w)
      const tonight = w.sky.day() % 7
      for (const [n, long] of lengths.entries()) {
        const x = it.homeX + (n - 3) * 66
        const sway = 4 * S(t * 0.5 + n)
        for (let y = -90; y < long; y += 6)
          b.d(look === 'colour' ? '#55639a' : '#46568a', x + (sway * y) / long, it.homeY + y, 2, 4)
        moon(b.ctx, x + sway, it.homeY + long + 42, {
          n: 6 - Math.min(6, Math.abs(n - tonight) * 2),
          look,
        })
      }
    },
  },
}

export const heights = [
  ridge('ridge-deck', xOf(140), 16, [names.deck]),
  ridge('ridge-aerials', xOf(140), 36, [names.aerials]),
  balloons,
  drying,
]
