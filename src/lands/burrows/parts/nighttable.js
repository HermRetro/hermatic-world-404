import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

const R = Math.round

const glasses = still(92, 34, (b) => {
  // Two ponds in a rim of brass, one of them pushed up on something that lies under it.
  for (const u of [22, 68]) {
    b.disk(ink, u, 17, 21, 15)
    b.disk('#d08a5c', u, 17, 20, 14)
    b.disk('#ffcf6d', u - 1, 16, 19, 13)
    b.disk(ink, u, 17, 17, 12)
    b.disk('#3a5478', u, 17, 16, 11)
    b.disk('#5b8ba5', u - 2, 15, 12, 7)
    b.d('#d8f4ff', u - 11, 9, 9, 2)
    b.d('#d8f4ff', u - 13, 12, 4, 1)
  }
  b.d(ink, 41, 10, 9, 5)
  b.d('#ffcf6d', 42, 11, 7, 2)
  b.line(ink, 88, 14, 91, 30, 3)
  b.line('#d08a5c', 88, 14, 91, 30, 1)
})

/** His spectacles. What lies under the right glass is as large as a pond in it. */
export const spectacles = ({ hides, ...more }) => ({
  hides,
  w: 92,
  h: 34,
  reach: 26,
  kind: {
    layer: 2,
    start: (it) => (it.at = -99),
    prompt: () => 'Look',
    use(it, w) {
      it.at = w.time
      w.noise('glass-tap', it.x, it.y - 16)
      return 'operate'
    },
    over(it, b, w) {
      const [x, y] = [R(it.x), R(it.y)]
      glasses(b.ctx, x, y)
      const under = it.land.things.find((one) => one.art === it.hides)
      const [u, v] = [x + 22, y - 17]
      if (under && Math.abs(under.x - it.x) < 60 && Math.abs(under.y - it.y) < 40) {
        // Bark, with every line of it as thick as a finger, and the end of somebody's feather.
        for (let n = -9; n <= 9; n++) {
          const half = R(14 * Math.sqrt(1 - (n / 11) ** 2))
          b.d(
            n % 4 === 0 ? '#54303f' : n % 4 === 2 ? '#a65d4a' : '#7b4442',
            u - half,
            v + n,
            2 * half,
            1,
          )
        }
        b.line('#eef6e6', u - 5, v + 7, u + 8, v - 6, 4)
        b.line('#8993ae', u - 5, v + 8, u + 8, v - 5, 1)
        b.line('#7a5a4a', u - 1, v + 5, u + 9, v - 4, 1)
      }
      // Whoever looks through the other glass from this side is looked at from that one: it is her own eye.
      if (w.time - it.at > 2.2) return
      const [a, c] = [x - 24, y - 17]
      b.disk('#fff3dc', a, c, 11, 7)
      b.disk('#5b8ba5', a, c, 5, 6)
      b.disk(ink, a, c, 3, 4)
      b.d('#ffffff', a - 3, c - 3, 2, 2)
    },
  },
  ...more,
})

const wax = still(30, 78, (b) => {
  // Taller than she is, in a dish of brass, and it has been burning since before anybody counted.
  b.d(ink, 0, 70, 30, 8)
  b.d('#d08a5c', 1, 71, 28, 6)
  b.d('#ffcf6d', 1, 71, 28, 1)
  b.d(ink, 7, 6, 17, 65)
  b.d('#e3b98f', 8, 7, 15, 63)
  b.d('#fff3bb', 8, 7, 6, 63)
  b.d('#c98b7c', 20, 9, 3, 61)
  b.d('#fff9df', 8, 6, 15, 2)
  for (const [u, long] of [
    [6, 26],
    [12, 14],
    [21, 38],
  ]) {
    // prettier-ignore
    b.d(ink, u - 1, 7, 5, long + 2)
    b.d('#fff3bb', u, 7, 3, long)
    b.disk('#fff3bb', u + 1, 7 + long, 2, 2)
  }
  b.d(ink, 15, 0, 2, 7)
})

/** His candle. E blows at it: it ducks, thinks again, and stands up. */
export const tallCandle = (more = {}) => ({
  w: 26,
  h: 92,
  kind: {
    layer: -1,
    start: (it) => (it.at = -99),
    prompt: () => 'Blow',
    use(it, w) {
      it.at = w.time
      w.noise('puff', it.x, it.y - 78, { soft: true })
      w.puff({ x: it.x, y: it.y - 84, count: 5, vx: 20, vy: -20, spread: 10, life: 1.2, colors: ['#8993ae', '#c9b3a8'] }) // prettier-ignore
      return 'operate'
    },
    light: (it) => ({ x: it.x, y: it.y - 84, radius: 130, hot: true }),
    paint(it, b, w, t) {
      const [x, y] = [R(it.x), R(it.y)]
      wax(b.ctx, x, y)
      const age = w.time - it.at
      const size = age < 1.6 ? Math.max(0.15, Math.abs(age - 0.3) / 1.3) : 1
      const lean = w.reduced ? 0 : R(Math.sin(t * 1.7)) + (age < 0.6 ? 4 : 0)
      const tall = R(17 * size)
      for (let v = 0; v < tall; v++) {
        const half = R(4 * Math.sin(((v + 3) / (tall + 4)) * Math.PI) * size)
        const u = x + 1 + R((lean * v) / 17)
        b.d('#ed965b', u - half, y - 74 - v, 2 * half + 1, 1)
        if (half > 1)
          b.d(v < tall * 0.5 ? '#fff3bb' : '#ffcf6d', u - half + 1, y - 74 - v, 2 * half - 1, 1)
      }
      emit(b.ctx, x + 1, y - 82, 130, '#ffb45e', 0.35 + 0.65 * size)
    },
  },
  ...more,
})

const crayon = still(56, 34, (b) => {
  // An eye, a very small girl and three waves, scratched on the rock at the height of a small child.
  const [red, blue, chalk] = ['#d9655a', '#7fb6bd', '#f3e0bb']
  for (let u = -11; u <= 11; u++) {
    const v = R(6 * Math.sqrt(1 - (u / 11.5) ** 2))
    b.d(chalk, 40 + u, 10 - v, 1, 1)
    b.d(chalk, 40 + u, 10 + v, 1, 1)
  }
  b.disk(blue, 40, 10, 3, 3)
  b.d('#1d1330', 39, 9, 3, 3)
  for (const u of [30, 35, 41, 47]) b.line(chalk, u, 5, u - 1, 1, 1)
  b.d(red, 14, 10, 3, 3)
  b.d(red, 14, 13, 3, 5)
  b.d(chalk, 12, 11, 1, 2)
  b.d(chalk, 18, 11, 1, 2)
  for (let n = 0; n < 3; n++) for (let u = 0; u < 40; u++) b.d(blue, 4 + u, 23 + 4 * n + R(2 * Math.sin(u * 0.4 + n)), 1, 1) // prettier-ignore
  // Down when it goes down.
  b.line(red, 24, 12, 24, 20, 1)
  b.line(red, 22, 18, 24, 20, 1)
  b.line(red, 26, 18, 24, 20, 1)
})
export const crayonRock = (more = {}) => ({
  kind: { layer: -3, paint: (it, b) => crayon(b.ctx, it.x, it.y) },
  w: 56,
  h: 34,
  ...more,
})
