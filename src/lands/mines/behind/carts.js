import { poses } from '../../kit/behind/marks.js'
import { alongOf, groundAt, sound } from '../../kit/behind/stage.js'
import { iron } from '../../kit/parts/rides/art.js'
import { dashes } from './hearing.js'

// Nine carts go over a trestle far behind the wall, and nobody drives them. Their bell is heard three seconds
// after they have gone, and that is when one sees it ring as well.
const R = Math.round
const [many, apart, pace, wings, late] = [9, 35, 92, 210, 3]
const long = (many - 1) * apart
const [ink, body, edge, side] = ['#0b0e20', '#4a2c40', '#8a5a5c', '#33243a']

const cart = poses(34, 26, ({ d, disk, rnd }, n) => {
  // Every one of them is loaded differently, and the fifth is empty.
  for (let k = 0; k < n * 5; k++) rnd()
  if (n !== 4)
    for (let u = -10; u < 11; u += 3) {
      const r = 2 + R(2 * rnd())
      disk(ink, u, -15 - r, r + 1)
      disk(['#41306e', '#2f5f73', '#3a3656'][n % 3], u, -15 - r, r)
      if (rnd() < 0.5) d(['#d9b8f2', '#7fdbe6', '#a9a2c0'][n % 3], u - 1, -16 - r, 1, 1)
    }
  for (let y = 0; y < 11; y++) {
    const half = 14 - R(y * 0.3)
    d(ink, -half - 1, -15 + y, 2 * half + 2)
    d(y ? body : edge, -half, -15 + y, 2 * half)
    d(side, 4, -14 + y, half - 4)
  }
  for (const u of [-8, 1]) d(ink, u, -14, 1, 10)
  d(ink, -17, -5, 34, 2)
  for (const u of [-8, 8]) {
    disk(ink, u, -3, 3)
    disk(iron.face, u, -3, 1)
  }
})

export const carts = (options) => ({
  act: {
    name: 'carts',
    large: true,
    passes: true,
    fade: 1,
    lasts: 12,
    begin(it, w) {
      it.middle = it.homeX || alongOf(it, w) * it.layer.rate
      it.x = it.middle - wings
      it.rang = null
    },
    // Without motion they stand in six places one after the other, and then the ring.
    hold(it, w) {
      it.x = it.middle - wings + (Math.min(5, Math.floor(it.age / 1.4)) * (2 * wings + long)) / 5
      if (it.age > 8.4 + late - 2) ring(it, w)
    },
    step(it, w, dt) {
      const before = Math.floor(it.x / 70)
      it.x += pace * dt
      if (it.rang === null && Math.floor(it.x / 70) !== before)
        sound(it, w, 'wheels', { volume: 0.55, dx: -long / 2 })
      const gone = it.x - long - it.middle - wings
      if (gone > late * pace) ring(it, w)
      if (it.rang !== null && w.time - it.rang > 3.4) it.over = true
    },
    // A bell in the land, and from then on there is a lamp in the last one. Whose it is nobody asks.
    hear(it, name) {
      if (name === 'bell') it.lamp = true
    },
    paint(it, b, s) {
      const { d, ctx } = b
      for (let n = many - 1; n >= 0; n--) {
        const x = R(it.x - n * apart)
        if (x < s.left - 40 || x > s.right + 40) continue
        const y = R(groundAt(it, x)) - 1
        const jolt = !s.w.reduced && (x + n * 31) % 46 < 4 ? 1 : 0
        if (n < many - 1) d(ink, x - apart / 2 - 3, y - 6, 7, 2)
        cart(ctx, x, y - jolt, n)
        if (n || it.lamp) continue
        d('#605878', x + 15, y - 14, 2, 3)
      }
      if (it.lamp) {
        const x = R(it.x - long)
        const y = R(groundAt(it, x))
        d(ink, x - 3, y - 25, 7, 9)
        d('#ffcc87', x - 2, y - 24, 5, 7)
        d('#fff3bb', x - 1, y - 22, 2, 4)
        s.shine(x, y - 20, 34, '#ffcc87', 0.8)
      }
      if (it.rang === null) return
      const past = s.w.time - it.rang
      const { x, y } = it.bell
      if (s.w.reduced) for (let n = 0; n < 3; n++) dashes(b, '#ffcc87', x, y, 34 + n * 34)
      else dashes(b, past < 1.6 ? '#ffcc87' : '#8a6a6c', x, y, past * 76)
    },
  },
  ...options,
})

function ring(it, w) {
  if (it.rang !== null) return
  it.rang = w.time
  it.bell = { x: it.middle, y: groundAt(it, it.middle) - 22 }
  const { x } = it
  it.x = it.middle
  sound(it, w, 'handbell', { volume: 0.8 })
  it.x = x
}
