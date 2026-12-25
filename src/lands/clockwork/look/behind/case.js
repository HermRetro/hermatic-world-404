import { behindOf, seen, sound } from '../../../kit/behind/stage.js'
import { halo, poses, stamp } from '../../../kit/behind/marks.js'
import { toward } from '../../../kit/numbers.js'
import { speck } from '../../../kit/paint/raster.js'

// Who lives in the country of wheels, as one sees it from the Case and from the dial.
const R = Math.round
const S = Math.sin
const C = Math.cos
const full = 2 * Math.PI
const ink = '#1a1119'

// The other clock keeps nearly the same time. Every ninety seconds the two of them are of one mind, for the first time
// after eleven swings.
const every = 90
const first = 44
const period = 4 / (1 - 4 / every)
/** 1 when the great bob and the one behind it swing together, 0 most of the time. */
export const agreed = (time) => {
  const off = Math.abs(((time - first + 1.5 * every) % every) - every / 2)
  return Math.max(0, 1 - off / 2.4)
}

const [body, shade, rim] = ['#6b4638', '#4c302f', '#b07a4a']
/** Another pendulum, farther away than anything else and twice as large. `x, y` is where it hangs in the air. */
export const otherBob = (more) => ({
  act: {
    name: 'other-bob',
    paint(it, { d, disk }, s) {
      const swing = S(((s.w.time - first) / period) * full)
      const a = 0.3 * (s.w.reduced ? R(swing * 2) / 2 : swing)
      const long = 320
      const [x0, y0] = [it.x, it.y - 350]
      const [x, y] = [R(x0 + long * S(a)), R(y0 + long * C(a))]
      for (let v = 0; v < y - y0 - 60; v += 3) {
        const u = R(x0 + ((x - x0) * v) / (y - y0))
        d(shade, u - 4, y0 + v, 9, 3)
        d(rim, u - 4, y0 + v, 1, 3)
      }
      disk(rim, x, y - 1, 72)
      disk(body, x, y, 71)
      disk(shade, x + 5, y + 8, 60)
      disk(body, x, y + 1, 52)
      d(shade, x - 52, y - 47, 104, 4)
      d(rim, x - 52, y - 48, 104, 1)
      // It has a door as well, and nobody is at home but once in ninety seconds.
      const home = agreed(s.w.time) > 0
      d(shade, x - 9, y - 8, 19, 36)
      d(rim, x - 9, y - 8, 1, 36)
      for (const u of [-34, 20]) {
        d(shade, x + u - 1, y - 7, 16, 20)
        d(home ? '#ffcc87' : '#38242a', x + u, y - 6, 14, 18)
        if (home) d('#fff3bb', x + u, y - 6, 14, 6)
        d(shade, x + u + 6, y - 6, 2, 18)
      }
    },
  },
  ...more,
})

/** All the windows of a range light up for a moment: when both clocks agree, and when the bell rings. */
export const everyWindow = (art, more) => ({
  act: {
    name: 'every-window',
    start(it) {
      it.rung = -99
      it.windows = art.windows().map(([x, y]) => [x, y, speck(x, y, 23)])
    },
    hear(it, name, w) {
      if (/bell/.test(name) && w.time - it.rung > 9) it.rung = w.time
    },
    paint(it, { d }, s) {
      const { time } = s.w
      const since = time - it.rung
      const woken = since < 2 ? since / 2 : since < 7 ? 1 : 1 - (since - 7) / 5
      const many = Math.max(agreed(time), woken)
      if (many <= 0) return
      const first = Math.floor(s.left / art.period) * art.period
      for (let at = first; at < s.right; at += art.period)
        for (const [x, y, mark] of it.windows) {
          const [u, v] = [at + x, s.foot + y]
          if (mark > many || u < s.left - 4 || u > s.right || v < s.top - 7 || v > s.bottom) continue
          d('#ffcc87', u, v, 4, 7)
          d('#fff3bb', u, v, 4, 2)
        }
    },
  },
  ...more,
})

const steps = poses(26, 30, ({ d }, n) => {
  // 0 to 3 walks, 4 stands and holds on to his hat.
  const feet = [[-4, 2], [-1, 0], [2, -4], [0, -1]][n] ?? [-3, 1] // prettier-ignore
  for (const [k, u] of feet.entries()) d(ink, u, -7, 3, n === (k ? 3 : 1) ? 5 : 7)
  const up = n < 4 ? n % 2 : 0
  d(ink, -5, -17 - up, 10, 12)
  d('#35606a', -4, -16 - up, 7, 10)
  d('#6fa0a0', -4, -16 - up, 2, 10)
  d(ink, -4, -24 - up, 9, 8)
  d('#d99a72', 0, -22 - up, 4, 5)
  d(ink, -5, -26 - up, 11, 3)
  d('#9f514b', -3, -28 - up, 7, 4)
  // His can, with a spout as long as himself.
  d(ink, 5, -14 - up, 7, 7)
  d('#d98a52', 6, -13 - up, 5, 5)
  for (let k = 0; k < 8; k++) d('#ffcc87', 11 + k * 0.5, -13 - up - k)
  if (n === 4) d(ink, -5, -25, 3, 9)
})
/**
 * A man with an oil can on a wheel that turns: he walks against it, so as to stay where he is. `x, y` is the axle, `r`
 * its radius. While she stands still he stands as well, and rides over the top and away.
 */
export const oiler = ({ r, teeth, ...more }) => ({
  act: {
    name: 'oiler',
    start(it) {
      // From the top, in parts of a tooth. The wheel turns right.
      Object.assign(it, { a: -1.2, walked: 0, stands: 0, there: 1 })
    },
    step(it, w, dt) {
      it.stands = Math.abs(w.hero.vx) > 20 ? 0 : it.stands + dt
      const home = -1.2
      if (it.stands > 0.6) {
        // The wheel takes him along, a tooth on every beat.
        if (w.time % 1 < 0.2) it.a += dt * 5
        it.pose = 4
      } else {
        const gap = home - it.a
        it.a += Math.sign(gap) * Math.min(Math.abs(gap), dt * 0.5)
        it.walked += dt * 5
        it.pose = Math.floor(it.walked) % 4
      }
      // Where the rim gets steep he is not seen any more, and later he comes up again on the other side.
      if (it.a > 6) it.a = -5
      const goal = Math.abs(it.a) > 3.4 ? 0 : 1
      it.there = toward(it.there, goal, dt * 1.6)
    },
    hold(it, w, dt) {
      this.step(it, w, dt)
      it.pose = it.pose === 4 ? 4 : Math.floor(w.time) % 2
    },
    paint(it, { ctx, d }, s) {
      if (!it.there) return
      const a = (it.a / teeth) * full
      const [x, y] = [it.x + (r + 9) * S(a), it.y - (r + 9) * C(a)]
      const before = ctx.globalAlpha
      ctx.globalAlpha = before * it.there
      steps(ctx, x, y, it.pose ?? 0, true)
      // A drop, now and then.
      const fall = (s.t % 3) - 0.2
      if (fall > 0 && fall < 0.8) d('#ffcc87', x - 15, y - 18 + 40 * fall * fall, 1, 3)
      ctx.globalAlpha = before
    },
  },
  ...more,
})

const signs = {
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  V: ['#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  I: ['#', '#', '#', '#', '#', '#', '#'],
}
const [across, down] = [13, 7]
/** Which windows make a word, as a set of numbers. */
function spelled(word) {
  const letters = [...word].map((one) => signs[one])
  const wide = letters.reduce((sum, one) => sum + one[0].length + 1, -1)
  const on = new Set()
  let u = (across - wide) >> 1
  for (const one of letters) {
    for (const [v, row] of one.entries())
      for (let k = 0; k < row.length; k++) if (row[k] === '#') on.add(v * across + u + k)
    u += one[0].length + 1
  }
  return on
}
const hours = ['XII', 'IIII', 'VIII'].map(spelled)
const all = Array.from({ length: across * down }, (_, n) => n)
/**
 * A house whose people do not like to be looked at. Where she looks they put out their lamps, one after the other.
 * When she sits down they light them again, and then some go to bed, and what stays on is an hour.
 */
export const shyHouse = (more) => ({
  act: {
    name: 'shy-house',
    start(it) {
      it.on = all.map((n) => speck(n, 3, 41) < 0.45)
      it.next = 0
      it.sat = 0
    },
    hold(it, w, dt) {
      this.step(it, w, dt)
    },
    step(it, w, dt) {
      it.sat = w.quiet >= 1 ? it.sat + dt : 0
      if (w.time < it.next) return
      it.next = w.time + (it.sat ? 0.05 : 0.16)
      const looks = seen(it, w).x * w.hero.dir > 0
      const hour = hours[Math.floor(it.sat / 9) % hours.length]
      const goal = (n) => (it.sat > 1 ? hour.has(n) : !looks && speck(n, 3, 41) < 0.45)
      const wrong = all.filter((n) => it.on[n] !== goal(n))
      if (!wrong.length) return
      // Under her eyes it goes dark from below, floor by floor. Lamps are lit wherever somebody likes.
      const n = wrong[looks ? wrong.length - 1 : Math.floor(speck(w.ticks, 9, 5) * wrong.length)]
      it.on[n] = !it.on[n]
    },
    paint(it, { d }, s) {
      const [x, y] = [R(it.x) - 54, R(it.y)]
      d('#251820', x, y - 92, 108, 100)
      d('#3b2629', x + 1, y - 91, 80, 99)
      d('#7d5138', x, y - 92, 108, 1)
      for (let k = 0; k < 14; k++) d('#3b2629', x - 3 + k * 4, y - 93 - k, 114 - k * 8, 1)
      for (const u of [18, 78]) {
        d('#251820', x + u, y - 122, 10, 28)
        d('#7d5138', x + u, y - 122, 10, 1)
      }
      for (const n of all) {
        const [u, v] = [x + 8 + (n % across) * 7, y - 82 + Math.floor(n / across) * 11]
        d(it.on[n] ? '#ffcc87' : '#241822', u, v, 4, 7)
        if (it.on[n]) d('#fff3bb', u, v, 4, 2)
      }
      if (it.sat > 3) s.shine(it.x, it.y - 50, 56, 0xffb978, 0.35)
    },
  },
  ...more,
})

const bird = {
  // Looking right, looking down, and calling.
  right: ['...KKK....', '..KrrrK...', '..KrwrKyy.', '.KbrrrK...', 'KbbbbbK...', 'KbbtbbK...', '.KbbbK....', '..KyKy....'],
  down: ['..........', '...KKK....', '..KrrrK...', '.KbrwrK...', 'KbbrryK...', 'KbbtbyK...', '.KbbbK....', '..KyKy....'],
  calls: ['...KKKKyy.', '..KrrrKy..', '..KrwrK...', '.KbrrrKyy.', 'KbbbbbK...', 'KbbtbbK...', '.KbbbK....', '..KyKy....'],
} // prettier-ignore
const tones = { K: ink, r: '#9f514b', b: '#8a5a3c', t: '#2f6d63', w: '#fff3bb', y: '#ffcc87' }
const looks = Object.keys(bird)
const cuckoo = poses(12, 14, (b, n) => stamp(b, bird[looks[n]], tones, -6, -8), 12)
/**
 * Eleven wooden cuckoos on a wire. There ought to be twelve. All of them look at her; when she sits they look at the
 * chimney of the house that swings. They call with the bell, except at four.
 * @param {any} options
 */
export const cuckoos = ({ many = 11, wide = 180, ...more } = {}) => ({
  act: {
    name: 'cuckoos',
    start(it) {
      it.dir = -1
      it.called = -9
      it.look = 0
    },
    hear(it, name, w) {
      if (name === 'bell' && Math.floor(w.sky.clock()) % 12 !== 4) it.called = w.time
    },
    step(it, w) {
      it.bob ??= it.land.things.find((one) => one.name === 'bob')
      const sits = w.quiet >= 1 && it.bob
      const goal = behindOf(it, w, sits ? { x: it.bob.x + 30, y: it.bob.y - 90 } : w.hero)
      it.dir = goal.x < it.x ? -1 : 1
      it.look = goal.y > it.y + 40 ? 1 : 0
      const calls = w.time - it.called < 0.45
      if (calls && !it.calls) sound(it, w, 'cuckoo', { volume: 0.5 })
      it.calls = calls
    },
    paint(it, { ctx, d }) {
      const left = it.x - wide / 2
      const sag = (u) => 10 * 4 * u * (1 - u)
      for (let u = 0; u < 1; u += 2 / wide) d(ink, left + u * wide, it.y + sag(u), 2)
      for (let n = 0; n < many; n++) {
        // The gap is where the twelfth used to sit.
        const u = (n + (n > 6 ? 1.6 : 0.6)) / (many + 1.2)
        const still = it.calls ? 2 : it.look
        cuckoo(ctx, left + u * wide, it.y + sag(u) + 2, still, it.dir < 0)
      }
    },
  },
  ...more,
})

/** The lamp somebody has taken along, in the hand of `somebody`. */
export function takenLamp({ ctx, d }) {
  halo(ctx, 1, 3, 13, '#ffcc87')
  d(ink, 0, -5, 1, 4)
  for (let v = 0; v < 4; v++) d('#4fa088', -1 - v, -2 + v, 4 + 2 * v, 1)
  d('#fff3bb', -2, 2, 7, 2)
}

/** A tram on the farthest roofs. */
export function tram({ d }) {
  d('#2f1f25', -30, -13, 60, 11)
  d('#7d5138', -30, -14, 60, 1)
  for (let u = -26; u < 26; u += 9) {
    d('#ffcc87', u, -11, 6, 5)
    d('#fff3bb', u, -11, 6, 2)
  }
  for (const u of [-20, 14]) d('#1c131c', u, -3, 6, 3)
  d('#2f1f25', 2, -20, 1, 6)
}

/**
 * She has been sitting for a long time, and the light at the end of the country goes out from above and from below,
 * slowly, and comes back. It was not a fire.
 */
export const lid = (more) => ({
  act: {
    name: 'lid',
    large: true,
    fade: 0.4,
    lasts: 9,
    step(it) {
      if (it.age > 9) it.over = true
    },
    hold(it) {
      this.step(it)
    },
    paint(it, { d }, s) {
      const t = s.w.reduced ? 4.5 : it.age
      const shut = t < 3.6 ? t / 3.6 : t < 5 ? 1 : Math.max(0, 1 - (t - 5) / 4)
      const ease = shut * shut * (3 - 2 * shut)
      const middle = s.foot + 40
      for (let x = s.left; x < s.right; x += 6) {
        const u = (x - (s.left + s.right) / 2) / 330
        const open = (1 - ease) * 250 * (1 - 0.55 * u * u)
        for (const [n, tone] of ['#2b1d26', '#241822', '#1c131c'].entries()) {
          const gap = open + n * 9
          d(tone, x, s.top, 6, middle - gap - s.top)
          d(tone, x, middle + gap * 0.7, 6, s.bottom - middle - gap * 0.7)
        }
      }
    },
  },
  ...more,
})
