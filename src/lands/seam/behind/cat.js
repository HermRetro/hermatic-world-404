import { hull, limb, once, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, seen, sound } from '../../kit/behind/stage.js'
import { floorOf, surface } from '../parts/sides.js'

// The cat of the front desk as those see her who are in the tank. First come the ears, over the edge of the desk,
// then the rest of a face as large as a house, and it is only she.
const R = Math.round
const S = Math.sin
const fur = { shade: '#5b3e4d', face: '#94715f', light: '#c0967a', dark: '#46303f', nose: '#c57351' }
const [wide, high] = [250, 210]
const eyes = [-56, 56]

const face = once(wide, high, (b) => {
  const { d, disk, ctx } = b
  ctx.translate(wide / 2, 0)
  for (const side of [-1, 1]) {
    // Her ears, and what is dark in them.
    hull(b, fur.shade, [
      [side * 34, 60],
      [side * 92, 2],
      [side * 110, 92],
    ])
    hull(b, fur.face, [
      [side * 40, 60],
      [side * 90, 8],
      [side * 104, 92],
    ])
    hull(b, fur.dark, [
      [side * 58, 62],
      [side * 88, 24],
      [side * 97, 84],
    ])
  }
  disk(fur.shade, 0, 134, 120, 88)
  disk(fur.face, 0, 135, 117, 86)
  disk(fur.light, 0, 172, 62, 42)
  // Three stripes on her brow and three on each cheek.
  for (const [u, long] of [
    [-22, 26],
    [0, 38],
    [22, 26],
  ]) {
    for (let v = 0; v < long; v++) d(fur.dark, u - 3 + (u * v) / 160, 54 + v, 7 - (v / long) * 5, 1)
    for (const side of [-1, 1])
      for (let n = 0; n < 34; n++)
        d(fur.dark, side * (112 - n) - (side > 0 ? 1 : 0), 140 + u * 0.8 + n * 0.16, 2, 5 - n / 9)
  }
  for (let n = 0; n < 70; n++)
    d(n % 3 ? fur.light : fur.shade, (b.rnd() - 0.5) * 190, 78 + b.rnd() * 110, 1, 5)
  hull(b, fur.nose, [
    [-13, 152],
    [13, 152],
    [0, 166],
  ])
  d(fur.dark, -1, 164, 3, 12)
  for (const side of [-1, 1]) {
    limb(b, fur.dark, [
      [0, 176, 1.4],
      [side * 14, 184, 1.4],
      [side * 30, 178, 1],
    ])
    for (const v of [-8, 2, 12])
      limb(b, '#e8cf98', [
        [side * 34, 168 + v * 0.5, 0.6],
        [side * 118, 160 + v * 2.6, 0.5],
      ])
  }
})

const lidOf = (it, w) => {
  // She shuts them slowly for whoever sits down. Everybody who has a cat knows what that means.
  const slow = it.greets > 0 ? smooth(Math.sin(Math.min(1, it.greets / 3) * Math.PI) * 1.4) : 0
  const quick = !w.reduced && it.age % 6.3 > 6.12 ? 1 : 0
  return Math.max(slow, quick)
}

function eye(b, x, y, look, shut) {
  const { d, disk } = b
  const open = R(25 * (1 - shut))
  if (open < 3)
    return void limb(b, fur.dark, [
      [x - 40, y + 3, 1.5],
      [x, y + 9, 2],
      [x + 40, y + 3, 1.5],
    ])
  disk(fur.dark, x, y, 45, open + 3)
  disk('#8a7a3a', x, y, 42, open)
  disk('#d6b04c', x, y + 1, 38, Math.max(1, open - 3))
  disk('#ffdf85', x - 6, y + 2, 25, Math.max(1, open - 9))
  // The slit follows her, but never leaves the eye.
  const at = x + look
  disk('#17122a', at, y, 9, Math.max(1, open - 2))
  d('#fff3bb', at - 14, y - open * 0.5, 7, 5)
}

// What stands on the desk before her: from where to where, in the pixels of its own layer.
const things = [
  [20, 160],
  [285, 375],
  [510, 610],
  [660, 800],
  [880, 1040],
  [1110, 1190],
]
const desk = { rate: 0.28, period: 1280 }
/** How far beside the middle of the picture there is the most room for two eyes. */
function clearing(w) {
  const hidden = (at) => {
    const middle = w.hero.x * desk.rate + at
    let n = 0
    for (const u of eyes)
      for (let x = middle + u - 36; x <= middle + u + 36; x += 12)
        if (things.some(([a, b]) => mod(x) > a && mod(x) < b)) n++
    return n + Math.abs(at) / 400
  }
  return [40, -40, 90, -90, 140, -140].reduce((best, at) => (hidden(at) < hidden(best) ? at : best))
}
const mod = (x) => ((x % desk.period) + desk.period) % desk.period

/** `rooms`: where she has to swim for it. Without the small cat at the tank there is no large one either. */
export const catFace = (rooms) => ({
  act: {
    name: 'cat',
    large: true,
    passes: true,
    fade: 1.2,
    lasts: 14,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + clearing(w)
      it.up = w.reduced ? 1 : 0
      it.look = it.greets = it.calm = 0
      it.called = false
    },
    hold(it, w) {
      it.look = R(Math.max(-1, Math.min(1, -seen(it, w).x / 90))) * 20
    },
    step(it, w, dt) {
      const leaves = it.age > 24
      it.up = toward(it.up, leaves ? 0 : 1, dt * (it.up < 0.32 && !leaves ? 0.09 : 0.3))
      // When the bell of the plaster library rings behind her she looks there instead.
      const goal = it.land.state.bell > 0 ? -26 : -seen(it, w).x * 0.22
      it.look = toward(it.look, Math.max(-26, Math.min(26, goal)), dt * 34)
      // In the water nobody sits down. Whoever keeps still there is meant as well.
      it.calm = Math.hypot(w.hero.vx, w.hero.vy) < 6 ? it.calm + dt : 0
      if ((w.quiet >= 1 || it.calm > 2.5) && it.up === 1 && !it.called) {
        it.called = true
        it.greets = 3
        sound(it, w, 'purr', { volume: 0.7 })
      }
      it.greets = Math.max(0, it.greets - dt)
      if (leaves && it.up === 0) it.over = true
    },
    paint(it, b, s) {
      const foot = s.foot
      const y = R(foot - 172 * smooth(it.up) + (s.w.reduced ? 0 : 2 * S(it.age * 0.9)))
      b.ctx.drawImage(face(), R(it.x) - wide / 2, y)
      for (const u of eyes) eye(b, R(it.x) + u, y + 116, it.look, lidOf(it, s.w))
    },
  },
  comes: {
    rooms,
    after: 8,
    chance: 0.6,
    rest: 170,
  },
})

const leg = once(74, 330, (b) => {
  const { d, disk } = b
  for (let v = 0; v < 330; v++) {
    const half = 27 + 5 * S(v * 0.012 + 1)
    d(fur.shade, 37 - half, v, half * 2, 1)
    d(fur.face, 39 - half, v, half * 2 - 5, 1)
    d(fur.light, 41 - half, v, 7, 1)
    if (v % 46 < 12 && v < 280) d(fur.dark, 39 - half + (v % 46), v, half * 2 - 6 - (v % 46), 1)
  }
  disk(fur.shade, 37, 306, 36, 22)
  disk(fur.light, 37, 304, 34, 20)
  for (const u of [22, 37, 52]) d(fur.shade, u, 308, 2, 16)
  for (const u of [14, 30, 45, 60]) {
    d('#e8cf98', u, 322, 2, 5)
    d('#fff3bb', u, 326, 1, 3)
  }
})

/** A paw from above: it feels about in the water, twice, and stops at once if she is right under it. */
export const paw = (rooms) => ({
  act: {
    name: 'paw',
    large: true,
    passes: true,
    fade: 0.4,
    lasts: 7,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + (w.hero.dir || 1) * 70
      it.down = w.reduced ? 0.8 : 0
      it.beat = 0
      if (!w.reduced) sound(it, w, 'splash', { volume: 0.6 })
    },
    hold() {},
    step(it, w, dt) {
      const near = Math.abs(seen(it, w).x) < 60 && w.hero.y < floorOf(19)
      const goal =
        it.age > 9 ? 0 : near && it.down > 0.4 ? it.down : 0.62 + 0.38 * Math.sin(it.beat * 2.4)
      if (!near) it.beat += dt
      it.down = toward(it.down, goal, dt * (it.age > 9 ? 0.8 : 1.1))
      if (it.age > 9 && it.down === 0) it.over = true
    },
    paint(it, b, s) {
      // How deep the arm reaches, from the skin of the water. Above it one sees it as well.
      const skin = R(surface * it.layer.rate)
      const y = skin - 330 + R(150 * smooth(it.down))
      b.ctx.drawImage(leg(), R(it.x) - 37, y)
      if (it.down < 0.05) return
      for (let n = 0; n < 4; n++) b.d('#b7e3d0', it.x - 46 - n * 9, skin + (n % 2), 7, 1)
      for (let n = 0; n < 4; n++) b.d('#b7e3d0', it.x + 40 + n * 9, skin + (n % 2), 7, 1)
    },
  },
  comes: {
    rooms,
    after: 10,
    chance: 0.55,
    rest: 130,
  },
})
