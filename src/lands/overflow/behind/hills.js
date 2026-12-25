import { halo, once } from '../../kit/behind/marks.js'
import { frontOf, groundAt, sound } from '../../kit/behind/stage.js'

// What goes on in the hills that are heaps. The large things in them do what they always did, only slowly:
// the clock has hands, the kettle is nearly boiling, and one heap is a town.
const R = Math.round
const rim = '#a08cae'

/** The place of one of the large things a layer of heaps is made of, the one nearest to `x`. */
function spotOf({ art, y, rate }, name, x) {
  const spot = art.spots.find((one) => one.name === name)
  const round = Math.round((x - spot.x) / art.period) * art.period
  return { ...spot, x: spot.x + round, y: y * rate + spot.y }
}

const shortest = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/**
 * The hands of the great clock. They do not tell the time. Both are always on their way to where she is, the
 * long one a little ahead, and once she sits they lie over each other and point at her.
 */
export const hands = (more) => ({
  act: {
    name: 'hands',
    start(it) {
      const { x, y, size } = spotOf(it.layer, 'clock', it.x)
      Object.assign(it, { x, y, size, long: 1, short: 2.2 })
    },
    hold(it, w) {
      this.step(it, w, 9)
    },
    step(it, w, dt) {
      const at = frontOf(it, w)
      const goal = Math.atan2(w.hero.y - 20 - at.y, w.hero.x - at.x)
      const sits = w.quiet >= 1
      const turn = (from, to, pace) => from + Math.max(-pace, Math.min(pace, shortest(to - from)))
      const was = Math.floor(it.long / 0.13)
      it.long = turn(it.long, goal + (sits ? 0 : 0.9), (sits ? 0.5 : 0.16) * dt)
      it.short = turn(it.short, goal - (sits ? 0 : 0.7), (sits ? 0.4 : 0.05) * dt)
      if (it.near && Math.floor(it.long / 0.13) !== was) sound(it, w, 'tick', { volume: 0.35, note: -5 })
    },
    paint(it, b) {
      const { x, y, size } = it
      b.disk('#2f386a', x, y, size * 0.4)
      for (let n = 0; n < 12; n++) {
        const [c, s] = [Math.cos((n * Math.PI) / 6), Math.sin((n * Math.PI) / 6)]
        const wide = n % 3 ? 2 : 4
        b.d('#6a679a', x + 0.36 * size * c - wide / 2, y + 0.36 * size * s - wide / 2, wide, wide)
      }
      for (const [angle, long, wide] of [
        [it.short, 0.2, 5],
        [it.long, 0.32, 3],
      ]) {
        const [c, s] = [Math.cos(angle), Math.sin(angle)]
        const from = [x - 8 * c, y - 8 * s]
        b.line(
          '#7d79ac',
          from[0] - 1,
          from[1] - 1,
          x + long * size * c - 1,
          y + long * size * s - 1,
          wide,
        )
      }
      b.disk('#6a679a', x, y, 5)
    },
  },
  ...more,
})

/** The kettle as large as a house. It comes to the boil when somebody has time, and then it thinks better of it. */
export const boil = (more) => ({
  act: {
    name: 'boil',
    start(it) {
      Object.assign(it, spotOf(it.layer, 'kettle', it.x), { heat: 0, sings: 0 })
    },
    hold(it, w) {
      it.heat = w.quiet >= 1 ? 1 : 0
    },
    step(it, w, dt) {
      it.heat = Math.max(0, Math.min(1, it.heat + (w.quiet >= 1 ? dt / 6 : -dt / 2)))
      const lid = it.heat > 0.7 && it.near ? Math.floor(w.time * 2.6) : 0
      if (lid && lid !== it.sings && lid % 5 < 2) sound(it, w, 'kettle', { volume: 0.25 })
      it.sings = lid
    },
    paint(it, b, s) {
      const { x, y, size } = it
      if (it.heat < 0.1) return
      const many = 3 + R(it.heat * 9)
      for (let n = 0; n < many; n++) {
        const up = (s.t * 0.16 + n / many) % 1
        const wide = 3 + up * 13
        const u = x + size * 0.5 + 12 * up + 7 * Math.sin(up * 6 + n * 2.1)
        b.disk(
          up < 0.5 ? '#b8a2bd' : '#9a86ac',
          u,
          y - size * 0.2 - up * (40 + 60 * it.heat),
          wide,
          wide * 0.7,
        )
      }
      // The lid is not quite on any more.
      if (it.heat < 0.7) return
      const hop = s.t ? Math.floor(s.t * 2.6) % 5 < 2 : 1
      if (hop) b.d(rim, x - size * 0.17, y - size * 0.27, size * 0.34, 2)
    },
  },
  ...more,
})

// Houses of the town: from the left, how wide, how high.
const town = [
  [-92, 22, 18],
  [-66, 15, 34],
  [-48, 24, 22],
  [-20, 14, 48],
  [-3, 25, 25],
  [26, 16, 37],
  [45, 23, 19],
  [72, 15, 28],
]
/** Eight houses without a light. `lit(w)` says how many have one again; with all of them a chimney smokes. */
export const settlement = ({ lit, ...more }) => ({
  act: {
    name: 'settlement',
    paint(it, b, s) {
      const many = lit(s.w)
      const foot = R(it.y)
      for (const [n, [u, w, h]] of town.entries()) {
        const x = R(it.x) + u
        const y = R(groundAt(it, x)) - h + 8
        b.d('#4a4a7c', x, y, w, h + 6)
        b.d('#3e4071', x + R(w * 0.6), y, R(w * 0.4), h + 6)
        for (let v = 0; v < w / 2 + 2; v++) {
          b.d('#3e4071', x - 2 + v, y - 1 - v, w + 4 - 2 * v, 1)
          b.d(rim, x - 2 + v, y - 1 - v)
        }
        const pane = [x + 4 + (n % 2) * 3, y + 7]
        if (n < many) {
          halo(b.ctx, pane[0] + 2, pane[1] + 2, 8, '#ffcc87')
          b.d('#fff3bb', ...pane, 4, 5)
        } else b.d('#34356a', ...pane, 4, 5)
      }
      if (many < town.length) return
      for (let n = 0; n < 6; n++) {
        const up = (s.t * 0.12 + n / 6) % 1
        b.d('#b8a2bd', R(it.x) - 6 + 6 * Math.sin(up * 5 + n), foot - 50 - up * 46, 4 - R(up * 2), 3)
      }
    },
  },
  ...more,
})

const [wide, tall] = [22, 40]
const [falls, stands, open, looks, shuts] = [3.4, 5.4, 6.4, 11, 12]

const leaf = once(wide, tall, (b) => {
  b.d('#2a2650', 0, 0, wide, tall)
  b.d('#9f514b', 1, 1, wide - 2, tall - 2)
  b.d('#bf7161', 1, 1, wide - 2, 1)
  b.d('#bf7161', 1, 1, 1, tall - 2)
  for (const v of [5, 22]) b.d('#7a4055', 5, v, wide - 10, 13)
  b.d('#ffcc87', wide - 5, 20, 2, 2)
})

/**
 * A small door comes down in the far heaps, all by itself. It lands upright. After a moment it opens, somebody
 * puts out a head, looks round, looks to the left for rather a long time, and shuts it. It stands there from then on.
 */
export const arrival = (more) => ({
  act: {
    name: 'arrival',
    lasts: 14,
    start(it, w) {
      it.stands = w.kept(it)
    },
    begin(it) {
      it.stands = it.told = false
    },
    // Without motion it is simply there, open, and then shut.
    hold(it) {
      it.age = Math.max(it.age, stands)
      if (it.age >= shuts) it.stands = true
    },
    step(it, w) {
      if (it.age >= falls && !it.told) {
        it.told = true
        sound(it, w, 'thud', { volume: 0.7 })
      }
      for (const at of [stands, shuts])
        if (it.age >= at && it.age - 1 / 120 < at)
          sound(it, w, at === stands ? 'creak' : 'door', { volume: 0.6 })
      if (it.age >= shuts) it.stands = true
      if (it.age > shuts + 2) it.over = true
    },
    stay(it, b) {
      if (it.stands) b.ctx.drawImage(leaf(), R(it.x) - wide / 2, R(it.y) - tall + 2)
    },
    paint(it, b, s) {
      if (it.stands) return
      const x = R(it.x) - wide / 2
      const foot = R(it.y) + 2
      const left = Math.max(0, falls - it.age)
      const y = foot - tall - R(300 * left + 8 * left * left)
      const wag = left > 0.2 ? R(3 * Math.sin(it.age * 3)) : 0
      if (it.age < stands) {
        b.ctx.drawImage(leaf(), x + wag, y)
        // What it stirs up comes slowly and goes slowly.
        const since = it.age - falls
        if (since > 0 && since < 1.6)
          for (let n = 0; n < 8; n++)
            b.d(
              '#a08cae',
              it.x + (n - 3.5) * (4 + since * 9),
              foot - 3 - since * (6 + (n % 3) * 4),
              4,
              3,
            )
        return
      }
      const wider = Math.min(1, (it.age - stands) / (open - stands), Math.max(0, (shuts - it.age) / 0.5))
      b.d('#2a2650', x, y, wide, tall)
      b.d('#ffcc87', x + 1, y + 1, wide - 2, tall - 2)
      b.d('#fff3bb', x + 4, y + 6, wide - 8, tall - 12)
      if (it.age > open && it.age < shuts - 0.4) {
        // Straight ahead, then over there, for as long as it takes.
        const way = it.age < open + 1.4 ? 0 : it.age < looks ? -3 : 0
        const lean = it.age < open + 0.3 ? 4 : 0
        b.d('#2a2650', x + 6 + lean, y + 16, 9, tall - 17)
        b.d('#2a2650', x + 5 + lean + way, y + 9, 10, 9)
        b.d('#f0b48e', x + 7 + lean + way, y + 11, 6, 6)
        b.d('#2a2650', x + 8 + lean + way + (way < 0 ? -1 : 1), y + 13, 1, 2)
        b.d('#2a2650', x + 11 + lean + way + (way < 0 ? -1 : 1), y + 13, 1, 2)
      }
      const shown = R((wide - 2) * (1 - 0.86 * wider))
      b.ctx.drawImage(leaf(), 0, 0, wide, tall, x + wide - shown, y, shown, tall)
      s.shine(it.x, y + 20, 34, '#ffcc87', 0.6 * wider)
    },
  },
  comes: { from: 2, after: 12, once: true },
  ...more,
})
