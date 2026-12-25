import { emit } from '../../../lighting/lights.js'
import { limb, once } from '../../kit/behind/marks.js'
import { alongOf } from '../../kit/behind/stage.js'
import { ink, spines } from '../look/tones.js'
import { first, last } from '../parts/line.js'
import { across, isWet } from '../parts/sides.js'
import { drawFish } from '../parts/shoal.js'

// Who lives in the library behind the sea, besides the cat. It is this library, and whoever looks long enough may
// find it out: there is a tank on its desk.
const R = Math.round
const S = Math.sin
const swims = (w) => isWet(w, w.hero.x, w.hero.y - 10)

/** The tank on the giant desk, as large as a matchbox. The line in it goes wherever the real one goes. */
export const tinyTank = {
  act: {
    name: 'tank',
    paint(it, { d }, s) {
      const [x, y] = [R(it.x) - 15, R(it.y) - 15]
      const { land } = it
      const part = (land.state.line - across(first)) / (across(last) - across(first))
      const cut = R(1 + 27 * Math.max(0, Math.min(1, part)))
      d('#1a1530', x - 1, y - 1, 32, 17)
      d('#8a5a4c', x, y, 30, 15)
      d('#d6a066', x, y, cut, 14)
      d('#2f7f97', x + cut, y, 30 - cut, 14)
      d('#5fb3ae', x + cut, y, 30 - cut, 1)
      for (const [u, v, h] of [
        [4, 9, 5],
        [9, 7, 7],
        [16, 10, 4],
        [22, 6, 8],
        [26, 9, 5],
      ])
        d(u < cut ? '#73463f' : '#1f6656', x + u, y + v, 2, h)
      d('#fff3bb', x + cut, y - 1, 1, 16)
      s.shine(x + cut, y + 7, 16, 0xfff3bb, 0.7)
      // One white grain, and it is where she is.
      const [u, v] = [(s.w.hero.x - land.left) / 3200, (s.w.hero.y - land.top) / 960]
      d(
        '#ffffff',
        x + 1 + 27 * Math.max(0, Math.min(1, u)),
        y + 1 + 11 * Math.max(0, Math.min(1, v)),
        1,
        2,
      )
    },
  },
}

const chair = once(76, 84, ({ d, disk }) => {
  disk('#36253c', 38, 26, 31, 25)
  d('#36253c', 7, 26, 63, 58)
  disk('#7d4350', 38, 27, 28, 23)
  d('#7d4350', 10, 27, 57, 57)
  for (const [u, v] of [
    [24, 24],
    [38, 20],
    [52, 24],
    [30, 38],
    [46, 38],
  ])
    d('#4a2f3a', u, v, 2, 2)
  d('#a4566a', 14, 14, 3, 30)
  d('#36253c', 0, 50, 14, 34)
  d('#8f4f58', 1, 51, 11, 33)
  d('#36253c', 62, 50, 14, 34)
  d('#8f4f58', 64, 51, 11, 33)
})
const warm = '#ffcc87'
function lampBeside({ ctx, d, disk }, x, y, lit = true) {
  d('#36253c', x + 54, y - 88, 3, 90)
  for (let v = 0; v < 15; v++)
    d(lit ? '#c98259' : '#5b3e4d', x + 47 - v * 0.6, y - 104 + v, 17 + v * 1.2, 1)
  if (!lit) return
  d(warm, x + 39, y - 89, 34, 2)
  disk('#ffcc8722', x + 56, y - 74, 44, 26)
  emit(ctx, x + 56, y - 84, 80, 0xffcc87, 0.5)
}
const cupOf = ({ d }, x, y) => {
  d('#e8cf98', x, y - 11, 9, 9)
  d('#a08263', x + 7, y - 9, 4, 5)
}
/** A hand on the arm of the chair, and now and then the leaf that it turns. */
function hand({ d }, s, x, y) {
  d('#e8cf98', x + 26, y - 37, 11, 5)
  const turn = (s.t % 9) / 0.8
  d('#fff3bb', x - 12, y - 50, 24, 13)
  d('#a08263', x, y - 50, 1, 13)
  if (turn < 1) d('#e8cf98', x + 12 - turn * 22, y - 52 - 5 * S(turn * Math.PI), 11, 14)
}
const sitting = (cups) => (b, s) => {
  const [x, y] = [0, 0]
  lampBeside(b, x, y)
  // Of whoever reads one sees the hair, over the back of the chair.
  b.disk('#241a35', x + 2, y - 72, 13, 10)
  b.ctx.drawImage(chair(), x - 38, y - 76)
  hand(b, s, x, y)
  for (let n = 0; n < cups; n++) cupOf(b, x + 44 + n * 13, y - 6)
}
/** Always there and never explained: what one sees of him changes from visit to visit. */
export const readings = [
  sitting(1),
  sitting(2),
  (b, s) => {
    // Nobody sits there now, and the lamp is on. The book lies open on the arm.
    const [x, y] = [0, 0]
    lampBeside(b, x, y)
    b.ctx.drawImage(chair(), x - 38, y - 76)
    b.d('#fff3bb', x + 22, y - 31, 9, 3)
    b.d('#e8cf98', x + 31, y - 32, 9, 4)
    cupOf(b, x + 44, y - 6)
    cupOf(b, x + 57, y - 6)
  },
  (b, s) => {
    // Asleep. The lamp has been put out by somebody else, and there is a blanket.
    const [x, y] = [0, 0]
    lampBeside(b, x, y, false)
    b.disk('#241a35', x + 8, y - 70 + R(S(s.t * 0.8)), 13, 10)
    b.ctx.drawImage(chair(), x - 38, y - 76)
    b.d('#4d6a5c', x - 26, y - 34 + R(S(s.t * 0.8)), 56, 34)
    b.d('#7fa38a', x - 26, y - 34 + R(S(s.t * 0.8)), 56, 2)
  },
]

const fellAfter = 95
/** `rooms` where she has to be for it. Four books go over the edge of a far shelf, one after the other, and there is no sound of it at all. */
export const falling = (rooms) => ({
  act: {
    name: 'falling',
    passes: true,
    fade: 0.3,
    lasts: 5,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + 90 * (w.hero.dir || 1)
      it.land.state.fell = w.time
    },
    hold() {},
    step(it) {
      if (it.age > 6) it.over = true
    },
    paint(it, { d }, s) {
      for (let n = 0; n < 4; n++) {
        const t = s.w.reduced ? 0.7 : it.age - n * 0.7
        if (t < 0) continue
        const y = s.foot - 236 + 60 * t * t
        const flat = Math.abs(Math.cos(t * 2.2 + n))
        const [w, h] = [6 + 20 * (1 - flat), 6 + 20 * flat]
        d(ink, it.x + n * 13 - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2)
        d(spines[n % 5], it.x + n * 13 - w / 2, y - h / 2, w, h)
        d('#e8cf98', it.x + n * 13 - w / 2 + 2, y + h / 2 - 3, w - 2, 2)
      }
    },
  },
  comes: { rooms, after: 25, chance: 0.4, rest: 260 },
})

const four = ['balloons', 'hermits', 'poem', 'potatoes']
/** A minute and a half later four fish go by, one after the other. They are bound in the same four colours. */
export const sameFish = {
  act: {
    name: 'same',
    passes: true,
    fade: 1,
    lasts: 8,
    begin(it, w) {
      it.land.state.fell = null
      it.middle = alongOf(it, w) * it.layer.rate
      it.x = it.middle - (w.reduced ? 0 : 360)
      it.y = (w.hero.y - 60) * it.layer.rate
    },
    hold() {},
    step(it, w, dt) {
      it.x += 34 * dt
      if (it.x > it.middle + 480) it.over = true
    },
    paint(it, { ctx }, s) {
      for (const [n, name] of four.entries())
        drawFish(ctx, name, it.x - n * 34, it.y + 7 * S(s.t * 1.2 + n) + (n % 2) * 12, 1, 0)
    },
  },
  comes: {
    when: (w, it) =>
      it.land.state.fell !== undefined &&
      it.land.state.fell !== null &&
      w.time - it.land.state.fell > fellAfter &&
      swims(w),
    rest: 10,
  },
}

const skin = { back: '#2a1d34', rim: '#7d5750', glass: '#fff3bb' }
/** Over the brim of the tank: eight thin legs, and a pair of spectacles in which the lamp stands. */
export const etta = {
  act: {
    name: 'etta',
    large: true,
    passes: true,
    fade: 1.6,
    lasts: 9,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate
    },
    hold(it) {
      if (it.age > 6) it.over = true
    },
    step(it, w) {
      if (it.age > 5 && !(it.land.state.feeding && it.age < 40)) it.over = true
    },
    paint(it, b, s) {
      const [x, y] = [R(it.x), s.top - 6 + R(24 * Math.min(1, it.shown))]
      for (let n = 0; n < 8; n++) {
        const side = n < 4 ? -1 : 1
        const k = n % 4
        const stir = 5 * S(s.t * 1.1 + n * 1.7)
        const knee = [x + side * (60 + k * 34), y - 6 - k * 5 + stir]
        const foot = [x + side * (96 + k * 40), y + 74 - k * 9 + stir]
        limb(
          b,
          skin.rim,
          [
            [x + side * 16, y + 14, 5],
            [...knee, 4],
            [...foot, 1.5],
          ],
          1,
          -1,
        )
        limb(b, skin.back, [
          [x + side * 16, y + 14, 5],
          [...knee, 4],
          [...foot, 1.5],
        ])
      }
      b.disk(skin.rim, x, y + 8, 41, 31)
      b.disk(skin.back, x, y + 7, 40, 30)
      for (const u of [-15, 15]) {
        b.disk('#d6a066', x + u, y + 22, 13)
        b.disk('#5b3e4d', x + u, y + 22, 11)
        b.disk(S(s.t * 0.5) > 0 ? skin.glass : '#ffcc87', x + u - 3, y + 18, 5, 4)
      }
      b.d('#d6a066', x - 3, y + 20, 7, 2)
      // Flakes, each as large as a plate, that take their time.
      for (let n = 0; n < 14; n++) {
        const part = (s.t * 0.05 + n * 0.137) % 1
        const u = x + ((n * 67) % 380) - 190 + 14 * S(s.t * 0.7 + n)
        const v = y + 60 + part * 300
        const w = 5 + 7 * Math.abs(S(s.t * 0.9 + n * 2))
        b.d('#5b3440', u - w - 1, v - 1, w * 2 + 2, 4)
        b.d(n % 3 ? '#e6a868' : '#c57351', u - w, v, w * 2, 2)
      }
    },
  },
  comes: { when: (w, it) => !!it.land.state.feeding && swims(w), rest: 4 },
}
