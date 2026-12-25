import { once } from '../../kit/behind/marks.js'
import { broken } from '../tower/times.js'
import {
  block,
  brass,
  dark,
  face,
  gold,
  ink,
  light,
  linen,
  part,
  R,
  rim,
  stone,
  wood,
  worn,
} from './tones.js'
import { pane } from './window.js'

// Whoever rings up here has a corner to wait in: a bench, a coat, a kettle on a spirit stove, and on the plaster the
// order in which the bells go, scratched in by many hands.
const floor = 176

const still = once(384, 208, (b) => {
  const { d, disk, line } = b
  for (const u of [160, 192]) pane(b, u, 80, 16, 64, { wall: '#6d5359', bars: 0, cross: 0.55 })
  // The order of the bells: five lines, and on them who comes when.
  for (let n = 0; n < 5; n++) d('#5a4350', 224, 30 + n * 6, 34, 1)
  for (const [n, note] of [0, 2, 4, 3, 1, 2, 4, 1, 0].entries()) {
    const [u, v] = [225 + n * 4, 53 - note * 6]
    d('#c9a27c', u, v, 3, 3)
  }
  for (let n = 0; n < 11; n++) d('#5a4350', 224 + n * 3 + (n > 4 ? 2 : 0), 62, 1, n % 5 === 4 ? 6 : 4)
  // A rope coiled on its peg, and a pair of gloves.
  d(ink, 141, 78, 8, 3)
  d(light, 141, 78, 6, 1)
  for (const [r, tone] of [
    [9, ink],
    [8, '#d5c3a4'],
    [6, ink],
    [5, '#a8937f'],
    [3, ink],
  ])
    disk(tone, 144, 92, r)
  disk('#6d5359', 144, 92, 2)
  d('#d5c3a4', 150, 96, 2, 15)
  // The bench at the wall, a cushion on it.
  const x = 226
  for (const u of [3, 35]) block(b, x + u, floor - 11, 4, 11, dark, wood, wood)
  block(b, x, floor - 14, 44, 4, wood, face, light)
  d(ink, x + 4, floor - 19, 17, 5)
  d('#a45658', x + 5, floor - 18, 15, 4)
  d(face, x + 5, floor - 18, 15, 1)
  // The stove with its kettle.
  d(ink, x + 27, floor - 17, 13, 3)
  disk(ink, x + 33, floor - 21, 6, 5)
  disk('#7f6474', x + 33, floor - 21, 5, 4)
  d(worn, x + 30, floor - 24, 4, 1)
  d(ink, x + 38, floor - 24, 4, 2)
  d(ink, x + 30, floor - 29, 7, 2)
  // An oil can and a broom.
  block(b, 337, floor - 9, 8, 9, brass, gold, light)
  line(ink, 341, floor - 9, 334, floor - 17, 2)
  line(ink, 331, floor - 3, 318, 108, 3)
  line(face, 331, floor - 3, 318, 108, 1)
  d(ink, 325, floor - 9, 13, 9)
  for (let u = 326; u < 337; u += 2) d(gold, u, floor - 8, 1, 7)
})

/** The corner of the ringers, with a coat that has just come off its hook, and doves' straw among the beams. */
export function ringers(b, x, y, t, reduced) {
  const { d } = b
  b.ctx.drawImage(still(), x, y)
  // The coat hangs from its hook until the roof breaks, and from then on it is on its way to the floor.
  d(ink, x + 278, y + 122, 4, 3)
  const u = part(t, broken.roof, broken.roof + 5)
  const [cx, cy] = [x + 280 - R(8 * Math.sin(u * 6)), y + 125 + R((floor - 125 - 8) * u * u)]
  const tall = R(30 - 22 * part(u, 0.85, 1))
  const wide = 7 + R(8 * part(u, 0.8, 1))
  for (let v = 0; v < tall; v++) {
    const half = R(3 + (wide - 3) * Math.min(1, v / 9)) + (v > tall - 5 ? 1 : 0)
    const off = R(3 * Math.sin(v * 0.2 + u * 9) * (u > 0 && u < 1 ? 1 : 0))
    d(ink, cx - half - 1 + off, cy + v, 2 * half + 2)
    d(v < 3 ? worn : '#5e5470', cx - half + off, cy + v, 2 * half)
    d('#7f6474', cx - half + off, cy + v, 2)
  }
  // The kettle was about to boil, and still is.
  const puffs = reduced ? 1 : 3
  for (let n = 0; n < puffs; n++) {
    const age = (((t * 0.6 + n / 3) % 1) + 1) % 1
    d(age < 0.5 ? linen : grey, x + 268 + R(3 * Math.sin(age * 7)), y + floor - 26 - R(16 * age), 2, 2)
  }
  d(rim, x + 257, y + floor - 15, 3, 1)
  d(stone, x + 256, y + floor - 14, 5, 1)
}
const grey = '#96747a'
