import { ink } from '../../../art/brush.js'
import { poses, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { sound } from '../../kit/behind/stage.js'

// A great sheet on two strings. Whatever is loud lets it roll up, and what it hung in front of is somewhere else: night,
// pines and one small window with a light in it. Then it comes down again.
const R = Math.round
const S = Math.sin
const [wide, high] = [164, 122]
const loud = ['thud', 'crack', 'pop', 'quack', 'duck', 'stamp', 'clank', 'splash', 'bell', 'roar']
const [opens, stays, again] = [0.9, 4.2, 30]

const night = poses(
  wide,
  high,
  ({ d, disk }) => {
    const left = -wide / 2
    d('#0b1024', left, -high, wide, high)
    for (let n = 0; n < 38; n++)
      d(n % 5 ? '#4a5a86' : '#fff3bb', left + ((n * 61) % wide), -high + ((n * 37) % 70))
    disk('#c9d4dc', 44, -96, 9)
    disk('#0b1024', 40, -98, 8)
    // A lake, and pines on both sides of it.
    d('#182a4c', left, -34, wide, 34)
    for (let n = 0; n < 9; n++) d('#2f4a74', left + 40 + ((n * 23) % 70), -30 + n * 3, 14, 1)
    for (const [x, y, tall] of [
      [-74, -20, 58],
      [-58, -14, 44],
      [-40, -22, 34],
      [70, -18, 62],
      [52, -12, 40],
      [36, -24, 27],
    ])
      for (let v = 0; v < tall; v++) {
        const half = R((v % 9) * 0.7 + v * 0.19) + 1
        d('#060a18', x - half, y - tall + v, 2 * half, 1)
      }
    d('#060a18', left, -14, wide, 14)
    d('#060a18', 4, -34, 20, 14)
    for (let v = 0; v < 9; v++) d('#060a18', 1 + v, -34 - v, 26 - 2 * v, 1)
    d('#ffcc87', 11, -30, 5, 6)
    d('#fff3bb', 12, -29, 2, 2)
    d('#7a4a4e', 9, -13, 9, 2)
  },
  high,
)
const paper = poses(
  wide,
  high,
  ({ d, line }) => {
    const left = -wide / 2
    d('#1d3f76', left, -high, wide, high)
    d('#6fa4d8', left, -high, wide, 1)
    for (let x = left + 12; x < wide / 2; x += 12) d('#22477f', x, -high + 1, 1, high)
    for (let y = -high + 12; y < 0; y += 12) d('#22477f', left, y, wide, 1)
    // An arrow in a circle: somebody wanted it to be turned.
    let last = null
    for (let n = 0; n <= 30; n++) {
      const a = 0.6 + (n / 30) * 5
      const next = [R(34 * Math.cos(a)), R(-high / 2 + 34 * S(a))]
      if (last) line('#8db8e0', ...last, ...next, 1)
      last = next
    }
    line('#8db8e0', ...last, last[0] - 10, last[1] - 2, 1)
    line('#8db8e0', ...last, last[0] - 1, last[1] + 11, 1)
  },
  high,
)

export const page = (rest) => ({
  ...rest,
  act: {
    name: 'page',
    start(it) {
      it.open = 0
      it.since = 99
    },
    hear(it, name) {
      if (it.since > again && loud.some((one) => name.includes(one))) it.since = 0
    },
    hold(it, w, dt) {
      this.step(it, w, dt)
      it.open = it.since < stays ? 1 : 0
    },
    step(it, w, dt) {
      if (it.since === 0) sound(it, w, 'paper')
      const before = it.since
      it.since += dt
      if (before < stays && it.since >= stays) sound(it, w, 'flap')
      it.open = toward(it.open, it.since < stays ? 1 : 0, dt / (it.since < stays ? opens : 0.5))
    },
    paint(it, b, s) {
      const [x, y] = [R(it.x), R(it.y)]
      const { ctx, d } = b
      const top = y - high
      for (const u of [-62, 60]) {
        d('#6fa4d8', x + u, s.top, 1, Math.max(0, top - s.top))
        d(ink, x + u - 2, top - 5, 5, 9)
        d('#c57351', x + u - 1, top - 4, 3, 7)
      }
      const left = x - wide / 2
      if (it.open) {
        night(ctx, x, y)
        s.shine(x + 13, y - 27, 26, '#ffcc87', 0.7 * it.open)
      }
      const rest = R(high - (high - 14) * smooth(it.open))
      ctx.save()
      ctx.beginPath()
      ctx.rect(left, top, wide, rest)
      ctx.clip()
      paper(ctx, x, y)
      ctx.restore()
      // Rolled up it is a roll; hanging down its lower edge curls a little, now this end and now that.
      const thick = it.open ? 9 : 3
      d(ink, left - 1, top + rest - 1, wide + 2, thick + 2)
      d('#4f86bd', left, top + rest, wide, thick)
      d('#a9cdf0', left, top + rest, wide, 1)
      if (it.open) for (let n = 0; n < 5; n++) d('#2f5c98', left + n * 37, top + rest + 4, 24, 1)
    },
  },
})
