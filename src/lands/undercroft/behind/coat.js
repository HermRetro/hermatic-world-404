import { halo, once, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, seen, sound } from '../../kit/behind/stage.js'

// Behind the houses somebody goes by who is as tall as the town is deep: one sees boots, and the hem of a long
// coat. It walks only while she walks to the left. When she sits down it puts its lantern on the ground, and
// that is as large as a house. The one of stone in the square had a model.
const R = Math.round
const S = Math.sin
const [dark, cloth, fold, edge] = ['#1d1838', '#272049', '#322a59', '#6a5d92']
const stride = 150
const wings = 260

const boot = once(110, 330, ({ d, rnd }) => {
  for (let y = 0; y < 330; y++) {
    const shin = y < 250 ? 30 - y * 0.02 : 26 + (y - 250) * 0.06
    d(dark, 62 - shin, y, 2 * shin)
    d(cloth, 62 - shin + 2, y, shin)
    if (rnd() < 0.8) d(edge, 62 - shin, y, 2)
  }
  // Turned-down leather, laces, and a cap that has kicked many things aside.
  for (let y = 176; y < 200; y++) {
    d(dark, 28, y, 68)
    d(fold, 30, y, 40)
    if (y < 178) d(edge, 28, y, 66)
  }
  for (let y = 214; y < 286; y += 14) {
    d(edge, 34, y, 20, 2)
    d(dark, 34, y + 4, 24, 2)
  }
  for (let y = 0; y < 52; y++) {
    const toe = 38 * Math.sqrt(Math.min(1, y / 30))
    d(dark, 44 - toe, 270 + y, 50 + toe)
    d(cloth, 46 - toe, 272 + y, 24 + toe * 0.7)
    if (y < 34) d(edge, 44 - toe, 270 + y, 3)
  }
  d('#120f26', 2, 320, 96, 10)
  d(edge, 4, 320, 60)
})

const hem = once(330, 170, ({ d }) => {
  for (let x = 0; x < 330; x++) {
    const side = Math.min(x, 330 - x)
    const low = (128 + 17 * S(x * 0.031 + 1) + 6 * S(x * 0.13)) * Math.min(1, 0.72 + side * 0.012)
    const n = (x + R(9 * S(x * 0.05))) % 46
    d(n < 5 ? dark : n < 24 ? cloth : fold, x, 0, 1, low)
    d(dark, x, low - 16, 1, 2)
    d(edge, x, low - 2, 1, 2)
    // Stitches as long as she is.
    if (x % 14 < 8) d(edge, x, low - 12)
  }
  for (const [x, y] of [
    [150, 30],
    [150, 92],
  ])
    for (let v = -13; v <= 13; v++) {
      const half = Math.sqrt(169 - v * v)
      d(dark, x - half, y + v, 2 * half)
      if (Math.abs(v) < 10) d(v < -6 ? edge : '#57406a', x - half + 3, y + v, 2 * half - 6)
    }
})

const lantern = once(120, 176, ({ d }) => {
  for (let a = 0; a < 44; a++) {
    const t = (a / 43) * Math.PI
    d(dark, 60 - 26 * Math.cos(t) - 3, 34 - 32 * S(t), 7, 7)
  }
  for (let v = 0; v < 22; v++) d(v < 3 ? edge : cloth, 60 - 18 - v * 1.6, 32 + v, 36 + v * 3.2)
  d(dark, 6, 54, 108, 8)
  d('#c5753f', 16, 62, 88, 92)
  d('#ffb45e', 24, 66, 72, 86)
  d('#ffe29c', 36, 78, 48, 68)
  // A flame taller than she is.
  for (let v = 0; v < 52; v++) d('#fff3bb', 60 - 11 * S((v / 52) * Math.PI) ** 0.7, 90 + v, 22 * S((v / 52) * Math.PI) ** 0.7) // prettier-ignore
  for (const x of [10, 56, 102]) d(dark, x, 60, 8, 98)
  d(dark, 2, 152, 116, 24)
  d(cloth, 4, 156, 112, 18)
  d(edge, 2, 152, 116, 2)
})

/** Give it `comes` with a `when`, or it goes by for no reason. */
export const coat = (options) => ({
  act: {
    name: 'coat',
    large: true,
    passes: true,
    fade: 1.6,
    lasts: 30,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + (w.reduced ? 90 : wings)
      it.walked = it.speed = it.down = 0
    },
    // Only where it is changes, and never while she looks that way.
    hold(it, w) {
      it.down = w.quiet >= 1 ? 1 : 0
      const { x } = seen(it, w)
      if (x * w.hero.dir < -120) it.x -= x - 90 * w.hero.dir
    },
    step(it, w, dt) {
      const quiet = w.quiet >= 1
      const goes = w.hero.vx < -40 && it.down === 0
      it.speed = toward(it.speed, goes ? 1 : 0, dt * 0.9)
      it.down = toward(it.down, quiet && it.speed < 0.05 ? 1 : 0, dt / (quiet ? 4 : 2))
      const before = Math.floor(it.walked / stride)
      it.x -= 128 * it.speed * dt
      it.walked += 128 * it.speed * dt
      if (Math.floor(it.walked / stride) !== before) sound(it, w, 'thud', { volume: 0.5 })
      const { x } = seen(it, w)
      if (x < -wings - 80 || x > wings + 500 || it.age > 150) it.over = true
    },
    paint(it, b, s) {
      const { ctx, d } = b
      // It walks on the roofs down there, or she would see nothing of its boots over the edge of the wall.
      const foot = s.foot - 60
      const top = foot - 330
      const p = it.walked / stride / 2
      for (const phase of [0.5, 0]) {
        const u = (p + phase) % 1
        const planted = u < 0.62
        const dx = planted ? -70 + (u / 0.62) * 140 : 70 - ((u - 0.62) / 0.38) * 140
        const up = planted ? 0 : 34 * S(((u - 0.62) / 0.38) * Math.PI)
        ctx.drawImage(boot(), R(it.x + dx) - 55, R(top - up))
      }
      const sway = R(5 * S(p * 2 * Math.PI))
      ctx.drawImage(hem(), R(it.x) - 165 + sway, top - 40)
      if (top - 40 > s.top) {
        d(cloth, R(it.x) - 150 + sway, s.top, 300, top - 40 - s.top)
        for (let n = 0; n < 6; n++) d(n % 2 ? fold : dark, R(it.x) - 130 + sway + n * 46, s.top, 18, top - 40 - s.top) // prettier-ignore
      }
      if (!it.down) return
      const y = R(foot - 176 - (1 - smooth(it.down)) * 340)
      const x = R(it.x) - 190
      d(dark, x + 57, s.top, 6, Math.max(0, y + 4 - s.top))
      halo(ctx, x + 60, y + 110, 120, '#ffb45e')
      ctx.drawImage(lantern(), x, y)
      s.shine(x + 60, y + 110, 150, '#ffb45e', 0.9 * it.down)
    },
  },
  ...options,
})
