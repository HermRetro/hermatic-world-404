import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { crate, bag, note, wheel } from './craft.js'
import { boards, hangingLight } from './hearths.js'
const { sin, cos, PI } = Math
function dial(b, c, x, y, r) {
  const { disk, d } = b
  disk(c.ink, x, y, r + 6)
  disk(c.wood, x, y, r + 3)
  disk(c.rope, x, y, r)
  disk(c.grain, x, y, r - 4)
  disk(c.cloth, x, y, r - 6)
  for (let i = 0; i < 60; i++) {
    const a = (i * PI) / 30
    d(c.wood, x + (r - 9) * cos(a), y + (r - 9) * sin(a), 1, i % 5 ? 1 : 4)
  }
}
function terminus(b, c) {
  const { d, disk, line } = b
  // Tiled ticket wicket, timetable board and an empty waiting bench.
  boards(b, c, -380, -77, 770, 81, c.iron)
  for (let i = -2; i <= 2; i++) {
    const x = i * 131
    d(c.ink, x - 55, -142, 110, 88)
    d(c.iron, x - 52, -139, 104, 82)
    for (let v = -134; v <= -65; v += 11) d(c.dark, x - 48, v, 96, 2)
  }
  d(c.ink, -81, -121, 148, 54)
  d(c.grain, -79, -119, 143, 50)
  d(c.dark, -76, -117, 137, 45)
  for (let i = 0; i < 4; i++) {
    const y = -115 + i * 11
    disk(i % 2 ? c.red : c.sage, -66, y + 3, 3)
    for (let j = 0; j < 7; j++) d(i % 2 ? c.steel : c.rope, -56 + 13 * j, y, 4 + b.rnd() * 6, 4)
  }
  for (const x of [240]) {
    d(c.ink, x - 50, -32, 100, 28)
    for (let j = 0; j < 3; j++) d(c.wood, x - 48, -30 + j * 7, 96, 5)
    for (const s of [-1, 1]) d(c.iron, x + 39 * s, -38, 7, 39)
    d(c.grain, x - 49, -15, 99, 4)
  }
  for (let x = -287; x < 288; x += 119) {
    line(c.iron, x, -155, x + 109, -312, 7)
    line(c.iron, x, -155, x - 109, -312, 7)
  }
  dial(b, c, -73, -263, 52)
  d(c.iron, -375, -167, 753, 13)
  hangingLight(b, c, 155, -164, -93)
  hangingLight(b, c, -192, -302, -115)
}
function postOffice(b, c) {
  const { d, line, disk } = b
  // A brass gravity chute feeds the parcels bench beside the letter slot.
  for (const u of [244, 285]) {
    d(c.ink, u - 14, -473, 29, 436)
    d(c.wood, u - 11, -473, 23, 429)
    d(c.grain, u - 7, -473, 4, 421)
    for (let i = -316; i < -60; i += 53) {
      d(c.ink, u - 15, i, 31, 11)
      d(c.wood, u - 14, i + 1, 29, 6)
    }
    d(c.ink, u - 16, -65, 33, 34)
    d(c.red, u - 13, -62, 27, 6)
  }
  crate(b, c, 230, 0, 41, 30)
  bag(b, c, 353, 0, 17)
  // Case for misaddressed envelopes and postcards on the clerk's desk.
  d(c.ink, -143, -99, 99, 53)
  d(c.shade, -140, -96, 93, 47)
  for (let i = 0; i < 6; i++) note(b, c, -125 + (i % 3) * 29, -82 + Math.floor(i / 3) * 20)
  hangingLight(b, c, -82, -144, -98)
  for (const x of [23, 58, 93]) {
    const y = -301 + 19 * sin(x)
    line(c.grain, x, -489, x, y)
    disk(c.ink, x, y, 13)
    disk(c.rope, x, y, 10)
    hull(b, c.red, [
      [x - 11, y],
      [x, y - 9],
      [x + 11, y],
      [x, y + 9],
    ])
  }
}
function watchmaker(b, c) {
  const { d, line, disk } = b
  boards(b, c, 77, -287, 301, 294)
  dial(b, c, 127, -119, 39)
  // Tiny tools hang in height order, with a pair of empty nail holes.
  d(c.ink, 226, -162, 94, 82)
  d(c.shade, 230, -158, 86, 73)
  for (let i = 0; i < 6; i++) {
    const x = 241 + i * 13
    disk(c.grain, x, -146, 2)
    if (i === 2) continue
    line(c.steel, x, -141, x, -126 + i * 4, 2)
    d(c.wood, x - 2, -127 + i * 4, 6, 12)
    if (i < 3) d(c.steel, x - 5, -142, 12, 5)
  }
  for (const x of [110, 139, 169]) wheel(b, c, x, -24, 15, 0)
  d(c.ink, 90, -10, 102, 10)
  d(c.wood, 90, -10, 102, 4)
  hangingLight(b, c, -56, -288, -83)
  hangingLight(b, c, 210, -212, -131, '#ffbd51')
}
export function depots(b, c, p) {
  if (p.plan === 'loft') watchmaker(b, c)
  if (p.plan === 'gantry') terminus(b, c)
  if (p.plan === 'sorting') postOffice(b, c)
}
export function clockHands(b, c, p, t, open) {
  const [x, y, r] = p.plan === 'loft' ? [127, -119, 39] : [-73, -263, 52]
  const angle = open ? t * 0.33 : 0.68
  for (const [a, s] of [
    [angle, 0.71],
    [angle / 12 + 2.8, 0.53],
  ])
    b.line(c.ink, x - 1, y - 1, x - 1 + r * s * cos(a), y - 1 + r * s * sin(a), 3)
  b.disk(c.red, x, y, 4)
  halo(b.ctx, x, y, 97, '#ffc676')
}
