import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { toy } from '../../kit/parts/toy.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { prompts } from '../../words.js'
import { bunting, chimes, ribbon, whirl } from '../parts/flutter.js'
import { block, blue, brass, green, pale, piece, red, steel, trestle, wood } from './wood.js'

// Hob's stretch of the Street. The boards run level here, so that a hive can be carried along them; what makes it a
// place is what somebody has hung on them, over them and under them who never throws anything away that has a lid.
const R = Math.round
const S = Math.sin

const smoker = toy({
  id: 'smoker',
  w: 24,
  h: 34,
  word: prompts.press,
  lasts: 0.8,
  does(it, w) {
    w.noise('puff', it.x, it.y - 26)
    const air = windAt(w, it.x, it.y - 30)
    w.puff({ x: it.x + 9, y: it.y - 30, vx: 16 + air * 0.5, vy: -24, spread: 16, count: 9, gravity: -10, life: 2, size: 5, colors: ['#a98b8c', '#c5b6b1', '#8d6f78'] }) // prettier-ignore
  },
  paint(b, x, y, u) {
    // It stands on a stool, warm from the last time.
    trestle(b, x - 10, y - 15, 20, 15, wood)
    const pressed = u ? R(3 * S(u * Math.PI)) : 0
    block(b, x - 9 + pressed, y - 27, 7 - pressed, 11, red)
    block(b, x - 2, y - 28, 10, 13, steel)
    b.line(ink, x + 1, y - 29, x + 9, y - 33, 5)
    b.line('#b9b0b8', x + 1, y - 29, x + 9, y - 33, 2)
    b.d('#ff994c', x + 1, y - 19, 4, 1)
  },
})

// Theirs have to be dried as well: seven striped jumpers, none longer than a thumb.
const wash = {
  layer: 1,
  start: (it) => (it.air = it.goal = 0),
  step(it, w, dt) {
    if (w.ticks % 6 === 0) it.goal = windAt(w, it.x, it.y - 20) / 170
    it.air += (it.goal - it.air) * Math.min(1, dt * 4)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x) - 26, R(it.y)]
    const t = w.reduced ? 0 : w.time
    for (const u of [0, 52]) {
      b.d(ink, x + u - 1, y - 20, 3, 20)
      b.d('#d48a59', x + u, y - 19, 1, 19)
    }
    for (let u = 0; u < 52; u += 4) b.d('#fff3bb', x + u, y - 18 + R(3 * S((u / 52) * Math.PI)), 4, 1)
    for (let n = 0; n < 7; n++) {
      const u = x + 5 + n * 6.6
      const v = y - 17 + R(3 * S(((n + 0.8) / 7.8) * Math.PI))
      for (let i = 0; i < 6; i++) {
        const out = R(it.air * i * (0.8 + 0.25 * S(t * 9 + n + i * 0.6)))
        const down = R(i * (1 - 0.4 * Math.abs(it.air)))
        b.d(i % 2 ? '#2a2035' : '#efa855', u + out, v + down, i < 2 ? 5 : 3, 1)
      }
    }
  },
}

/** Jars in a net, under the boards where it is cool. The honey keeps some of the day. */
const net = still(46, 44, (b) => {
  const { d } = b
  for (const u of [6, 38]) d('#d48a59', u, 0, 1, 18)
  for (let n = 0; n < 4; n++) {
    const u = 5 + n * 9
    const v = 18 + (n % 2) * 2
    block(b, u, v, 8, 11, ['#a5643c', '#efa855', '#ffe08a'])
    d('#fff3bb', u + 1, v + 2, 1, 6)
    block(b, u + 1, v - 3, 6, 2, n % 2 ? red : blue)
  }
  for (let u = 2; u < 44; u += 4) b.line('#8d4c47', u, 26, u + 4, 33, 1)
  for (let u = 2; u < 44; u += 4) b.line('#8d4c47', u + 4, 26, u, 33, 1)
  d('#d48a59', 3, 33, 40, 1)
})
const honey = {
  layer: -2,
  light: (it) => ({ x: it.x, y: it.y - 16, radius: 26 }),
  paint: (it, b) => net(b.ctx, it.x, it.y),
}

const pots = (first) =>
  piece(74, 40, (b, w) => {
    const { d } = b
    for (const u of [5, w - 6]) d('#d48a59', u, 0, 1, 27)
    block(b, 2, 27, w - 4, 4, wood)
    for (let n = 0; n < 4; n++) {
      const u = 6 + n * 17
      block(b, u, 18, 10, 9, n % 2 ? red : ['#8d4c47', '#c57351', '#ffcc87'])
      const [shade, face, light] = [green, blue, green, brass][(n + first) % 4]
      for (let i = 0; i < 5; i++) {
        const far = (i - 2) * 3
        b.line('#2c4a45', u + 5, 18, u + 5 + far, 9 + Math.abs(far) * 0.7, 1)
        d(face, u + 3 + far, 7 + Math.abs(far) * 0.7, 4, 3)
        d(light, u + 3 + far, 7 + Math.abs(far) * 0.7, 2, 1)
        d(shade, u + 5 + far, 9 + Math.abs(far) * 0.7, 2, 1)
      }
      // What grows over the edge.
      if (n % 2) for (let v = 0; v < 11; v++) d(v % 3 ? '#4d7a56' : '#8fae62', u + 2 + R(S(v)), 20 + v, 2, 1)
    }
  }, { layer: -2 }) // prettier-ignore

/** A tub that has been carried this far and no farther. Rain comes in by itself. */
const tub = toy({
  id: 'tub',
  w: 48,
  h: 24,
  word: prompts.touch,
  lasts: 1.6,
  does: (it, w) => void w.noise('plip', it.x, it.y - 16),
  paint(b, x, y, u, it, t) {
    for (const v of [-17, 12]) block(b, x + v, y - 5, 5, 5, brass)
    for (let v = 0; v < 15; v++) {
      const half = R(23 - (v * v) / 22)
      b.d(ink, x - half - 1, y - 19 + v, half * 2 + 2)
      b.d(v < 9 ? '#c5b6b1' : '#8a7f9e', x - half, y - 19 + v, half * 2)
      b.d('#fff3bb', x - half, y - 19 + v, 3)
    }
    b.d(ink, x - 25, y - 21, 50, 3)
    b.d('#5fb7c6', x - 23, y - 20, 46, 2)
    b.d('#fff3bb', x - 24, y - 21, 47, 1)
    const far = u ? 3 + u * 18 : 0
    if (far) for (const side of [-1, 1]) b.d('#fff3bb', x + side * far - 3, y - 20, 6, 1)
    // A leaf has the bath to itself.
    const drift = R(8 * S(t * 0.4))
    b.d('#c57351', x + drift - 3, y - 22 - (u ? 1 : 0), 7, 2)
    b.d('#ffcc87', x + drift - 2, y - 23 - (u ? 1 : 0), 4, 1)
  },
})

// ---- inside the Fork, and over the arch ----

/** The other one of the boot at the Landing, and it is not finished either. */
const cobbler = toy({
  id: 'cobbler',
  w: 40,
  h: 36,
  word: prompts.tap,
  lasts: 0.7,
  does(it, w) {
    w.noise('knock', it.x, it.y - 20, { volume: 0.7 })
    w.noise('tick', it.x, it.y - 20)
  },
  paint(b, x, y, u) {
    trestle(b, x - 20, y - 18, 40, 18, wood, 5)
    block(b, x - 4, y - 24, 5, 6, steel)
    // A boot upside down on its iron foot, three nails in the sole.
    block(b, x - 8, y - 29, 15, 4, red)
    block(b, x + 1, y - 25, 6, 7, red)
    for (const n of [-6, -2, 2]) b.d('#fff3bb', x + n, y - 31, 1, 2)
    const down = u ? R(6 * Math.abs(S(u * Math.PI * 2))) : 0
    b.line(ink, x + 11, y - 34 + down, x + 18, y - 22, 3)
    b.line('#d48a59', x + 11, y - 34 + down, x + 18, y - 22, 1)
    block(b, x + 7, y - 37 + down, 5, 6, steel)
    for (const [n, tone] of [red, green, brass].entries()) block(b, x - 18 + n * 5, y - 22, 3, 4, tone)
  },
})

const sewing = toy({
  id: 'sewing',
  w: 58,
  h: 40,
  word: prompts.crank,
  lasts: 1.6,
  does: (it, w) => void w.noise('sewing', it.x, it.y - 24, { volume: 0.8 }),
  paint(b, x, y, u) {
    trestle(b, x - 28, y - 20, 40, 20, wood)
    b.d('#3d4668', x - 20, y - 7, 24, 2)
    // Wheel, arm and needle.
    const turn = u * 25
    b.disk(ink, x + 6, y - 29, 6)
    b.disk('#8a7f9e', x + 6, y - 29, 4)
    b.disk(ink, x + 6, y - 29, 3)
    b.line('#ffe08a', x + 6, y - 29, x + 6 + 4 * Math.cos(turn), y - 29 + 4 * S(turn), 1)
    block(b, x - 20, y - 25, 22, 4, ['#1f2438', '#3d4668', '#d99a52'])
    block(b, x - 3, y - 35, 6, 12, ['#1f2438', '#3d4668', '#d99a52'])
    block(b, x - 18, y - 36, 18, 5, ['#1f2438', '#3d4668', '#d99a52'])
    b.d('#fff3bb', x - 16, y - 31 + (u ? R(2 + 2 * S(turn * 2)) : 0), 1, 5)
    // Leaf after leaf is fed through it, and none is the right size.
    for (let n = 0; n < 5; n++) {
      const v = n * 5
      b.d(ink, x - 27, y - 23 + v, 9, 5)
      b.d(n % 2 ? '#4d7a56' : '#8fae62', x - 26, y - 23 + v, 7, 4)
      b.d('#e4dc92', x - 26, y - 23 + v, 4, 1)
    }
  },
})

/** A dress of leaves on a stand, for somebody about as tall as a door. The hem is still in summer. */
const dress = piece(36, 56, (b, w, h) => {
  const { d } = b
  const x = w / 2
  block(b, x - 1, h - 14, 3, 14, wood)
  d(ink, x - 9, h - 2, 19, 2)
  for (let v = 0; v < 42; v++) {
    const half = v < 7 ? 5 + v * 0.3 : v < 15 ? 7 - (v - 7) * 0.4 : 4 + (v - 15) * 0.46
    d(ink, x - half - 1, 2 + v, half * 2 + 3)
    d('#2c4a45', x - half, 2 + v, half * 2 + 1)
  }
  for (let row = 0; row < 9; row++) {
    const half = row < 2 ? 5 : row < 3 ? 4 : 3 + row * 1.6
    const tones = row < 3 ? red : row < 6 ? brass : green
    for (let u = -half; u < half; u += 4) {
      d(tones[1], x + u + (row % 2), 4 + row * 4.5, 4, 4)
      d(tones[2], x + u + (row % 2), 4 + row * 4.5, 2, 1)
      d(tones[0], x + u + 2 + (row % 2), 8 + row * 4.5, 1, 1)
    }
  }
  d('#fff3bb', x - 6, 1, 2, 1)
  d(ink, x - 2, 0, 5, 3)
  d('#d48a59', x - 1, 0, 3, 2)
})

const wool = piece(42, 24, (b) => {
  block(b, 3, 10, 30, 13, wood)
  for (let u = 6; u < 32; u += 5) b.d('#573046', u, 11, 1, 11)
  for (const [n, tones] of [red, blue, brass, green].entries()) {
    const [u, v] = [8 + n * 7, 8 - (n % 2) * 2]
    b.disk(ink, u, v, 5)
    b.disk(tones[1], u, v, 4)
    b.line(tones[2], u - 3, v - 1, u + 2, v - 3, 1)
    b.line(tones[0], u - 2, v + 2, u + 3, v, 1)
  }
  // One has rolled off.
  b.line('#c2453f', 33, 21, 39, 21, 1)
  b.disk('#c2453f', 38, 20, 3)
})

/** Hung on the wall of the tree: what one needs for bees, in the order one needs it. */
const tools = piece(66, 34, (b) => {
  const { d, disk, line } = b
  block(b, 0, 2, 64, 3, wood)
  for (const u of [7, 23, 39, 55]) d('#ffe08a', u, 4, 2, 4)
  // A hat with a veil.
  d(ink, 0, 9, 17, 3)
  d('#e3b98f', 1, 9, 15, 2)
  block(b, 4, 6, 9, 4, pale)
  for (let v = 0; v < 13; v++) for (let u = v % 2; u < 13; u += 2) d('#8a7f9e', 2 + u, 12 + v)
  // A brush, a sieve, a glove for the left hand.
  line(ink, 24, 8, 24, 22, 3)
  line('#d48a59', 24, 8, 24, 22, 1)
  block(b, 20, 21, 9, 6, pale)
  disk(ink, 40, 15, 8)
  disk('#b9b0b8', 40, 15, 7)
  disk('#4a4f6a', 40, 15, 5)
  for (const u of [-3, 0, 3]) line('#8a7f9e', 40 + u, 11, 40 + u, 19, 1)
  block(b, 52, 14, 9, 12, ['#a5643c', '#d99a52', '#ffe08a'])
  for (const u of [52, 55, 58]) block(b, u, 8, 2, 7, ['#a5643c', '#d99a52', '#ffe08a'])
})

export const atCorner = [
  // Above and beside the boards, from the gap to the hive.
  at(117, 35, ribbon({ up: 24, dx: 5 })),
  // Its line is tied to the stick of the wheel, low enough to hang in the draught.
  at(121, 35, bunting({ w: 246, up: 60, sag: 7, first: 1, dx: 57, pole: true })),
  at(122, 35, { ...smoker, dx: 4 }),
  at(119, 35, { kind: wash, w: 54, h: 20, dx: 6 }),
  at(132, 35, whirl({ up: 63, r: 11, first: 0, dx: 4 })),
  at(120, 38, { ...pots(0), free: true, dy: 12 }),
  at(128, 38, { kind: honey, w: 46, h: 44, free: true, dy: 16 }),
  // In the lee of the Fork.
  at(137, 35, { ...cobbler, dx: -6 }),
  at(143, 35, { ...tools, free: true, dy: -2, dx: -22 }),
  at(142, 32, { ...wool, dx: 6 }),
  at(140, 24, { ...sewing, dx: 4 }),
  at(143, 24, { ...dress, dx: 4 }),
  // Towards the First Tree.
  at(147, 35, chimes({ up: 66, cord: 26, dx: 0 })),
  at(157, 35, { ...tub, dx: 4 }),
  at(155, 35, ribbon({ up: 26, dx: 8 })),
  at(155, 38, { ...pots(2), free: true, dy: 12 }),
  at(159, 35, whirl({ up: 44, r: 9, first: 1, dx: 4 })),
].flat()
