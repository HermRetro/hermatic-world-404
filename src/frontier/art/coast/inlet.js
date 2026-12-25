import { cream, ink, peach, red, rose } from '../../../art/brush.js'
import { brass, cable, dark, foundation, glow, rim, spark, timber, shape } from './details.js'
import { headlands, outcrop, sea, shimmer } from './quay.js'

const S = Math.sin
const R = Math.round

// Sandstone shelves, visible on the west face where the sea has cut away the cliff.
function stack(b, f, x, y, h, w) {
  const { d, rnd } = b
  const [shade, wall, sun] = f.night
    ? ['#222944', '#393957', '#504d70']
    : ['#39344f', '#634961', '#965a69']
  for (let j = 0; j < h; j++) {
    const a = j / h
    const half = R(w * (0.56 + 0.36 * a + 0.09 * S(j * 0.21) + rnd() * 0.04))
    const left = x - half - R((1 - a) * w * 0.2)
    d(shade, left, y - h + j, half * 2)
    d(wall, left, y - h + j, R(half * (0.75 + S(j * 0.09) * 0.15)))
    d(sun, left, y - h + j, j % 13 < 2 ? half * 0.72 : 1 + rnd() * 2)
    if (j % 17 === 0) d(shade, left + 3, y - h + j, half * 1.2)
  }
  for (let i = -w * 0.68; i < w * 0.28; i += 3) b.pine(x + i, y - h + 2, 7 + rnd() * 16, shade)
  for (let j = 0; j < 24; j++)
    d(shade + '93', x - w + rnd() * w * 1.7, y + rnd() * 7, 2 + rnd() * w * 0.6)
}

export function inlet(b, f) {
  headlands(b, f, 177, [
    [15, 56, 214, 0],
    [312, 22, 99, 0],
    [526, 29, 131, 0],
    [714, 15, 95, 0],
    [1210, 60, 288, 0],
    [78, 31, 118, 1],
    [1228, 30, 207, 1],
  ])
  sea(b, f, 177)
  for (const [x, h, w] of [
    [234, 30, 11],
    [259, 48, 17],
    [310, 21, 12],
    [475, 23, 16],
    [517, 35, 33],
    [558, 24, 14],
    [955, 13, 11],
    [986, 42, 17],
    [1404, 62, 35],
  ])
    stack(b, f, x, 186, h, w)
}

function wreck(b) {
  const { line, d, rnd } = b
  const ribs = '#272740'
  // The broken masts and ragged sail lean together. The forward rail
  // disappears below the waterline, leaving the passage clear.
  shape(b, ribs, 681, 211, [-92, -30, -59, -22, -56, -13, 28, -4, 86, -15, 71, 0, -74, 1])
  shape(b, '#653952', 681, 211, [-87, -26, -61, -19, -57, -11, -4, -4, -69, -7])
  for (let i = 0; i < 8; i++) {
    const x = 608 + i * 17
    d('#976064', x, 193 + R(S(i / 3) * 9), 4, 5)
    line(ribs, x, 209, x - 5, 184 + R(S(i / 3) * 15), 3)
  }
  for (const [x, y, u] of [
    [662, 98, 692],
    [609, 151, 634],
  ]) {
    line(ribs, x, y, u, 210, 4)
    line('#9e6070', x, y, u, 206)
    line(ribs, x - 24, y + 31, x + 41, y + 12, 3)
    line(rose, x - 24, y + 31, x + 41, y + 12)
    line(ribs, x, y + 3, x - 45, 189)
  }
  cable(b, 663, 103, 757, 197, 26)
  cable(b, 611, 153, 664, 107, 17)
  shape(
    b,
    '#874757',
    663,
    99,
    [6, 25, 39, 14, 34, 34, 38, 52, 32, 41, 31, 58, 26, 54, 24, 61, 21, 40, 18, 51, 12, 45],
  )
  shape(b, '#ca7966', 663, 99, [7, 26, 37, 16, 33, 24, 11, 33])
  shape(b, '#b3585c', 663, 99, [0, 0, 21, -3, 34, 1, 17, 2, 12, 6, 2, 6])
  line(ribs, 745, 204, 789, 176, 3)
  line(rose, 745, 204, 789, 176)
  for (let j = 0; j < 95; j++) {
    d(j % 4 ? '#221e3d88' : '#c57f8559', 590 + rnd() * 177, 211 + rnd() * 16, 3 + rnd() * 19)
  }
  for (let j = 0; j < 30; j++) d('#c8948d', 586 + rnd() * 175, 211 + rnd() * 2, 4 + rnd() * 13)
}

function lighthouse(b, x, y, restored, season) {
  const { d, line, disk, rnd } = b
  const lamp = y - 151
  for (let j = 0; j < 131; j++) {
    const h = y - j
    const width = R(29 - j * 0.111)
    const stripe = (j >= 41 && j < 63) || (j >= 94 && j < 114)
    d(ink, x - width - 1, h, 2 * width + 3)
    d(stripe ? '#703652' : '#706581', x - width + 1, h, 2 * width - 1)
    d(stripe ? '#b25153' : '#c09287', x - width + 1, h, width * 1.4)
    d(stripe ? '#e06f57' : '#f5c08e', x - width + 1, h, width * 0.84)
    d(stripe ? '#f99564' : '#ffe4a4', x - width + 1, h, 2)
    if (j % 8 === 0) d('#5b415945', x - width + 1, h, 2 * width - 1)
    if (rnd() < 0.32) d('#623e5540', x + R((rnd() - 0.5) * width), h, 4 + rnd() * 4, 2)
  }
  for (const [dx, j] of [
    [9, 42],
    [-6, 75],
    [6, 103],
  ]) {
    const a = x + dx,
      h = y - j
    disk(ink, a, h, 4)
    d(ink, a - 4, h, 9, 10)
    d(restored ? peach : '#414267', a - 2, h, 5, 8)
    d(timber, a, h, 1, 8)
    d(rose, a - 6, h + 9, 13, 2)
  }
  disk(ink, x, y - 24, 12)
  d(ink, x - 12, y - 24, 25, 26)
  disk(timber, x, y - 24, 9)
  for (let j = -8; j <= 8; j += 4) d('#884654', x + j - 1, y - 24, 3, 24)
  d(peach, x + 6, y - 14, 2, 3)
  rim(b, x, y - 3, 34)
  rim(b, x, y - 128, 20)
  for (const side of [-1, 1]) line(timber, x + side * 14, y - 118, x + side * 26, y - 132, 3)
  d(ink, x - 17, lamp - 12, 35, 27)
  d(restored ? '#ff9757' : '#4e5776', x - 14, lamp - 10, 29, 21)
  for (let j = -12; j <= 12; j += 6) d(restored ? peach : '#718097', x + j - 1, lamp - 8, 4, 17)
  for (const side of [-1, 1]) {
    d(timber, x + side * 9, lamp - 10, 2, 23)
    d(rose, x + side * 9, lamp - 10, 1, 23)
  }
  if (restored) {
    disk(cream, x, lamp, 6, 8)
    glow(b, x, lamp, 40)
  }
  rim(b, x, lamp + 15, 29)
  for (let j = -28; j <= 28; j += 7) d(ink, x + j, lamp + 3, 2, 12)
  d(ink, x - 29, lamp + 3, 59, 2)
  d(peach, x - 29, lamp + 3, 59)
  d(ink, x - 1, lamp - 42, 3, 24)
  disk(brass, x, lamp - 42, 3)
  for (let j = 0; j < 19; j++) {
    const w = R(3 + 18 * Math.sqrt(1 - ((18 - j) / 18) ** 2))
    d(ink, x - w - 1, lamp - 31 + j, 2 * w + 3)
    d('#79364c', x - w + 1, lamp - 31 + j, 2 * w - 1)
    d('#be4e52', x - w + 1, lamp - 31 + j, w * 1.22)
    d(season === 'winter' ? '#dce9f1' : peach, x - w + 1, lamp - 31 + j, 2)
    d(rose, x - R(w * 0.45), lamp - 31 + j)
  }
  rim(b, x, lamp - 13, 22)
}

export function shipyard(b, f) {
  const { d, rock, pine, rnd } = b
  const g = f.ground
  for (const x of [17, 54, 70, 179, 211, 1249, 1276, 1386, 1422])
    pine(x, g(x), 48 + rnd() * 60, '#1b253e', '#5a586b')

  for (const [x, w, h] of [
    [31, 50, 28],
    [171, 73, 37],
    [226, 51, 18],
    [1230, 46, 16],
    [1388, 65, 31],
  ])
    outcrop(b, f, x, w, h)
  for (const x of [382, 1040]) {
    b.post(x, g(x) + 29, 55)
    for (let j = 0; j < 4; j++) d(j % 2 ? brass : timber, x - 4, g(x) - 20 + j * 2, 9, 2)
  }
  for (const x of [402, 414, 1009, 1026]) {
    d(ink, x - 3, 236, 7, f.H - 236)
    d(timber, x - 2, 237, 4, 37)
    d(brass, x - 2, 237, 1, 12)
    for (let j = 0; j < 14; j++) d('#3c4365', x - 6 + rnd() * 4, 248 + j * 4, 7 + rnd() * 6)
  }
  // Diagonal braces carry the projecting ends down to the outer pilings.
  for (const [bank, pile] of [
    [398, 414],
    [1031, 1009],
  ]) {
    b.line(ink, bank, 244, pile, 260, 4)
    b.line(timber, bank, 244, pile, 260, 2)
  }
  // A close band of steel-blue water breaks away from the distant bay.
  for (let i = 0; i < 320; i++) {
    const z = rnd()
    const left = 401 + rnd() * 616
    d(i % 5 ? '#18234258' : '#839fba70', left, 239 + z * (f.H - 239), 2 + rnd() * 14)
  }
  for (let i = 0; i < 129; i++) {
    const x = 401 + rnd() * 620
    d(i % 4 ? '#93aebe84' : '#fff0b68a', x, 239 + rnd() * 5, 2 + rnd() * 8)
  }
  for (const x of [1060, 1080, 1156, 1189, 1204, 1360]) {
    const radius = 20 + rnd() * 10
    foundation(b, g, x, Math.round(radius), g(x) + 6)
    rock(x, g(x) + 7, radius, 16 + rnd() * 29)
  }
  wreck(b)
  foundation(b, g, 1120, 35, g(1120) - 2)
  const y = g(1120)
  lighthouse(b, 1120, y, f.restored, f.season)
  // Battered base, rain hood, exterior ladder and copper lens housing.
  for (let i = 0; i < 3; i++) rim(b, 1120, y - 9 + i * 4, 30 + i * 3, '#856070')
  for (let i = 0; i < 2; i++) {
    const u = 1137 + i * 6
    b.line(ink, u, 97, u + 9, 211, 2)
    b.line('#a4686a', u, 97, u + 9, 211)
  }
  for (let j = 0; j < 22; j++) d(timber, 1137 + j * 0.4, 100 + j * 5, 7)
  for (const side of [-1, 1]) {
    b.line(dark, 1120 + side * 26, 92, 1120 + side * 18, 111, 3)
    d(ink, 1120 + side * 22, 67, 2, 13)
    d(brass, 1120 + side * 22, 69, 2, 6)
  }
  shape(b, f.restored ? peach : red, 1120, 32, [0, 1, 13, -2, 30, 4, 19, 3, 9, 7, 0, 6])
  if (f.restored) {
    glow(b, 1120, 74, 50)
    for (let i = 0; i < 50; i++) d('#ffd68c59', 991 + rnd() * 39, 195 + rnd() * 91, 3 + rnd() * 6)
  }
}

// Precompute the lantern's falloff so even a foreshortened beam dissolves
// before its tip, with no colour strings allocated in the animation loop.
const ray = Array.from({ length: 85 }, (_, i) => {
  const alpha = (1 - (i / 84) ** 1.5) ** 2
  const tint = (color, strength) =>
    color +
    R(strength * alpha)
      .toString(16)
      .padStart(2, '0')
  return { edge: tint('#ffda84', 51), core: tint('#fff5c5', 24) }
})

export function beacon(b, f) {
  const { ox, t, W } = f
  shimmer(b, f, 404, 1019, 239)
  const x = 1120 - ox,
    y = f.ground(1120) - 151
  if (!f.restored || x < -340 || x > W + 340) return
  // The keepers' signal repeats twice short, once long.
  const phase = t % 5
  if ((phase > 0.33 && phase < 0.68) || (phase > 1.01 && phase < 1.36) || phase > 3.39) return
  const side = S(t * 0.67 - 1.6)
  const span = R(Math.abs(side) * 335)
  for (let i = 0; i < span; i += 4) {
    const px = x + (side < 0 ? -i - 4 : i)
    if (px + 4 <= 0 || px >= W) continue
    const { edge, core } = ray[R((Math.min(i + 4, span) / span) * (ray.length - 1))]
    const half = 2 + Math.floor(i * 0.078)
    const py = y + Math.floor(i * 0.14)
    b.d(edge, px, py - half, 4, 2 * half)
    b.d(core, px, py - half / 3, 4, half * 0.66)
  }
  spark(b, x, y)
}
