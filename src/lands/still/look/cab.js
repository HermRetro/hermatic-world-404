import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { once } from '../../kit/behind/marks.js'
import { write } from '../../kit/text/write.js'

// The car of the 4:04: cream and gold, nine squares long, with a bench nobody may sit on for long and two lamps.
const R = Math.round
const [long, high] = [144, 80]
const [ink, dark, wood, face, gold, cream, pale] = [
  '#2a2440',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#f6e7bd',
  '#fff3bb',
]

const shell = once(long + 16, high + 26, (b) => {
  const { d, disk } = b
  const [x, y] = [8, 26]
  // Inside: a dado of dark wood, and above it windows onto the haze.
  d('#5e5470', x + 2, y + 14, long - 4, 52)
  d('#96747a', x + 2, y + 14, long - 4, 28)
  d('#c99e78', x + 2, y + 32, long - 4, 10)
  for (let u = 0; u <= long; u += 24) {
    d(ink, x + u - 3, y + 12, 6, 34)
    d(wood, x + u - 2, y + 12, 4, 34)
    d(face, x + u - 2, y + 12, 1, 34)
  }
  d(ink, x, y + 42, long, 24)
  for (let u = 3; u < long - 6; u += 8) {
    d(dark, x + u, y + 45, 7, 20)
    d(wood, x + u, y + 45, 1, 20)
  }
  d(gold, x + 2, y + 43, long - 4, 1)
  // The bench along the wall.
  for (const u of [28, 86]) {
    d(ink, x + u, y + 51, 32, 5)
    d(face, x + u + 1, y + 52, 30, 2)
    d(ink, x + u + 3, y + 56, 3, 9)
    d(ink, x + u + 26, y + 56, 3, 9)
  }
  // A rail for the hands, with four loops.
  d(ink, x + 14, y + 19, long - 28, 3)
  d(gold, x + 14, y + 20, long - 28, 1)
  // The roof with its rounded ends, on it a clerestory.
  for (let v = 0; v < 16; v++) {
    const inset = v < 7 ? R((7 - v) ** 1.5 / 2.6) : 0
    d(ink, x - 5 + inset, y + v, long + 10 - 2 * inset)
    if (v > 0 && v < 15)
      d(v < 3 ? pale : v < 11 ? cream : '#d5c3a4', x - 4 + inset, y + v, long + 8 - 2 * inset)
  }
  d(gold, x - 4, y + 12, long + 8, 2)
  d(face, x - 4, y + 14, long + 8, 1)
  // The floor, and the skirt under it.
  d(ink, x - 5, y + 64, long + 10, 16)
  d(pale, x - 4, y + 64, long + 8, 2)
  d(cream, x - 4, y + 66, long + 8, 9)
  d(gold, x - 4, y + 69, long + 8, 1)
  d('#a98068', x - 4, y + 75, long + 8, 3)
  for (const u of [10, 60, 110]) {
    d(ink, x + u, y + 71, 24, 3)
    d(gold, x + u + 1, y + 72, 22, 1)
  }
  // What it hangs by: two arms with two wheels each, on both sides of the rail.
  for (const u of [16, long - 16]) {
    d(ink, x + u - 5, y - 16, 10, 18)
    d(wood, x + u - 4, y - 15, 8, 16)
    d(gold, x + u - 4, y - 15, 2, 16)
    disk(ink, x + u, y + 1, 7, 3)
    disk(gold, x + u, y + 1, 6, 2)
  }
})

/** `it.lit` 0 to 1 is how much light is in it, `it.travel` the pixels it has gone. */
export function cab(it, b, w) {
  const [x, y] = [R(it.x) - long / 2, R(it.y) - high]
  b.ctx.drawImage(shell(), x - 8, y - 26)
  for (const u of [16, long - 16])
    for (const side of [-9, 9]) {
      const [cx, cy] = [x + u + side, y - 9]
      b.disk(ink, cx, cy, 7)
      b.disk('#a8664f', cx, cy, 6)
      b.disk(dark, cx, cy, 3)
      const a = it.travel / 6
      b.d(gold, cx + R(4 * Math.cos(a)) - 1, cy + R(4 * Math.sin(a)) - 1, 2, 2)
    }
  // The plate on its side says when it goes.
  const plate = x + long / 2
  b.d(ink, plate - 15, y + 3, 30, 9)
  b.d(it.lit > 0.5 ? '#8f4d49' : dark, plate - 14, y + 4, 28, 7)
  write(b, it.time, plate, y + 5, {
    font: 'small',
    align: 'center',
    color: it.lit > 0.5 ? pale : '#c99e78',
  })
  const sway = w.reduced ? 0 : R(2 * Math.sin(it.travel / 26))
  for (let u = 26; u < long - 20; u += 30) {
    b.d(ink, x + u + (sway >> 1), y + 22, 1, 6)
    b.d(face, x + u + sway - 2, y + 27, 5, 1)
    b.d(face, x + u + sway - 2, y + 27, 1, 5)
    b.d(face, x + u + sway + 2, y + 27, 1, 5)
    b.d(face, x + u + sway - 2, y + 31, 5, 1)
  }
  // Two lamps, one of which has been dark for a while.
  for (const [n, u] of [40, 104].entries()) {
    const on = n ? it.lit : Math.max(it.lit, 0.35 * it.last)
    b.d(ink, x + u - 4, y + 16, 8, 6)
    b.d(on > 0.3 ? pale : '#7e6258', x + u - 3, y + 17, 6, 4)
    if (on > 0.05) emit(b.ctx, x + u, y + 24, 60 * on, warm, on)
  }
}

/** The folding grilles at both ends. `shut` 0 to 1 for the left and the right one. */
export function grilles(it, b) {
  const [x, y] = [R(it.x) - long / 2, R(it.y) - high]
  for (const [n, u] of [0, long].entries()) {
    const way = n ? -1 : 1
    const down = R(48 * it.shut[n])
    b.d(ink, u ? x + u - 6 : x, y + 14, 6, 4)
    if (down < 3) continue
    for (let v = 0; v < down; v += 8) {
      const tall = Math.min(8, down - v)
      b.line(gold, x + u + way * 1, y + 16 + v, x + u + way * 4, y + 16 + v + tall)
      b.line('#a8664f', x + u + way * 4, y + 16 + v, x + u + way * 1, y + 16 + v + tall)
    }
    b.d(ink, x + u + (n ? -6 : 0), y + 14 + down, 6, 2)
  }
}
