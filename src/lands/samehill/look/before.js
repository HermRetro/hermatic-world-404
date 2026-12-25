import { bent, once, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, seen, sound } from '../../kit/behind/stage.js'

// What comes between her and whoever is watching: stems of grass as thick as trunks, and once in a while
// somebody who creeps over the glass.
const R = Math.round
const S = Math.sin
const [dark, edge, rim] = ['#0a0e20', '#1a2143', '#34405f']

const stem = (wide, tall, seedhead) =>
  once(150, tall, ({ d, rnd }) => {
    for (let v = 0; v < tall; v++) {
      const u = v / tall
      const half = R(2 + (wide / 2) * u ** 0.7)
      const x = 75
      d(dark, x - half, v, 2 * half)
      d(rim, x - half, v, u > 0.3 ? 2 : 1)
      if (half > 8) {
        d(edge, x - half + 5, v, 2)
        d(edge, x + 3, v, 1)
      }
    }
    if (!seedhead) return
    for (let n = 0; n < 46; n++) {
      const v = 4 + n * 3
      const long = 8 + rnd() * 16
      for (let i = 0; i < long; i++)
        d(i > long - 3 ? edge : dark, 75 + (n % 2 ? i : -i - 3), v - i * 0.7, 3, 4)
    }
  })
const stems = [
  { x: -58, wide: 34, tall: 330, art: stem(34, 330, false), bends: 60, own: -44 },
  { x: 0, wide: 42, tall: 352, art: stem(42, 352, true), bends: 38, own: 26 },
  { x: 71, wide: 28, tall: 300, art: stem(28, 300, false), bends: 84, own: 58 },
]

/** How high above the lower edge of the picture the stems have made way for her: below her feet, all the way up. */
const parted = 100
/** So far beside her a stem of this width stands when nothing of it is before her. */
const clear = (wide) => 26 + wide / 2

/** Three blades of grass close before our eyes. They bend out of the way of somebody who runs, and part before her. */
export const blades = (rest) => ({
  depth: -0.3,
  act: {
    name: 'blades',
    passes: true,
    fade: 1.1,
    lasts: 9,
    begin(it, w) {
      // At the side she is going to.
      it.x = alongOf(it, w) * it.layer.rate + w.hero.dir * 300
      it.lean = 0
      it.parts = stems.map(() => ({ side: 1, by: 0 }))
    },
    hold(it, w) {
      part(it, w, Infinity)
    },
    step(it, w, dt) {
      it.lean = toward(it.lean, Math.max(-1, Math.min(1, w.hero.vx / 196)), dt * 1.8)
      part(it, w, dt * 260)
      const place = Math.abs(seen(it, w).x)
      if (it.age > 14 || (it.age > 3 && place > 460)) it.over = true
    },
    paint(it, { ctx }, s) {
      for (const [n, { x, tall, art, bends, own }] of stems.entries()) {
        const air = s.w.reduced ? 0 : 5 * S(s.t * 0.9 + n * 1.9)
        bent(ctx, art(), it.x + x - 75, s.bottom - tall, (v) => {
          const up = (1 - v / tall) ** 1.7
          const aside = it.parts[n].by * smooth(Math.min(1, (tall - v) / parted))
          return up * (own + air + bends * it.lean) + aside
        })
      }
    },
  },
  comes: { after: 3, chance: 0.8, rest: 80 },
  ...rest,
})

/** Each stem goes to the side of her on which it is already, `most` pixels nearer to there. */
function part(it, w, most) {
  const { x } = seen(it, w)
  for (const [n, stem] of stems.entries()) {
    const own = it.parts[n]
    // Where it would be at the height of her head.
    const place = x + stem.x + (stem.own + stem.bends * it.lean) * 0.25
    const room = clear(stem.wide)
    if (Math.abs(place) > 8) own.side = Math.sign(place)
    own.by = toward(own.by, Math.abs(place) < room ? own.side * room - place : 0, most)
  }
}

const [long, high] = [236, 72]
const flesh = ['#87697a', '#a98a94', '#b7a09f', '#c6b1aa', '#d5c1b4']

/**
 * Somebody crosses the pane between her and us, from the other side: a sole, in slow waves, and behind it a
 * road of wet that dries. A noise makes it draw itself together.
 */
export const sole = ({ way = 1, ...rest } = {}) => ({
  depth: 1,
  act: {
    name: 'sole',
    large: true,
    passes: true,
    fade: 1.4,
    lasts: 12,
    begin(it) {
      it.x = -way * (400 + long / 2)
      it.gone = it.tight = 0
      it.speed = 1
    },
    hear(it, name) {
      if (/thud|crack|roar|pop/.test(name)) it.tight = 1
    },
    hold(it) {
      it.x = 60 * way
    },
    step(it, w, dt) {
      it.tight = Math.max(0, it.tight - dt / 3)
      it.speed = toward(it.speed, it.tight > 0.3 ? 0 : 1, dt * 1.5)
      const before = Math.floor(it.gone / 90)
      // It goes as such a one goes, a little and a little.
      const pace = 24 * it.speed * (0.75 + 0.25 * S(it.age * 1.7))
      it.gone += pace * dt
      it.x += way * pace * dt
      if (Math.floor(it.gone / 90) !== before) sound(it, w, 'slither', { volume: 0.5 })
      if (it.x * way > 400 + long / 2 + 150) it.over = true
    },
    paint(it, { ctx, d }, s) {
      const y0 = R(s.top + 40 + 7 * S(it.x * 0.013))
      const half = (long / 2) * (1 - 0.18 * Math.min(1, it.tight * 1.5))
      const phase = s.w.reduced ? 0 : it.age * 26
      const before = ctx.globalAlpha
      // Wet, and dry again at the far end.
      for (let u = half; u < 620; u += 6) {
        const x = R(it.x - way * u)
        if (x < s.left - 8 || x > s.right + 8) continue
        const v = R(7 * S((x + 0) * 0.013))
        ctx.globalAlpha = before * 0.5 * (1 - u / 620)
        d('#a5f3ee', x, s.top + 40 + v - 24, 5)
        d('#8ea3bd', x, s.top + 40 + v + 25, 4)
        if (R(u / 6) % 5 === 0) d('#fff3bb', x, s.top + 40 + v - 9 + (R(u) % 17), 3)
      }
      ctx.globalAlpha = before
      for (let u = -half; u < half; u += 3) {
        const e = u / half
        const tall = (high / 2) * Math.sqrt(1 - e * e) * (0.82 + 0.18 * e)
        const x = R(it.x + way * u)
        const wave = 0.5 + 0.5 * S(((u - phase) * 2 * Math.PI) / 46)
        const tone = 1 + R(wave * 3)
        const v = R(tall)
        d('#41234b', x, y0 - v - 1, 3, 2 * v + 2)
        d(flesh[0], x, y0 - v, 3, 2 * v)
        if (v > 5) d(flesh[Math.max(1, tone - 1)], x, y0 - v + 4, 3, 2 * v - 8)
        if (v > 13) d(flesh[tone], x, y0 - v + 11, 3, 2 * v - 22)
      }
      // Its mouth, busy with something on the glass.
      const chew = s.w.reduced ? 1 : 1 + R(S(it.age * 5))
      const front = R(it.x + way * (half - 17))
      d('#41234b', front - 3, y0 - 2 - chew, 5, 4 + 2 * chew)
      d('#9f514b', front - 2, y0 - 1 - chew, 3, 2 + 2 * chew)
    },
  },
  comes: { after: 9, chance: 0.6, rest: 300 },
  ...rest,
})
