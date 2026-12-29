import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { answer } from './answer.js'

// The wine door. It has no handle and no keyhole on the cellar side, and it was open once: until half a second before
// the beginning, when it had finished falling shut behind somebody. Inside there is a latch.
const R = Math.round
const [ink, shade, dark, wood, face, light, rim] = [
  '#2a2440',
  '#2f1f36',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#fff3bb',
]
const [wide, high] = [32, 48]
export const shuts = -0.5
const swings = 4.5

const latch = {
  layer: 1,
  reach: 18,
  start(it, w) {
    it.door = it.land.things.find((one) => one.name === 'cellar-door')
    if (w.on(it.land, 'cellar')) it.door.away = true
  },
  prompt: (it, w) => (it.door.away || w.hero.x > it.x + 12 ? null : 'Open'),
  use(it, w) {
    it.door.away = true
    w.noise('loosen', it.x, it.y - 20)
    w.call('creak', it.x, it.y - 20, it, 200)
    w.puff({ x: it.x + 24, y: it.y - 4, count: 12, spread: 40, life: 0.8, colors: [light, '#c99e78'] })
    done(w, it, { x: it.x + 18, sets: 'cellar' })
    return 'operate'
  },
  paint(it, b, w) {
    const { t } = it.land.kept
    const [x, y] = [R(it.x) + 8, R(it.y)]
    // How far it stands open, 0 to 1.
    const gap = w.on(it.land, 'cellar') ? 1 : Math.max(0, Math.min(1, (shuts - t) / swings))
    if (!it.door.away) {
      // Shut: the latch on this side, polished by one thumb.
      b.d(ink, x - 6, y - 26, 6, 10)
      b.d(light, x - 5, y - 25, 4, 3)
      b.d(face, x - 5, y - 21, 4, 4)
      return
    }
    // Its leaf stands edge on against the jamb, and the more it falls shut the more one sees of it.
    const leaf = Math.max(5, R(wide * (1 - gap)))
    b.d(ink, x, y - high, leaf, high)
    b.d(wood, x + 1, y - high + 1, leaf - 2, high - 2)
    for (let u = 6; u < leaf - 2; u += 6) b.d(dark, x + u, y - high + 1, 1, high - 2)
    b.d(face, x + leaf - 2, y - high + 1, 1, high - 2)
    for (const v of [8, 36]) b.d(shade, x, y - high + v, leaf, 3)
    if (gap < 0.02) return
    // The light that comes out grows as narrow as the gap.
    const beam = R(70 * gap)
    b.d(rim, x + leaf, y - 1, Math.max(2, R(beam * 0.4)), 1)
    b.d(light, x + leaf, y, beam, 1)
    emit(b.ctx, x + leaf + 8, y - 20, 30 + 60 * gap, warm, 0.4 + 0.5 * gap)
  },
}
export const doorLatch = () => ({ kind: latch, id: 'latch', w: 16, h: 40 })

/** From the cellar one can only knock. Something goes past behind it, through the light under the door. */
export const wineDoor = () =>
  answer({
    w: 16,
    h: 40,
    says: 'Knock',
    voice: ['hollow', 'knock-back'],
    there: (t, it) => !it.door.away,
    begins: (it) => (it.door = it.land.things.find((one) => one.name === 'cellar-door')),
    draw({ d }, x, y, age) {
      if (age < 0.2 || age > 2) return
      d(ink, x - 6 + R(9 * age), y - 2, 7, 2)
    },
  })

// ---- what lies behind it

const glass = still(12, 30, ({ d }) => {
  d(ink, 0, 9, 12, 21)
  d(ink, 3, 0, 6, 10)
  d('#5e5470', 1, 10, 10, 19)
  d('#96747a', 1, 10, 2, 17)
  d('#47405a', 9, 11, 2, 18)
  d('#5e5470', 4, 3, 4, 8)
  d('#c57351', 4, 1, 4, 3)
  d('#f6e7bd', 1, 14, 10, 12)
})

// Nine by nine pixels each, on a label: six kinds of weather, each over a place it belongs to.
const [grey, blue, pale] = ['#75636a', '#4a8ea6', '#8cc6d0']
const pictures = [
  ({ d }, x, y) => {
    for (const [u, v] of [
      [1, 0],
      [4, 1],
      [7, 0],
      [2, 3],
      [6, 3],
    ])
      d(blue, x + u, y + v, 1, 2)
    for (const u of [1, 3, 5, 7]) d('#8f4d49', x + u, y + 5 + (u % 3), 1, 5 - (u % 3))
  },
  ({ d, disk }, x, y) => {
    disk(grey, x + 4, y + 6, 4)
    d(light, x + 3, y + 4, 3, 4)
    for (const [u, v] of [
      [0, 0],
      [3, 1],
      [7, 0],
      [8, 4],
    ])
      d(blue, x + u, y + v)
  },
  ({ d, line }, x, y) => {
    d('#8f4d49', x + 3, y + 4, 2, 6)
    line(grey, x + 4, y + 4, x + 8, y + 2, 2)
    for (const v of [0, 2, 6]) d(blue, x + (v % 4), y + v, 5)
  },
  ({ d }, x, y) => {
    d(grey, x + 3, y + 4, 4, 4)
    d(grey, x + 3, y, 1, 4)
    d(grey, x + 5, y, 1, 4)
    for (const v of [6, 9]) d(pale, x, y + v, 9)
  },
  ({ d, line }, x, y) => {
    line('#c57351', x + 5, y, x + 3, y + 4)
    line('#c57351', x + 3, y + 4, x + 6, y + 4)
    line('#c57351', x + 6, y + 4, x + 4, y + 7)
    d(blue, x, y + 6, 3, 3)
    line(ink, x + 2, y + 8, x + 6, y + 9)
  },
  ({ d, line }, x, y) => {
    for (const u of [1, 5]) line('#d99a5f', x + u, y + 3, x + u + 3, y)
    for (const u of [1, 5]) d(ink, x + u - 1, y + 3, 2, 2)
    d(grey, x + 5, y + 6, 4, 4)
    d(grey, x + 7, y + 4, 2, 2)
  },
  null,
  ({ d }, x, y) => {
    d(ink, x + 2, y, 5, 1)
    d(ink, x + 1, y + 1, 1, 5)
    d(ink, x + 7, y + 1, 1, 5)
    d('#c57351', x, y + 4, 2, 4)
    d('#c57351', x + 7, y + 4, 2, 4)
  },
]
const lasts = 5

const bottle = {
  layer: -1,
  reach: 2,
  touchedBy: { fork: true },
  acceptsTool: (it) => it.n < 7,
  prompt: (it, w) =>
    it.n === 7 ? (w.time - (it.land.state.toast ?? -9) < lasts ? null : 'Drink') : 'Tap',
  use(it, w, h) {
    if (it.n < 7) {
      it.land.state.glass = it.n
      w.play(it, it.n % 5, { name: 'glass-chime', up: 32, range: 120 })
      return 'operate'
    }
    it.land.state.toast = w.time
    w.keep(it)
    h.holds = null
    w.play(it, 2, { name: 'glass-chime', up: 32, range: 120 })
    return 'operate'
  },
  step(it, w) {
    // They drink back.
    if (it.n !== 7) return
    const age = w.time - (it.land.state.toast ?? -9)
    if (age > 1.4 && age < 2 && it.answered !== it.land.state.toast) {
      it.answered = it.land.state.toast
      w.play(it, 4, { name: 'glass-chime', up: 74, aside: -72, range: 200 })
      w.noise('spoon', it.x - 72, it.y - 60)
    }
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.land.state.glass === it.n) {
      b.d(light, x - 5, y + 1, 10, 2)
      b.d(rim, x - 2, y - 28, 4, 3)
    }
    if (it.n === 6) {
      // One is empty, and has no label.
      b.d(ink, x - 6, y - 21, 12, 21)
      b.d(ink, x - 3, y - 30, 6, 10)
      b.d('#96747a', x - 5, y - 20, 1, 18)
      b.d('#47405a', x - 4, y - 20, 9, 19)
      b.d('#96747a', x - 2, y - 28, 1, 8)
      return
    }
    glass(b.ctx, x, y)
    pictures[it.n](b, x - 4, y - 15)
  },
}
export const bottles = (n) => ({ kind: bottle, id: 'bottle-' + n, n, w: 12, h: 30 })

// ---- a round window that looks up into the supper, although there are two storeys between

const round = {
  layer: -2,
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y) - 24]
    const r = 23
    b.disk(ink, x, y, r + 4)
    b.disk('#8f4d49', x, y, r + 3)
    b.disk(light, x, y, r + 1)
    b.disk('#a8664f', x, y, r)
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x - 21, y - 15, 42, 33)
    b.ctx.clip()
    b.disk('#d99a5f', x, y, 21)
    b.disk(light, x, y - 4, 13)
    // The lamp, the five, the table, from below.
    b.d(ink, x - 1, y - 20, 2, 8)
    b.d(rim, x - 4, y - 12, 8, 3)
    const age = w.time - (it.land.state.toast ?? -9)
    const up =
      age > 1.4 && age < lasts ? (w.reduced ? 1 : Math.min(1, (age - 1.4) * 4, (lasts - age) * 3)) : 0
    for (const [n, u] of [-15, -8, -2, 6, 13].entries()) {
      const v = y + 2 - (n % 2)
      b.d(ink, x + u - 3, v - 3, 7, 14)
      b.d(['#a45658', '#6d7a98', '#8a5a86', '#47405a', '#7b7488'][n], x + u - 2, v + 3, 5, 8)
      b.d('#ffda9e', x + u - 1, v - 1, 4, 4)
      b.d(['#8a5a86', '#efa855', '#543751', ink, '#fce2bb'][n], x + u - 2, v - 3, 6, 2)
      const lift = R(9 * up)
      b.d(rim, x + u + 3, v + 5 - lift, 2, 3)
      if (up) b.d('#ffda9e', x + u + 3, v + 8 - lift, 2, lift > 2 ? 3 : 1)
    }
    b.d(ink, x - 21, y + 10, 42, 9)
    b.d('#f1e6c8', x - 21, y + 11, 42, 3)
    b.d('#d5c3a4', x - 21, y + 14, 42, 5)
    b.ctx.restore()
    b.d(ink, x - 1, y - r, 2, 2 * r)
    b.d('#8f4d49', x, y - r, 1, 2 * r)
    emit(b.ctx, x, y, 90, warm, 0.8 + 0.3 * up)
  },
}
export const roundWindow = () => ({ kind: round, id: 'round-window', w: 54, h: 54, free: true })
