import { once, poses } from '../../kit/behind/marks.js'
import { alongOf, seen, sound } from '../../kit/behind/stage.js'
import { passed } from './hearing.js'

// Nearer than she is. Everything here is nearly black.
const R = Math.round
const S = Math.sin
const [dark, edge, rim] = ['#060916', '#1c2040', '#3f4068']

// Two chains with a hook, and a chain that only goes by. They belong to the hoist somebody once used here.
const links = 40 * 9
const tackle = once(26, links + 52, ({ d, disk }) => {
  for (let y = 0; y < links; y += 9) {
    d(dark, 10, y, 6, 7)
    d(edge, 12, y + 2, 2, 3)
    d(dark, 12, y + 7, 2, 2)
    d(rim, 10, y + 1, 1, 4)
  }
  disk(dark, 13, links + 4, 9)
  disk(edge, 13, links + 4, 5)
  disk(dark, 13, links + 4, 3)
  for (let n = 0; n < 40; n++) {
    const a = -1.5 + n * 0.1
    const [x, y] = [13 + 9 * Math.cos(a), links + 28 + 11 * S(a)]
    d(dark, x - 2, y - 2, 5, 5)
    if (n < 22) d(rim, x - 2, y - 2)
  }
  d(dark, 11, links + 10, 5, 9)
})
/** Hangs before the hall, always there, its tip at `x` and `y` in the world. It answers what sounds by swinging. */
export const hook = (options) => ({
  act: {
    name: 'hook',
    start: (it) => (it.swung = -9),
    step(it, w) {
      if (passed(w, w.hero.x, w.hero.y, 250) < 0.05) it.swung = w.time
    },
    paint(it, { ctx }, s) {
      const past = s.w.time - it.swung
      const more = past < 4 ? S(past * 3) * 5 * (1 - past / 4) : 0
      const sway = s.w.reduced ? 0 : S(s.t * 0.6 + it.homeX) * 1.5 + more
      const image = tackle()
      // Its chain goes up out of the picture from wherever one sees it, and from the lower hall one does not.
      const long = image.height
      const top = R(it.y) - long
      for (let y = 0; y < long; y += 10)
        ctx.drawImage(image, 0, y, 26, 10, R(it.x - 13 + (sway * y) / long), top + y, 26, 10)
    },
  },
  ...options,
})

// A cave cricket walks over the glass, on legs three times as long as itself.
const cricket = poses(
  110,
  84,
  ({ d, disk, line }, n) => {
    const leg = (x, kx, ky, fx, fy, w = 1) => {
      line(dark, x, -26, kx, ky, w + 1)
      line(dark, kx, ky, fx, fy, w)
      line(rim, x, -27, kx, ky - 1)
    }
    const step = n * 3
    // The two for jumping stand high over its back.
    leg(-10, -30 + step, -66, -42 + step, 2, 2)
    leg(-6, -16 - step, -72, -30 - step, 6, 2)
    leg(2, 8 + step, -48, 14 + step, 3)
    leg(6, 22 - step, -44, 32 - step, -2)
    leg(10, 28 + step, -38, 42 + step, 4)
    for (let x = -20; x < 16; x++) {
      const h = 9 * Math.sqrt(Math.max(0, 1 - ((x + 2) / 19) ** 2))
      d(dark, x, -27 - h, 1, 1.7 * h)
      if (h > 3) d((x + 40) % 5 ? edge : dark, x, -26 - h, 1, 3)
      if (h > 2) d(rim, x, -27 - h)
    }
    disk(dark, 18, -26, 5)
    d('#8a7a5a', 20, -28, 2, 2)
    // Feelers, longer than all the rest.
    for (let u = 0; u < 34; u++) {
      d(dark, 20 + u, -30 - 16 * S(u * 0.055) - (n ? 1 : 0), 2, 1)
      d(dark, 20 + u * 0.8, -28 - 4 * S(u * 0.09), 1, 1)
    }
  },
  76,
)

const [walks, leaps] = [34, 300]
export const caveCricket = (options) => ({
  act: {
    name: 'cricket',
    passes: true,
    fade: 0.6,
    lasts: 8,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - 260
      it.up = it.gone = it.stood = 0
      it.off = false
    },
    hold(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - 120
    },
    step(it, w, dt) {
      const place = seen(it, w).x
      // A sound sends it off, but only once it has got there.
      if (!it.off && passed(w, w.hero.x + place, w.hero.y - 60) < 0.1) {
        it.off = true
        it.leapt = w.time
        sound(it, w, 'scuttle', { volume: 0.5 })
      }
      if (it.off) {
        const past = w.time - it.leapt
        it.x += leaps * dt
        it.up = 330 * past - 160 * past * past
        if (past > 1.4) it.over = true
        return
      }
      // It stops in the middle of the glass and listens.
      if (place > -90 && it.stood < 5) {
        it.stood += dt
        return
      }
      it.gone += walks * dt
      it.x += walks * dt
      if (place > 380) it.over = true
    },
    paint(it, { ctx }, s) {
      const y = s.bottom - 26 - it.up
      cricket(ctx, it.x, y, it.off ? 1 : Math.floor(it.gone / 6) % 2)
    },
  },
  comes: { dark: 0.3, after: 14, chance: 0.5, rest: 240 },
  ...options,
})
