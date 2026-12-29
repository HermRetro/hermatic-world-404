import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor, still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { faded, lying, standing } from './wood.js'

// The stalls at the bottom of the lake still work, only everything takes a little longer there.
const R = Math.round
const S = Math.sin
// Wood and paint as the water lets them look.
const drowned = { deep: '#0a1626', dark: '#1d3d4a', body: '#275562', face: '#3d7680', light: '#66a6a2' }
const rust = ['#4a3350', '#7d5a80', '#a87a8a']

// ---- the hoopla: a ring sinks for four seconds, and never quite onto a post

const posts = [
  [-22, 12],
  [-9, 17],
  [5, 10],
  [18, 14],
]
const hoopla = toy({
  id: 'hoopla',
  w: 60,
  h: 40,
  layer: -1,
  word: prompts.throw,
  lasts: 4.4,
  does: (it, w) => void w.noise('whoosh', it.x, it.y - 40, { volume: 0.5 }),
  lives(it, w) {
    const since = w.time - it.at
    if (it.rang === it.times || since < 3.95) return
    it.rang = it.times
    // Every fifth one stays on.
    w.noise(it.times % 5 ? 'plip' : 'handbell', it.x, it.y - 10)
  },
  paint(b, x, y, u, it) {
    lying(b, x - 32, y - 21, 64, 4, drowned)
    for (const [n, [dx, tall]] of posts.entries()) {
      b.d(ink, x + dx - 2, y - 21 - tall, 5, tall)
      b.d(rust[n % 2], x + dx - 1, y - 20 - tall, 3, tall - 1)
      b.d(drowned.light, x + dx - 1, y - 20 - tall, 3, 1)
    }
    // Those that have been thrown lie about.
    for (const [dx, v] of [
      [-29, 0],
      [27, 0],
      [-15, 1],
    ])
      ring(b, x + dx, y - 23 - v, 5, false)
    if (it.times && it.times % 5 === 0 && !u) ring(b, x + posts[1][0], y - 33, 6, true)
    if (!u) return
    const post = posts[(it.times * 3) % 4]
    const lands = it.times % 5 === 0
    const goal = lands ? posts[1][0] : post[0] + 8
    const fall = Math.min(1, u * 1.1)
    const at = x + R(goal * fall + (1 - fall) * 16 * S(u * 17))
    ring(b, at, y - 78 + R((lands ? 45 : 55) * fall), 6, S(u * 13) > 0.2)
  },
})
function ring(b, x, y, half, tipped) {
  const high = tipped ? 3 : 1
  b.d(ink, x - half - 1, y - high, 2 * half + 3, 2 * high + 2)
  b.d('#c3735a', x - half, y - high, 2 * half + 1, 1)
  b.d('#c3735a', x - half, y + high, 2 * half + 1, 1)
  for (const side of [-1, 1]) b.d('#ffcc87', x + side * half, y - high, 1, 2 * high + 1)
}

// ---- the gallery, where fish have taken the place of the ducks

const fish = [
  ['.lll...b', 'lBBBll.b', 'lKBBBBbb', '.bbbb..b'],
  ['.lll..b.', 'lBBBllb.', 'lKBBBBb.', '.bbbb.b.'],
]
const tones = [
  { l: '#a9cfc4', B: '#66a6a2', b: '#3d7680', K: ink },
  { l: '#e2c79a', B: '#c3735a', b: '#7d5a80', K: ink },
]
const gallery = {
  layer: -4,
  reach: 16,
  first: () => -8,
  start(it) {
    it.swum = 0
    it.shy = 0
  },
  prompt: (it) => (it.shy > 0 ? null : prompts.knock),
  use(it, w) {
    it.shy = 2.6
    w.call('tock', it.x, it.y - 24, it, 160)
    return 'operate'
  },
  step(it, w, dt) {
    it.shy = Math.max(0, it.shy - dt)
    it.swum += dt * 17
  },
  paint(it, b, w, t) {
    const [l, y] = [it.x - 27, it.y - 34]
    b.d(ink, l - 1, y - 9, 56, 25)
    b.d('#102236', l, y - 8, 54, 23)
    for (let n = 0; n < 3; n++) b.d('#17323f', l, y - 1 + n * 7, 54, 1)
    // Every one follows the one before it, in a row and at the pace they were taught by the ducks. When somebody
    // knocks they lie flat, all at once, and get up again one by one.
    for (let n = 0; n < 5; n++) {
      const at = (it.swum + n * 14) % 70
      const u = 54 - at + 6
      if (u < 0 || u > 46) continue
      const flat = it.shy > 0.35 * n
      const bob = w.reduced ? 0 : R(S(t * 2 + n) * 1)
      const rows = fish[Math.floor(t * 4 + n) % 2]
      const kin = tones[n === 3 ? 1 : 0]
      for (const [j, line] of (flat ? rows.slice(1, 3) : rows).entries())
        for (const [i, sign] of [...line].entries())
          if (sign !== '.') b.d(kin[sign], l + u + i, y + 3 + bob + j + (flat ? 6 : 0), 1, 1)
    }
    lying(b, l - 3, y + 14, 60, 3, drowned)
    // One cork is still in the gun.
    b.line(ink, l + 9, y + 13, l + 24, y + 8, 4)
    b.line('#3d7680', l + 9, y + 13, l + 24, y + 8, 2)
    b.d('#c3735a', l + 24, y + 7, 3, 3)
  },
}

// ---- the drum for candyfloss

const drumBody = still(40, 46, (b, w, h) => {
  const x = w / 2
  for (const side of [-1, 1]) b.line(ink, x + side * 7, h - 14, x + side * 12, h, 4)
  for (let v = 0; v < 13; v++) {
    const half = R(16 - (v > 7 ? (v - 7) * 1.4 : 0))
    b.d(ink, x - half - 1, h - 28 + v, 2 * half + 2, 1)
    b.d(drowned.body, x - half, h - 28 + v, 2 * half, 1)
    b.d(drowned.face, x - half, h - 28 + v, half * 0.8, 1)
  }
  b.d(drowned.light, x - 16, h - 28, 32, 1)
  b.d(ink, x - 1, h - 38, 3, 11)
  b.d(rust[2], x, h - 38, 1, 10)
  // A crank at its side.
  b.d(ink, x + 15, h - 22, 6, 3)
  b.d(ink, x + 19, h - 22, 3, 8)
})
const drum = toy({
  id: 'candyfloss',
  w: 32,
  h: 30,
  layer: -1,
  word: prompts.crank,
  lasts: 3.2,
  does(it, w) {
    w.noise('ratchet', it.x, it.y - 20)
    w.puff({ x: it.x, y: it.y - 32, count: 10, spread: 20, wide: 22, vy: -12, life: 2.6, size: 2, colors: ['#a87a8a', '#7d5a80', '#c9a0aa'] }) // prettier-ignore
  },
  paint(b, x, y, u) {
    // What is on the stick has been there since the last evening, and has moss on one side.
    const turn = u ? u * 20 : 0
    const big = u ? 1 + 2 * S(u * Math.PI) : 0
    for (const [n, [dx, dy, r]] of [
      [0, -37, 8],
      [-3, -39, 6],
      [3, -36, 5],
      [-2, -41, 4],
      [4, -33, 3],
    ].entries())
      b.disk(
        [rust[0], rust[1], rust[1], rust[2], '#3f7a62'][n],
        x + dx + R(2 * S(turn + dx)),
        y + dy,
        r + big,
        r * 0.8 + big,
      )
    drumBody(b.ctx, x, y)
  },
})

// ---- in the ticket cabin

const wheelView = still(34, 34, (b, w, h) => {
  b.d(ink, 0, 0, w, h)
  b.d(faded[4], 1, 1, w - 2, h - 2)
  b.d(faded[2], 2, 2, w - 3, h - 3)
  b.d('#0f1f30', 4, 4, w - 8, h - 8)
  // A piece of the wheel, much too large for the window.
  for (let n = 0; n < 60; n++) {
    const a = n / 38
    for (const [m, tone] of ['#3d7680', '#275562'].entries()) {
      const r = 31 - 4 * m
      const [x, y] = [-6 + r * Math.cos(a - 0.75), 18 + r * S(a - 0.75)]
      if (x > 3 && x < w - 5 && y > 3 && y < h - 5) b.d(tone, x, y, 2, 2)
    }
  }
  b.d(faded[2], w / 2 - 1, 4, 2, h - 8)
  b.d(faded[4], w / 2 - 1, 4, 1, h - 8)
})
const cabinWindow = toy({
  id:'cabin-window',
  w: 20,
  reach: 2,
  touchedBy:{bobbin:true},
  h: 32,
  free: true,
  layer: -3,
  word: prompts.tap,
  lasts: 1.4,
  does: (it, w) => void w.noise('glass-tap', it.x, it.y - 16),
  paint(b, x, y, u) {
    wheelView(b.ctx, x, y)
    // Something with fins comes to see who it was.
    if (u) {
      const at = x - 12 + R(24 * u)
      if (Math.abs(at - x) < 11) {
        b.d('#66a6a2', at - 3, y - 17, 7, 4)
        b.d('#a9cfc4', at - 3, y - 17, 5, 1)
        b.d(ink, at + 2, y - 16)
      }
    }
  },
})
// Chairs hang on the wall down here, with their legs to the room: one never knows how high it will stand.
const hungChair = decor({
  w: 24,
  h: 34,
  layer: -3,
  paint(b, w, h) {
    b.d(ink, 9, 0, 5, 4)
    b.d(faded[4], 10, 1, 3, 2)
    for (const x of [4, 15]) standing(b, x, 3, h - 6, 3)
    for (const v of [5, 10]) lying(b, 6, v, 10, 2)
    lying(b, 3, 18, 17, 3)
    b.d(faded[2], 4, 17, 14, 1)
  },
})
const tickets = decor({
  w: 26,
  h: 20,
  layer: -3,
  paint(b, w, h) {
    // A roll of them, and the one that is next.
    b.disk(ink, 9, h - 11, 7, 7)
    b.disk('#c9b9a0', 9, h - 11, 6, 6)
    b.disk('#8d7f78', 9, h - 11, 3, 3)
    b.disk(ink, 9, h - 11, 1, 1)
    b.d('#c9b9a0', 14, h - 9, 7, 4)
    b.d(faded[2], 17, h - 9, 1, 4)
    lying(b, 1, h - 4, 23, 3)
  },
})
const cabinBulb = {
  layer: 1,
  paint: (it, b, w, t) => {
    // A jar with something in it that glows by itself. It turns round now and then.
    const y = it.y
    b.line('#978677', it.x, y - 34, it.x, y - 14)
    b.d(ink, it.x - 5, y - 14, 11, 14)
    b.d('#1d3d4a', it.x - 4, y - 13, 9, 12)
    const u = w.reduced ? 0 : R(2 * S(t * 0.6 + speck(1, 2, 3)))
    b.d('#8fc7b4', it.x - 2 + u, y - 8, 5, 4)
    b.d('#dff2d2', it.x - 1 + u, y - 7, 3, 2)
    b.d('#a9cfc4', it.x - 4, y - 13, 1, 9)
    emit(b.ctx, it.x, y - 6, 92, '#a9e0c4', 0.9)
  },
}

export const fairground = [
  at(164, 56, hoopla),
  // Leave room in front of the awning for her on the street in the rain.
  at(156, 45, { id: 'gallery', kind: gallery, w: 54, h: 40, dx: -1, sign: { x: 25, y: -19 } }),
  at(191, 56, drum),
  at(215, 53, { ...cabinWindow, dx: -2, dy: -40 }),
  at(218, 53, { kind: hungChair, w: 20, h: 32, dx: -4, dy: -46, free: true }),
  at(217, 53, { kind: tickets, w: 24, h: 18, dx: -6, dy: -34, free: true }),
  at(218, 51, { id: 'cabin-jar', kind: cabinBulb, w: 12, h: 14, dx: -10, dy: -14, free: true }),
]
