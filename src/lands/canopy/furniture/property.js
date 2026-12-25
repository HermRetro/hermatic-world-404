import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { at } from '../../kit/place.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { emit } from '../../../lighting/lights.js'
import { block, blue, brass, dark, green, pale, piece, red, steel, wood } from './wood.js'

// Lost Property: a root with shelves in it. Everything here was somebody's, and it has been sorted by a rule that
// only becomes clear when one stops asking for it: by colour, by how it sounds, by how much it is missed.
const R = Math.round
const S = Math.sin

const bell = toy({
  id: 'counter-bell',
  w: 60,
  h: 30,
  word: prompts.ring,
  lasts: 1.2,
  // They answer it, wherever they are.
  does(it, w) {
    w.noise('bell', it.x, it.y - 22, { volume: 0.5, pitch: 2 })
    w.noise('pigeon', it.x + 60, it.y - 60, { volume: 0.4 })
  },
  paint(b, x, y, u) {
    block(b, x - 29, y - 20, 58, 20, wood)
    for (let n = 0; n < 5; n++) block(b, x - 26 + n * 11, y - 14, 9, 11, dark)
    block(b, x - 31, y - 22, 62, 3, wood)
    const shake = u ? R(S(u * 60) * (1 - u) * 2) : 0
    b.d(ink, x - 6 + shake, y - 30, 12, 8)
    b.d('#d99a52', x - 5 + shake, y - 28, 10, 5)
    b.d('#ffe08a', x - 4 + shake, y - 29, 6, 2)
    b.d(ink, x - 1 + shake, y - 32 + (u && u < 0.15 ? 1 : 0), 3, 3)
    // A pen on a string, and the string is as long as it has ever been needed.
    b.line('#fff3bb', x + 12, y - 24, x + 19, y - 30, 1)
    b.line('#d48a59', x + 12, y - 22, x + 22, y - 12, 1)
    // A pile of forms, all signed with a claw.
    block(b, x - 24, y - 27, 11, 5, pale)
    b.d('#c08a6a', x - 22, y - 25, 6, 1)
  },
})

const things = [
  (b, x, y, t) => block(b, x, y - 7, 7, 7, t),
  (b, x, y, t) => {
    b.disk(ink, x + 4, y - 4, 4)
    b.disk(t[1], x + 4, y - 4, 3)
    b.d(t[2], x + 2, y - 6, 2, 1)
  },
  (b, x, y, t) => {
    b.line(ink, x + 1, y - 1, x + 7, y - 11, 3)
    b.line(t[1], x + 1, y - 1, x + 7, y - 11, 1)
  },
  (b, x, y, t) => {
    block(b, x, y - 4, 9, 4, t)
    block(b, x + 1, y - 8, 7, 3, t)
  },
  (b, x, y, t) => {
    block(b, x + 1, y - 10, 5, 10, t)
    b.d(t[2], x + 2, y - 12, 3, 2)
  },
]
/** Shelves on the back wall, `rows` of them; `tones` are the colours that are kept here. */
const rack = (seed, wide, rows, kept) =>
  piece(wide, rows * 17 + 4, (b, w, h) => {
    for (const u of [1, wide - 6]) block(b, u, 0, 3, h, dark)
    for (let j = 0; j < rows; j++) {
      const v = h - 3 - j * 17
      b.d(ink, 0, v - 1, wide - 1, 4)
      b.d('#9f514b', 1, v, wide - 3, 2)
      b.d('#d48a59', 1, v, wide * 0.7, 1)
      for (let u = 6; u < wide - 16; u += 11) {
        const pick = R(speck(u, j, seed) * 60)
        if (pick % 9 === 4) continue
        things[(pick + j) % 5](b, u, v - 1, kept[(pick + j) % kept.length])
      }
    }
  }, { layer: -3 }) // prettier-ignore

/** The outline of somebody on the wall, in chalk, with headphones on. So tall she is not yet. */
const outline = toy({
  id: 'outline',
  w: 36,
  h: 62,
  word: prompts.listen,
  lasts: 3.4,
  does: (it, w) => void w.noise('rewind', it.x, it.y - 40, { volume: 0.4 }),
  paint(b, x, y, u, it, t) {
    const glow = u ? S(u * Math.PI) : 0
    const chalk = glow > 0.4 ? '#fff3bb' : '#c08a6a'
    // Drawn in one go round somebody who would not stand still: head, coat, two boots.
    for (let n = 0; n < 44; n++) {
      const a = (n / 44) * Math.PI * 2
      if (n % 9) b.d(chalk, x + 10 * Math.cos(a), y - 46 + 10 * S(a), 1, 1)
    }
    for (const side of [-1, 1])
      for (const [from, to] of [
        [[4, -36], [8, -33]],
        [[8, -33], [14, -14]],
        [[14, -14], [6, -13]],
        [[6, -13], [6, -2]],
        [[6, -2], [9, 0]],
        [[1, -13], [1, -2]],
      ]) b.line(chalk, x + side * from[0], y + from[1], x + side * to[0], y + to[1], 1) // prettier-ignore
    // Real ones hang on it, on a nail, and there is something in them.
    b.d(ink, x - 10, y - 58, 21, 3)
    b.d('#c2453f', x - 9, y - 58, 19, 1)
    for (const side of [-1, 1]) {
      block(b, x + side * 11 - 2, y - 52, 5, 9, red)
      if (!glow) continue
      const far = ((t * 14) | 0) % 6
      b.d('#fff3bb', x + side * (16 + far), y - 49, 1, 3)
    }
    if (glow) emit(b.ctx, x, y - 46, 34, 0xffcc87, 0.5 * glow)
  },
})

const steps = piece(26, 40, (b, w, h) => {
  // A ladder that somebody needed more. It has a label.
  for (const u of [3, 18]) b.line(ink, u - 2, h, u + 1, 1, 4)
  for (const u of [3, 18]) b.line('#d48a59', u - 2, h, u + 1, 1, 2)
  for (let v = 6; v < h; v += 7) block(b, 3, h - v, 15, 2, wood)
  b.d('#fff3bb', 12, 12, 7, 5)
  b.d('#d48a59', 15, 9, 1, 3)
})
const umbrellas = piece(30, 28, (b, w, h) => {
  // A stand for umbrellas, with one of every kind except the one with a handle like a crook.
  block(b, 6, h - 14, 17, 14, steel)
  for (const [n, tones] of [red, green, blue, brass].entries()) {
    b.line(ink, 8 + n * 4, h - 14, 5 + n * 6, h - 27 + (n % 2) * 3, 3)
    b.line(tones[1], 8 + n * 4, h - 14, 5 + n * 6, h - 27 + (n % 2) * 3, 1)
  }
})
const trunk = toy({
  id: 'lost-trunk',
  w: 44,
  h: 26,
  word: prompts.open,
  lasts: 2,
  // Inside there is evening, exactly as much as fits.
  does: (it, w) => void w.noise('creak', it.x, it.y - 14, { volume: 0.6 }),
  paint(b, x, y, u) {
    const up = u ? R(13 * Math.min(1, 2 * S(u * Math.PI))) : 0
    if (up) {
      b.d('#1c1f45', x - 19, y - 17 - up, 38, up + 2)
      b.d('#6a4166', x - 19, y - 17 - up * 0.4, 38, up * 0.4)
      for (let n = 0; n < 5; n++)
        if (n * 3 < up) b.d('#fff3bb', x - 15 + n * 7, y - 18 - ((n * 5) % up), 1, 1)
      emit(b.ctx, x, y - 20, 40, 0xffbe74, 0.05 * up)
    }
    block(b, x - 20, y - 16, 40, 16, green)
    block(b, x - 21, y - 21 - up, 42, 6, green)
    for (const v of [-13, 10]) b.d('#d99a52', x + v, y - 16, 3, 16)
    b.d('#ffe08a', x - 2, y - 14, 4, 5)
    for (const [i, tone] of ['#c2453f', '#fff3bb', '#2f7f97'].entries())
      b.d(tone, x - 8 + i * 6, y - 8 + (i % 2) * 2, 4, 3)
  },
})

export const atProperty = [
  at(114, 73, { ...bell, dx: -4 }),
  at(104, 73, { ...outline, dx: 4 }),
  at(107, 73, { ...trunk, dx: 10 }),
  at(100, 73, { ...umbrellas, dx: 0 }),
  at(118, 73, { ...steps, dx: -2 }),
  // Everything red, everything that is missed, everything that is nobody's.
  at(102, 70, { ...rack(181, 74, 3, [red, brass, pale]), free: true, dx: -30, dy: 6 }),
  at(115, 71, { ...rack(182, 62, 2, [blue, steel, green]), free: true, dx: -2, dy: 0 }),
  at(110, 64, { ...rack(183, 84, 2, [brass, wood, pale, green]), dx: 0 }),
  at(116, 73, lamp({ look: 'jar', hang: false, free: true, dx: 6, dy: -22 })),
  at(106, 67, lamp({ look: 'paper', hang: true, cord: 14 })),
].flat()
