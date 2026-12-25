import { hull, limb, once, poses, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { groundAt, seen, sound } from '../../kit/behind/stage.js'
import { mid } from './air.js'

// Two bare trees stand close together far out on the flats. Whoever sits still for a while sees that they are one
// pair, and what carries them. It has a look, breathes out, and lies down again. The trees stay.
const R = Math.round
const S = Math.sin

const antlers = once(150, 100, (b) => {
  const [x, y] = [75, 99]
  for (const [n, tone] of [mid.shade, mid.rim].entries())
    for (const side of [-1, 1]) {
      const at = (u, v, r) => [x + side * u - n, y - v, r - n * 0.9]
      limb(b, tone, [at(9, 0, 3.4), at(22, 26, 3), at(30, 52, 2.4), at(24, 78, 1.6), at(31, 96, 0.8)])
      for (const line of [
        [at(15, 12, 2.4), at(34, 16, 1.6), at(42, 30, 0.8)],
        [at(27, 40, 2.2), at(48, 46, 1.6), at(58, 64, 0.8)],
        [at(29, 58, 1.8), at(42, 72, 1.2), at(44, 88, 0.7)],
        [at(26, 70, 1.4), at(13, 82, 1), at(10, 93, 0.6)],
      ])
        limb(b, tone, line)
    }
})

// From the front, as large as a barn: ears, a long quiet face, and moss on its brow.
const face = poses(
  120,
  110,
  (b, lid) => {
    const { d, disk } = b
    for (const side of [-1, 1]) {
      const ear = [
        [side * 14, 8],
        [side * 46, -4],
        [side * 40, 13],
        [side * 17, 22],
      ]
      hull(b, mid.shade, ear)
      hull(
        b,
        mid.rim,
        ear.map(([u, v]) => [u * 0.88, v * 0.8 + 3]),
      )
    }
    hull(b, mid.shade, [
      [-21, 2],
      [21, 2],
      [23, 24],
      [13, 62],
      [8, 72],
      [-8, 72],
      [-13, 62],
      [-23, 24],
    ])
    hull(b, '#3d5262', [
      [-17, 4],
      [13, 4],
      [15, 24],
      [7, 60],
      [-7, 60],
      [-17, 24],
    ])
    hull(b, mid.rim, [
      [-6, 6],
      [4, 6],
      [3, 52],
      [-3, 52],
    ])
    d(mid.shade, -8, 60, 16, 9)
    d('#1b2a3a', -7, 61, 14, 6)
    d(mid.rim, -4, 61, 5, 1)
    for (let n = 0; n < 40; n++) d(n % 3 ? '#4f6b5c' : '#6f8a5e', b.rnd() * 34 - 17, b.rnd() * 11, 2, 3)
    for (const side of [-1, 1]) {
      disk('#1b2a3a', side * 15, 26, 5, lid ? 1 : 4)
      if (!lid) {
        d('#e2d79a', side * 15 - 2, 24, 4, 3)
        d('#fff3bb', side * 15 - 2, 24, 2, 1)
      } else d(mid.rim, side * 15 - 5, 26, 10)
    }
  },
  6,
)

const act = {
  name: 'stag',
  large: true,
  fade: 2.4,
  lasts: 12,
  start: (it) => (it.up = 0),
  begin: (it) => (it.left = 0),
  hold: (it) => (it.up = 1),
  step(it, w, dt) {
    // It stays as long as she does, but no longer than anybody would.
    const stays = w.quiet > 0.6 && it.age < 22
    if (stays && !it.up) sound(it, w, 'bough', { pitch: 0.72, volume: 0.65 })
    it.up = toward(it.up, stays ? 1 : 0, dt * 0.22)
    if (!stays && it.up === 0) it.over = true
  },
  lift: (it) => R(26 * smooth(it.up)),
  /** The two trees, whether anybody looks or not. */
  stay(it, { ctx, d }) {
    const y = groundAt(it, it.x) + 16 - (it.shown > 0 ? this.lift(it) : 0)
    ctx.drawImage(antlers(), R(it.x) - 75, R(y) - 99)
    if (!it.up) for (const side of [-1, 1]) d(mid.body, it.x + side * 9 - 8, y - 3, 17, 5)
  },
  paint(it, { ctx, d }, s) {
    const y = groundAt(it, it.x) + 16 - this.lift(it)
    const { t } = s
    const lid = it.up < 0.7 || t % 5.6 > 5.35 ? 1 : 0
    // Its shoulders are what one took for the bank they stood on.
    for (let v = 0; v < 58; v++) {
      const half = 26 + 74 * Math.sqrt(v / 58)
      d(mid.shade, it.x - half, y + 34 + v, 2 * half, 1)
      if (v % 3 === 0) d(mid.rim, it.x - half + S(v) * 3, y + 34 + v, 2 + (v % 5), 1)
    }
    const ear = t % 7.3 > 7 ? 1 : 0
    face(ctx, it.x + R(clampTo(seen(it, s.w).x * -0.02, 3)), y + ear, lid)
    // What it breathes out drifts across the flats.
    if (s.w.reduced || lid) return
    for (let n = 0; n < 6; n++) {
      const age = (t * 0.23 + n / 6) % 1
      const side = n % 2 ? 1 : -1
      d(
        mid.mist,
        it.x + side * (6 + age * 44),
        y + 66 + 5 * S(age * 5 + n),
        8 + age * 14,
        age < 0.7 ? 2 : 1,
      )
    }
  },
}
const clampTo = (v, most) => Math.max(-most, Math.min(most, v))

export const stag = {
  act,
  on: 'flats',
  id: 'stag',
  x: -8400 + 106 * 16,
  comes: { still: 7, rest: 40, after: 1 },
}
