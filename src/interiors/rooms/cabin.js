import { ink, rose, peach, cream } from '../../brush.js'
import { shelf, star } from '../details.js'
import { barrel, desk, pot, timber, trunk, windowPane } from './joinery.js'
import { beam, blocks, bloom, deck, flicker, lantern, lineBetween, post, stamp, steam } from './craft.js'

const S = Math.sin
const books = stamp(55, 84, (b) => shelf(b, 27, 84, 4))

function jars({ d }, x, y, count) {
  for (let i = 0; i < count; i++) {
    const u = x + i * 14,
      h = 11 + (i % 3) * 2
    d(ink, u - 1, y - h - 1, 12, h + 1)
    d('#65818b', u, y - h, 10, h - 1)
    d(['#be5152', '#628766', '#d2854d', '#854865'][i % 4], u + 1, y - h + 3, 8, h - 5)
    d('#e6bb87', u + 2, y - 8, 6, 4)
    d('#8b534d', u, y - h - 2, 10, 3)
    d(peach, u, y - h - 2, 9)
    d('#ffeabc', u + 1, y - h + 2, 1, 4)
  }
}

function herbs(b, x, y) {
  const { d, line, rnd } = b
  d('#f1ae73', x, y, 1, 9)
  for (let i = -2; i <= 2; i++) {
    const v = y + 17 + rnd() * 8
    line('#617559', x, y + 8, x + i * 3, v)
    for (let j = 0; j < 4; j++)
      d(i % 2 ? '#54806a' : '#859d60', x + i * 3 - 2 + rnd() * 2, v - j * 3, 3, 4)
    d(i % 2 ? '#e5795d' : '#dfb75e', x + i * 3, v, 2, 3)
  }
  d(rose, x - 4, y + 8, 9, 2)
}

function hearth(b, x) {
  const { d, disk } = b
  blocks(b, x - 24, -128, 49, 77, ['#703948', '#833d46', '#af5751', '#c2775b'])
  for (let j = 0; j < 4; j++) d('#6c3343', x - 24 - j * 5, -84 + 6 * j, 49 + j * 10, 8)
  d(ink, x - 45, -63, 91, 63)
  blocks(b, x - 43, -58, 87, 58, ['#8b4249', '#713344', '#c76752', '#ce8358'])
  function opening(r, color) {
    disk(color, x, -28, r, r * 0.8)
    d(color, x - r, -28, 2 * r + 1, 28)
  }
  opening(34, '#552737')
  opening(31, '#b75543')
  opening(28, '#321d30')
  opening(25, '#21182a')
  for (let i = 0; i <= 10; i++) {
    const a = (i * Math.PI) / 10
    d('#ce6b51', x + 31 * Math.cos(a) - 3, -28 - 25 * S(a), 7, 4)
    d(peach, x + 31 * Math.cos(a) - 3, -28 - 25 * S(a), 4)
  }
  beam(b, x - 51, -65, 103)
  for (let i of [-37, 37]) {
    d('#eeb978', x + i - 2, -76, 5, 11)
    d(cream, x + i - 2, -76, 2, 10)
    d(peach, x + i - 1, -82, 3, 6)
    bloom(b, x + i, -79, 18)
  }
  disk(ink, x, -95, 21)
  disk('#bc6453', x, -95, 19)
  disk('#52273c', x, -95, 17)
  disk('#ffe49c', x, -95, 14)
  for (let i = 0; i < 12; i++)
    d('#854041', x - 1 + 11 * S((i * Math.PI) / 6), -96 + 11 * Math.cos((i * Math.PI) / 6), 2, 2)
  d('#ac5247', x - 54, -4, 109, 4)
  for (let i = -51; i <= 51; i += 6) d(peach, x + i, -3, 3, 2)
  bloom(b, x, -18, 91, '#ff772c', 77)
}

function attic(b, upper, night) {
  const { d, disk, line } = b
  const y = upper.y
  timber(b, upper, true)
  // The flue continues through the loft and breaks through the ridge.
  blocks(b, 283, -330, 35, 186)
  beam(b, 279, -337, 43)
  disk(ink, 199, y - 121, 20)
  disk('#b66251', 199, y - 121, 18)
  disk(night ? '#354572' : '#da8767', 199, y - 121, 15)
  if (night) star(b, 193, y - 127, 2)
  b.view?.(184, y - 136, 31, 31, (j) => 15 - Math.round(Math.sqrt(225 - (j - 15) ** 2)))
  d(ink, 198, y - 137, 3, 32)
  d(ink, 183, y - 122, 32, 3)
  windowPane(b, 240, y - 35, night, false)
  desk(b, 240, y)
  // Pine bed, turned knobs, folded quilt and a stitched sawtooth border.
  for (const i of [100, 178]) {
    post(b, i, y - 37, y)
    disk('#c67750', i, y - 37, 5)
    d(peach, i - 3, y - 40, 4, 2)
  }
  d('#eed29a', 105, y - 24, 69, 12)
  disk(cream, 117, y - 26, 12, 5)
  d('#287575', 126, y - 27, 48, 17)
  d('#62b29a', 126, y - 27, 47, 3)
  for (let j = 0; j < 4; j++) {
    const x = 126 + j * 12
    line('#eeb966', x, y - 21, x + 5, y - 16)
    line('#eeb966', x + 5, y - 16, x + 11, y - 22)
  }
  beam(b, 97, y - 12, 85)
  const cord = lineBetween(b, 105, y - 81, 177, 9)
  for (const i of [113, 138, 161]) herbs(b, i, cord(i))
  trunk(b, 348, y)
  pot(b, 348, y - 24)
  lantern(b, 192, y - 95, y - 64)
  lantern(b, 371, y - 95, y - 64)
}

function cellar(b, lower) {
  const { d, disk, rock, hanging, rnd } = b
  const { y } = lower
  blocks(b, -7, 12, 505, 185)
  d('#15162988', -7, 12, 505, 186)
  for (let i of [40, 131, 277, 378]) post(b, i, 12, y, 26)
  for (let i = 0; i < 11; i++) hanging(44 + i * 31, 15, 9 + rnd() * 16)
  beam(b, 26, 11, 368)
  for (let j = 0; j < 3; j++) {
    const v = y - 79 + j * 25
    beam(b, 142, v, 119)
    jars(b, 149, v, 8)
  }
  const cord = lineBetween(b, 279, 27, 375, 11)
  for (let i = 294; i < 370; i += 22) herbs(b, i, cord(i))
  for (let i of [303, 338]) barrel(b, i, y)
  barrel(b, 321, y - 35)
  trunk(b, 171, y)
  for (let i = 0; i < 15; i++) {
    const x = 209 + (i % 5) * 10,
      v = y - 17 - Math.floor(i / 5) * 8
    disk(i % 3 ? '#d55e46' : '#df973e', x, v, 6, 6)
    d(peach, x - 3, v - 4, 3, 2)
    d('#8eae67', x, v - 8, 5, 3)
  }
  for (let i = 1; i <= 2; i++) beam(b, 201, y - 8 * i, 57)
  for (let i of [116, 277]) lantern(b, i, 17, 57)
  deck(b, lower, true)
  for (let i = 0; i < 15; i++) rock(28 + i * 26, y + 40 + rnd() * 14, 25, 19 + rnd() * 14)
  for (let i = 0; i < 3; i++) d('#11172f55', -7, y + 26 + i * 6, 505, 44)
}

export function cabin(b, place, night) {
  const { d, line } = b
  const [base, upper, lower] = place.floors
  cellar(b, lower)
  timber(b, base)
  // Sloped extensions cover the spaces outside the attic footprint.
  for (const [a, end] of [
    [75, -10],
    [455, 502],
  ]) {
    for (let i = Math.min(a, end); i <= Math.max(a, end); i++) {
      const v = -160 + Math.round((27 * (i - a)) / (end - a))
      d(ink, i, v, 1, -127 - v)
      d('#9e4749', i, v + 2, 1, 7)
      d(peach, i, v + 2)
    }
  }
  attic(b, upper, night)
  windowPane(b, 144, -36, night)
  windowPane(b, 451, -34, night, false)
  for (const x of [144, 451]) {
    for (let i = 0; i < 36; i++) {
      d(night ? '#89caff11' : '#ffb54e17', x - 21 - i * 0.62, i - 36, 29 + i * 0.3)
      d('#ffde9313', x + 14 - i * 0.62, i - 36, 6)
    }
  }
  hearth(b, 300)
  desk(b, 144, 0)
  pot(b, 451, 0)
  lantern(b, 56, -127, -94)
  lantern(b, 365, -127, -92)
  const cord = lineBetween(b, 182, -121, 256, 11)
  for (let i of [194, 219, 240]) herbs(b, i, cord(i))
  // Sliding rail and metal stops stay put when the bookcase moves.
  beam(b, 8, -88, 107)
  for (let i of [10, 111]) line(ink, i, -87, i, -76, 3)
  for (let i of [71, 101]) post(b, i, -79, 0)
  d('#19172d', 76, -78, 21, 78)
  for (let i = 0; i < 6; i++) d('#623847', 77, -70 + i * 12, 19, 2)
  d('#d77850', 119, -40, 9, 10)
  d(cream, 119, -41, 9, 2)
  d('#eaa25b', 116, -38, 4, 5)
}

function cat({ d, disk }, x, y, t, night) {
  const breath = S(t * 2) > 0 ? 1 : 0
  disk(ink, x, y - 6, 15, 6 + breath)
  disk('#d76c46', x, y - 6, 13, 5 + breath)
  d('#f39a55', x - 5, y - 11 - breath, 11, 3)
  for (const i of [-4, 0, 4]) d('#994442', x + i, y - 11 - breath, 2, 4)
  const a = x - 10,
    v = y - (night ? 8 : 13)
  for (let i of [-6, 3]) {
    d(ink, a + i, v - 8, 4, 5)
    d('#ffb265', a + i + 1, v - 7, 2, 4)
  }
  disk('#e47c48', a, v, 7, 6)
  for (let i of [-4, 2]) d(ink, a + i, v, 3, night || S(t * 2) > 0.96 ? 1 : 3)
  d(cream, a - 2, v + 3, 5, 2)
  d('#ffb960', x - 7, y - 5, 17, 4)
  d('#ffe1a0', x - 9, y - 5, 5, 4)
  d('#f29a54', x + 9, y - 7 + S(t * 2), 5, 5)
}

export function cabinLife(b, g, t) {
  const { d, line } = b
  const zone = g.world.zones[g.region]
  for (const x of [56, 365]) flicker(b, x, x === 56 ? -94 : -92, t)
  for (const x of [192, 371]) flicker(b, x, -208, t)
  const open = g.discoveries.has('bookcase')
  books(b, open ? 8 : 59, -84)
  if (!open) {
    d('#fff1ac', 82, -57, 4, 17)
    star(b, 84, -62, 2 + Math.round(S(t * 3)))
    flicker(b, 84, -57, t, 27)
  } else {
    for (let i of [116, 277]) flicker(b, i, 57, t)
    for (let j = 0; j < 4; j++) star(b, 151 + 28 * j, 55 + (j % 2) * 25, 1, '#ffe095')
  }
  const minute = (Math.floor(zone.hour * 60) * Math.PI) / 30,
    hour = minute / 12
  for (const a of [minute, hour]) {
    const r = a === minute ? 11 : 7
    line(ink, 300, -95, 300 + r * S(a), -95 - r * Math.cos(a), 2)
  }
  cat(b, 236, -2, t, zone.night > 0.5)
  steam(b, 121, -43, t)
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.23 + i / 5) % 1
    b.disk(
      p < 0.65 ? '#e7bca42c' : '#e7bca41a',
      300 + p * 19 + 4 * S(t + i),
      -339 - 32 * p,
      3 + 7 * p,
      3 + 3 * p,
    )
  }
  for (let i = -21; i <= 21; i++) {
    const height = (1 - Math.abs(i) / 23) * (19 + 7 * S(t * 6 + i * 0.46) + 4 * S(t * 9 - i * 0.23)) + 3
    d('#ef5031', 300 + i, -6 - height, 1, height)
    d('#ffa331', 300 + i, -6 - height * 0.78, 1, height * 0.78)
    d('#fff198', 300 + i, -6 - height * 0.42, 1, height * 0.42)
  }
  for (let j = 0; j < 11; j++) {
    const p = (t * 0.64 + j * 0.374) % 1
    d(p > 0.65 ? rose : cream, 300 + 17 * S(j * 7 + t * 2), -11 - p * 35, 1, 2)
  }
  flicker(b, 300, -15, t, 103)
}
