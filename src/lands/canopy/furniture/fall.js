import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { window as pane } from '../../kit/parts/lamps/window.js'
import { prompts } from '../../words.js'
import { ribbon } from '../parts/flutter.js'
import { block, blue, brass, cup, dark, green, pale, piece, red, steel, trestle, wood } from './wood.js'

// Half way down: seats in front of a great deal of air, a store of acorns, and a room beside the first fire.
const R = Math.round
const S = Math.sin

// ---- the Long Fall ----

/** Three seats out of a theatre, and what is on has been on for a long time. The middle one folds up. */
const seats = toy({
  id: 'seats',
  w: 64,
  h: 30,
  word: prompts.touch,
  lasts: 1.1,
  does: (it, w) => void w.noise('clap', it.x, it.y - 10, { volume: 0.5 }),
  paint(b, x, y, u) {
    for (let n = 0; n < 3; n++) {
      const left = x - 30 + n * 20
      const up = n === 1 && (!u || S(u * Math.PI) < 0.5)
      block(b, left + 2, y - 27, 15, 16, red)
      for (const v of [23, 19]) b.d('#8a2f3c', left + 5, y - v, 9, 1)
      if (up) block(b, left + 3, y - 19, 13, 10, red)
      else block(b, left, y - 12, 18, 4, red)
      block(b, left - 1, y - 16, 3, 16, ['#1f2438', '#3d4668', '#d99a52'])
    }
    block(b, x + 29, y - 16, 3, 16, ['#1f2438', '#3d4668', '#d99a52'])
    // Row and seat, in brass.
    b.d('#ffe08a', x - 29, y - 6, 1, 2)
  },
})

/** A bed on four ropes. Whoever sleeps over nothing sleeps lightly. */
const hammock = toy({
  id: 'hanging-bed',
  w: 60,
  h: 54,
  word: prompts.push,
  lasts: 3.4,
  does: (it, w) => void w.noise('rope', it.x, it.y - 30, { volume: 0.6 }),
  paint(b, x, y, u, it, t) {
    const out = R((u ? 7 * S(u * 16) * (1 - u) : 0) + S(t * 0.8))
    for (const [from, to, up] of [[-24, -25, 98], [24, 25, 82]]) b.line('#d48a59', x + from, y - up, x + to + out, y - 14, 1)
    block(b, x - 27 + out, y - 14, 54, 5, wood)
    block(b, x - 24 + out, y - 19, 48, 5, pale)
    block(b, x - 10 + out, y - 21, 33, 8, blue)
    for (let n = 0; n < 4; n++) b.d('#fff3bb', x - 7 + n * 8 + out, y - 19 + (n % 2) * 3, 2, 2)
    block(b, x - 24 + out, y - 23, 12, 5, pale)
    // Slippers under it, in case.
    b.d(ink, x + 6, y - 3, 7, 3)
    b.d('#c2453f', x + 7, y - 3, 5, 2)
  },
}) // prettier-ignore

const wallClock = piece(
  26,
  40,
  (b) => {
    block(b, 3, 1, 19, 19, wood)
    b.disk(pale[1], 12, 10, 7)
    b.d(ink, 12, 5, 1, 6)
    b.d(ink, 12, 10, 4, 1)
    block(b, 6, 21, 13, 15, dark)
  },
  {
    live(b, x, y, t) {
      const out = R(3 * S(t * 3.1))
      b.line('#ffe08a', x + 12, y + 21, x + 12 + out, y + 31, 1)
      b.disk('#ffe08a', x + 12 + out, y + 31, 2)
    },
  },
)

/** Caps of three sizes; the largest one is dented by whoever sat on it. */
const caps = (seed) =>
  piece(52, 30, (b, w, h) => {
    for (const [n, [u, high, half]] of [[11, 14, 9], [29, 24, 14], [45, 8, 6]].entries()) {
      block(b, u - 2, h - high + 4, 4, high - 4, pale)
      for (let v = 0; v < half * 0.8; v++) {
        const wide = half * Math.sqrt(1 - ((half * 0.8 - v) / (half * 0.8)) ** 2) + 1
        b.d(ink, u - wide - 1, h - high + v - 2, wide * 2 + 2, 2)
        b.d((n + seed) % 2 ? '#c2453f' : '#a5643c', u - wide, h - high + v - 2, wide * 2)
        b.d((n + seed) % 2 ? '#ee8a5e' : '#d99a52', u - wide, h - high + v - 2, wide * 0.7)
      }
      b.d('#fff3bb', u - half * 0.4, h - high + 1, 3, 2)
      if (half > 7) b.d('#fff3bb', u + half * 0.3, h - high + 3, 2, 2)
      b.d('#6d3945', u - half, h - high + half * 0.8 - 2, half * 2, 1)
    }
  }) // prettier-ignore

// ---- First Weights ----

/** One acorn after another goes into the wall. This one does not. */
const acorn = toy({
  id: 'acorn',
  w: 20,
  h: 18,
  word: prompts.push,
  lasts: 2.6,
  does: (it, w) => void w.noise('roll', it.x, it.y - 6, { volume: 0.5 }),
  paint(b, x, y, u) {
    const far = R(18 * S(u * Math.PI))
    const lean = u ? S(u * 25) * 2 : 0
    b.disk(ink, x + far, y - 7, 7, 7)
    b.disk('#d99a52', x + far, y - 7, 6, 6)
    b.d('#ffe08a', x + far - 4, y - 9, 2, 4)
    b.d(ink, x + far - 7 + lean, y - 15, 14, 6)
    b.d('#8d4c47', x + far - 6 + lean, y - 14, 12, 4)
    b.d('#d48a59', x + far - 6 + lean, y - 14, 8, 1)
    b.d('#8d4c47', x + far + lean, y - 17, 2, 3)
  },
})
/** A mattress on moss, too heavy to be carried any further, with a kettle and a book beside it. */
const camp = piece(76, 22, (b, w, h) => {
  block(b, 1, h - 9, 52, 8, pale)
  for (let u = 4; u < 52; u += 6) b.d('#c2453f', u, h - 9, 2, 7)
  block(b, 3, h - 14, 14, 6, blue)
  b.d(ink, 26, h - 13, 24, 5)
  b.d('#4d7a56', 27, h - 12, 22, 4)
  b.d('#8fae62', 27, h - 12, 14, 1)
  block(b, 58, h - 4, 13, 3, red)
  b.d('#fff3bb', 59, h - 5, 11, 1)
  cup(b, 61, h - 5, brass)
})
const stores = piece(58, 38, (b, w, h) => {
  // Somebody has counted them; every fifth stroke lies across.
  for (let n = 0; n < 13; n++) {
    const u = 3 + Math.floor(n / 5) * 17 + (n % 5) * 3
    if (n % 5 === 4) b.line('#c08a6a', u - 13, 9, u - 1, 3, 1)
    else b.d('#c08a6a', u, 2, 1, 8)
  }
  for (const [n, u] of [2, 20, 38].entries()) {
    block(b, u, h - 15, 16, 15, wood)
    for (const v of [11, 5]) b.d('#573046', u, h - v, 16, 1)
    for (let i = 0; i < 4 - n; i++) {
      b.disk(ink, u + 4 + i * 3, h - 16 - (i % 2) * 2, 3)
      b.disk('#d99a52', u + 4 + i * 3, h - 16 - (i % 2) * 2, 2)
      b.d('#8d4c47', u + 2 + i * 3, h - 19 - (i % 2) * 2, 4, 2)
    }
  }
})

// ---- the Landing ----

const lonely = piece(56, 40, (b, w, h) => {
  // A chair that is drawn up to a window, and a cup on its sill's shelf.
  block(b, 4, h - 34, 4, 34, wood)
  block(b, 4, h - 15, 21, 5, wood)
  block(b, 21, h - 11, 3, 11, wood)
  block(b, 8, h - 20, 15, 5, red)
  trestle(b, 34, h - 18, 18, 18, wood, 3)
  cup(b, 40, h - 18)
})
const round = piece(40, 40, ({ d, disk }) => {
  disk(ink, 19, 19, 18)
  disk('#9f514b', 19, 19, 17)
  disk('#6d3945', 19, 19, 14)
  for (let v = -12; v <= 12; v++) {
    const half = R(Math.sqrt(150 - v * v))
    d(v < -5 ? '#1c1f45' : v < 1 ? '#5b4070' : v < 6 ? '#a86a6a' : '#3d3a66', 19 - half, 19 + v, half * 2)
  }
  for (const [u, v, high] of [[11, 21, 9], [17, 24, 7], [26, 20, 11]]) d('#2a2243', u, v, 5, high)
  d('#ffcc87', 27, 23, 2, 2)
  d('#9f514b', 18, 6, 2, 26)
  d('#9f514b', 6, 18, 26, 2)
}, { light: { y: -20, radius: 54, color: '#ffbe74', power: 0.4 } }) // prettier-ignore
const kettle = toy({
  id: 'landing-kettle',
  w: 26,
  h: 24,
  word: prompts.lift,
  lasts: 1.4,
  does: (it, w) => void w.noise('kettle', it.x, it.y - 10, { volume: 0.5 }),
  paint(b, x, y, u) {
    const up = u ? R(8 * S(u * Math.PI)) : 0
    b.d(ink, x - 10, y - 4, 20, 4)
    b.d('#8a7f9e', x - 9, y - 3, 18, 2)
    b.disk(ink, x, y - 11 - up, 9, 7)
    b.disk('#c2453f', x, y - 11 - up, 8, 6)
    b.d('#ee8a5e', x - 5, y - 14 - up, 4, 3)
    b.line(ink, x + 7, y - 11 - up, x + 12, y - 17 - up, 3)
    b.line('#c2453f', x + 7, y - 11 - up, x + 12, y - 17 - up, 1)
    b.line('#d48a59', x - 6, y - 17 - up, x, y - 21 - up, 1)
    b.line('#d48a59', x, y - 21 - up, x + 6, y - 17 - up, 1)
  },
})
/** Everything for whoever arrives, and one stand that is empty. Two pegs know what belongs into it. */
const hall = piece(64, 40, (b, w, h) => {
  const { d, line } = b
  for (let v = 0; v < 16; v++) {
    const half = 6 - Math.abs(v - 8) * 0.15
    d(ink, 9 - half - 1, h - 16 + v, half * 2 + 2)
    d(v % 5 ? '#2f7f97' : '#5fb7c6', 9 - half, h - 16 + v, half * 2)
  }
  d(ink, 4, h - 16, 10, 2)
  line(ink, 26, h - 7, 33, h - 38, 3)
  line('#d48a59', 26, h - 7, 33, h - 38, 1)
  for (let i = 0; i < 7; i++)
    line(i % 2 ? '#d99a52' : '#a5643c', 25 + (i % 3), h - 8, 21 + i * 1.6, h - 1, 1)
  // Shoes in every size, all pointing in.
  for (const [n, tones] of [red, green, brass, steel].entries()) {
    const u = 38 + n * 6
    block(b, u, h - 6 + n, 4, 6 - n, tones)
    d(tones[1], u - 2, h - 2, 3, 2)
  }
})

/** A bench at the fire, with a box of matches and half a slice of bread. */
const ledge = piece(40, 16, (b, w, h) => {
  trestle(b, 1, h - 10, 36, 10, wood, 3)
  block(b, 6, h - 15, 5, 5, red)
  b.d('#fff3bb', 24, h - 11, 9, 1)
})

export const atFall = [
  at(97, 55, { ...seats, dx: -4 }),
  at(103, 55, { ...hammock, dx: 2 }),
  at(101, 52, { ...wallClock, free: true, dx: -8, dy: 0 }),
  at(92, 48, pane({ id: 'reader', who: 'reader', dx: 0 })),
  at(112, 54, { ...caps(0), dx: 0 }),
  at(108, 55, { ...caps(1), dx: 0 }),
  at(117, 55, { ...caps(1), dx: 0 }),
  // First Weights.
  at(144, 55, { ...stores, dx: -6 }),
  at(134, 55, { ...camp, dx: 4 }),
  at(143, 55, { ...acorn, dx: -26 }),
  // The Landing.
  at(192, 54, { ...lonely, dx: 6 }),
  at(194, 52, { ...round, free: true, dx: 8, dy: 0 }),
  at(188, 54, { ...hall, dx: 6 }),
  at(185, 54, { ...kettle, dx: 8 }),
  at(180, 54, { ...ledge, dx: 0 }),
  at(174, 54, ribbon({ up: 26, dx: 8 })),
].flat()
