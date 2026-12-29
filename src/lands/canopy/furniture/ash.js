import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { emit } from '../../../lighting/lights.js'
import { whirl } from '../parts/flutter.js'
import { block, blue, brass, cup, dark, green, pale, piece, red, steel, trestle, wood } from './wood.js'

// One room in the First Tree, with everything somebody needs who is in no hurry: a stove, a table with two cups, a
// bed under the roof. What he mends he has not begun with yet.
const R = Math.round
const S = Math.sin

const stove = still(48, 84, (b, w, h) => {
  const { d } = b
  // The pipe goes up and out through the wood; the trunk has made room for it.
  block(b, 27, 0, 7, h - 34, steel)
  for (const v of [12, 34]) block(b, 25, v, 11, 3, steel)
  for (const u of [8, 34]) block(b, u, h - 7, 4, 7, steel)
  block(b, 5, h - 34, 36, 28, ['#262a42', '#3d4668', '#8a7f9e'])
  block(b, 3, h - 37, 40, 4, ['#262a42', '#4a5272', '#b9b0b8'])
  d(ink, 10, h - 27, 20, 14)
  d('#c5553f', 12, h - 25, 16, 10)
  d('#ff994c', 12, h - 21, 16, 6)
  d('#ffdf85', 15, h - 19, 9, 4)
  for (const u of [15, 20, 25]) d(ink, u, h - 26, 2, 12)
  d('#d99a52', 32, h - 22, 5, 2)
  d('#8a7f9e', 11, h - 11, 18, 1)
})
const kettleShape = still(24, 18, (b) => {
  b.disk(ink, 12, 11, 9, 7)
  b.disk('#2f7f97', 12, 11, 8, 6)
  b.disk('#5fb7c6', 9, 9, 4, 3)
  b.line(ink, 19, 11, 23, 5, 4)
  b.line('#2f7f97', 19, 11, 23, 5, 2)
  b.line('#d48a59', 6, 4, 12, 0, 1)
  b.line('#d48a59', 12, 0, 18, 4, 1)
})
const lid = (b, x, y) => {
  b.d(ink, x - 5, y - 2, 10, 3)
  b.d('#5fb7c6', x - 4, y - 2, 8, 1)
  b.d('#fff3bb', x - 1, y - 4, 2, 2)
}
const cooker = toy({
  id: 'ash-kettle',
  w: 40,
  h: 50,
  word: prompts.touch,
  lasts: 1.6,
  does: (it, w) => void w.noise('kettle', it.x, it.y - 40, { volume: 0.7 }),
  lives(it, w) {
    if (w.ticks % (w.reduced ? 200 : 80) === 0)
      w.puff({ x: it.x + 8, y: it.y - 48, vx: 4, vy: -14, count: 1, gravity: -6, life: 1.6, size: 3, colors: ['#8d6f78', '#a98b8c'] }) // prettier-ignore
  },
  paint(b, x, y, u, it, t) {
    stove(b.ctx, x, y)
    emit(b.ctx, x - 4, y - 18, 44, 0xff9a51, 0.8 + 0.08 * S(t * 3))
    kettleShape(b.ctx, x - 6, y - 37)
    lid(b, x - 6, y - 48 - R(u && Math.abs(S(u * 14)) * 5 * (1 - u)))
  },
})

// The second cup is for whoever it is. Its handle points the other way.
const table = toy({
  id: 'ash-table',
  w: 40,
  h: 30,
  word: prompts.turn,
  lasts: 0.4,
  does: (it, w) => void w.noise('porcelain', it.x, it.y - 24, { volume: 0.7 }),
  paint(b, x, y, u, it, t) {
    trestle(b, x - 20, y - 22, 40, 22, wood)
    b.d(ink, x - 6, y - 26, 12, 4)
    b.d('#e3b98f', x - 5, y - 26, 10, 3)
    b.d('#c08a6a', x - 5, y - 24, 10, 1)
    cup(b, x - 17, y - 22)
    if (it.times % 2) cup(b, x + 11, y - 22, red)
    else {
      b.d(ink, x + 8, y - 27, 3, 4)
      block(b, x + 11, y - 28, 5, 6, red)
    }
    const up = (t * 5) % 9
    b.d('#a98b8c', x - 15 + R(S(t * 2)), y - 31 - up, 1, 3)
  },
})

const drawer = toy({
  id: 'ash-drawers',
  w: 30,
  h: 34,
  word: prompts.open,
  lasts: 1.8,
  // One is stuck, and one has nothing but string in it.
  does: (it, w) => void w.noise(it.times % 3 ? 'slide' : 'knock', it.x, it.y - 20, { volume: 0.7 }),
  paint(b, x, y, u, it) {
    block(b, x - 13, y - 34, 26, 33, wood)
    b.d(ink, x - 13, y - 1, 5, 2)
    b.d(ink, x + 8, y - 1, 5, 2)
    const which = (it.times + 2) % 3
    for (let n = 0; n < 3; n++) {
      const v = y - 31 + n * 10
      const out =
        u && which === n ? (n === 1 ? R(S(u * 30)) : R(5 * Math.min(1, 4 * Math.sin(u * Math.PI)))) : 0
      block(b, x - 11, v + out, 22, 8, ['#573046', '#8d4c47', '#c57351'])
      b.d('#ffe08a', x - 2, v + 4 + out, 4, 2)
      if (out > 2) {
        b.d(ink, x - 10, v, 20, out)
        for (let i = 0; i < 4; i++)
          b.disk(i % 2 ? '#d99a52' : '#c2453f', x - 7 + i * 5, v + out - 1, 2, 2)
      }
    }
    // On top: three jars, and a clock he has turned to the wall.
    for (const [n, tones] of [green, brass, red].entries()) block(b, x - 13 + n * 7, y - 42, 5, 7, tones)
    b.disk(ink, x + 11, y - 40, 5, 6)
    b.disk('#8d4c47', x + 11, y - 40, 4, 5)
    b.d('#c57351', x + 9, y - 43, 2, 5)
  },
})

const coats = piece(44, 34, (b) => {
  const { d } = b
  block(b, 1, 1, 42, 3, wood)
  for (const u of [6, 18, 30, 39]) {
    d(ink, u - 1, 3, 4, 6)
    d('#ffe08a', u, 4, 2, 4)
  }
  // A felt coat, a scarf, and a peg with a pale ring under it.
  for (let v = 0; v < 25; v++) {
    d(ink, 1 - v * 0.08, 8 + v, 12 + v * 0.16)
    d(v < 3 ? '#8fae62' : '#4d7a56', 2 - v * 0.08, 8 + v, 10 + v * 0.16)
    d('#2c4a45', 9, 8 + v, 3)
  }
  for (let v = 0; v < 21; v++) d(v % 6 < 3 ? '#c2453f' : '#e6d3bd', 17, 8 + v, 4)
  d('#7a5148', 27, 9, 9, 1)
  d('#7a5148', 25, 10, 13, 1)
  return b
})

/** A bed under the roof; the quilt is every shirt he ever had. */
const bed = piece(70, 30, (b, w, h) => {
  const { d } = b
  block(b, 1, 6, 4, h - 6, wood)
  block(b, w - 6, 0, 5, h, wood)
  block(b, 5, h - 12, w - 11, 6, wood)
  const cloths = [red, blue, green, brass, dark, pale]
  for (let u = 0; u < 44; u += 8)
    for (let v = 0; v < 2; v++) {
      const [shade, face, light] = cloths[(u / 8 + v * 2) % 6]
      d(ink, 5 + u, h - 21 + v * 6, 9, 7)
      d(face, 5 + u, h - 20 + v * 6, 8, 6)
      d(light, 5 + u, h - 20 + v * 6, 8, 1)
      d(shade, 5 + u + (u % 5), h - 17 + v * 6, 3, 1)
    }
  block(b, 48, h - 22, 15, 8, pale)
  d('#c08a6a', 53, h - 19, 6, 1)
})

/** The window to the east. What is behind it is always a little later than here. */
const lookout = piece(34, 34, ({ d, disk }) => {
  disk(ink, 17, 17, 16)
  disk('#9f514b', 17, 17, 15)
  disk('#6d3945', 17, 17, 12.5)
  for (let v = -11; v <= 11; v++) {
    const half = R(Math.sqrt(121 - v * v))
    d(
      v < -4 ? '#1c1f45' : v < 2 ? '#41335f' : v < 6 ? '#6a4166' : '#2a2243',
      17 - half,
      17 + v,
      half * 2,
    )
  }
  disk('#fff3bb', 21, 12, 3)
  disk('#1c1f45', 23, 11, 3)
  d('#fff3bb', 11, 10)
  d('#ffcc87', 14, 15)
  d('#9f514b', 16, 5, 2, 24)
  d('#9f514b', 5, 16, 24, 2)
  d('#ffcc87', 6, 7, 5, 1)
})

/** A leaf for every day, on a string. The string has been long enough so far. */
const calendar = piece(70, 22, (b, w) => {
  const sag = (u) => 2 + R(20 * (u / w) * (1 - u / w))
  for (let u = 0; u < w; u += 3) b.d('#d48a59', u, sag(u), 3, 1)
  for (let n = 0; n < 9; n++) {
    const u = 4 + n * 7
    const [shade, , light] = [green, green, brass, brass, red, red, dark, pale, green][n]
    b.d(shade, u, sag(u) + 1, 5, 6 + (n % 3))
    b.d(light, u, sag(u) + 1, 2, 5 + (n % 3))
    b.d(shade, u + 2, sag(u) + 7 + (n % 3), 1, 2)
  }
})

/** Under the Street the pipe goes on, forty steps, because the warmth would be a pity. */
const long = 25 * 16
const pipe = piece(long, 58, (b, w) => {
  const { d } = b
  for (let u = 0; u < w; u += 1) {
    d(ink, u, 41, 1, 8)
    d('#6f7390', u, 42, 1, 6)
    d('#b9b0b8', u, 42, 1, 1)
    d('#3d4668', u, 46, 1, 2)
  }
  for (let u = 14; u < w; u += 46) {
    block(b, u, 40, 4, 10, steel)
    // Straps up to the boards.
    d('#d48a59', u + 1, 0, 1, 40)
  }
  // At its end it comes up beside the boards, with a small hat on.
  block(b, 0, 2, 7, 45, steel)
}, { layer: -3 }) // prettier-ignore

const grate = toy({
  id: 'warm-grate',
  w: 26,
  h: 6,
  word: prompts.touch,
  does: (it, w) => void w.noise('steam', it.x, it.y, { volume: 0.4 }),
  lives(it, w) {
    if (w.ticks % (w.reduced ? 160 : 46) === 0)
      w.puff({ x: it.x, y: it.y - 3, vx: -8, vy: -26, spread: 14, count: 1, gravity: -8, life: 2.6, size: 4, colors: ['#8d6f78', '#a98b8c', '#c08a80'] }) // prettier-ignore
  },
  paint(b, x, y) {
    block(b, x - 13, y - 3, 26, 3, steel)
    for (let u = -10; u < 12; u += 4) b.d(ink, x + u, y - 3, 2, 3)
  },
})

const barrow = toy({
  id: 'barrow',
  w: 40,
  h: 34,
  word: prompts.touch,
  lasts: 0.9,
  does(it, w) {
    w.noise('rustle', it.x, it.y - 20)
    w.puff({ x: it.x, y: it.y - 26, vy: -20, spread: 26, count: 4, life: 0.9, gravity: 90, size: 2, colors: ['#8fae62', '#ffcc87'] }) // prettier-ignore
  },
  paint(b, x, y, u, it, t) {
    b.disk(ink, x - 12, y - 6, 6)
    b.disk('#d48a59', x - 12, y - 6, 4)
    b.disk(ink, x - 12, y - 6, 2)
    b.line(ink, x + 5, y - 9, x + 9, y, 3)
    b.line(ink, x - 4, y - 12, x + 20, y - 16, 4)
    b.line('#d48a59', x - 4, y - 12, x + 20, y - 17, 2)
    block(b, x - 14, y - 19, 25, 8, red)
    // Fern, and it has never been anywhere else.
    for (let n = 0; n < 7; n++) {
      const a = (n - 3) * 4 + R(S(t * 1.4 + n) + 3 * S(u * 18) * (u ? 1 - u : 0))
      const tone = n % 2 ? '#8fae62' : '#4d7a56'
      b.line('#2c4a45', x - 2 + n, y - 19, x - 2 + a, y - 31 + Math.abs(n - 3) * 2, 2)
      b.line(tone, x - 3 + n, y - 19, x - 3 + a, y - 32 + Math.abs(n - 3) * 2, 1)
    }
  },
})

export const atAsh = [
  at(194, 35, { ...cooker, w:20, reach: 5 }),
  at(192, 35, { ...table, dx: -21, w: 20, reach: 4 }),
  at(188, 35, { ...drawer, dx: 11, w:18, reach: 4 }),
  at(188, 31, { ...coats, free: true, dx: -2, dy: 2 }),
  at(193, 29, { ...bed, dx: 2 }),
  at(193, 27, { ...lookout, free: true, dx: 14, dy: -8 }),
  at(192, 32, { ...calendar, free: true, dy: 0, dx: -6 }),
  at(173, 38, { ...pipe, free: true, dx: 12, dy: 14 }),
  at(161, 35, { ...grate, reach:3 }),
  at(165, 35, { ...barrow, w:22, reach: 5, dx: 4 }),
  at(183, 35, whirl({ up: 46, r: 9, first: 2, dx: 5 })),
].flat()
