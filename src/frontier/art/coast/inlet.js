import { cream, ink, peach, red, rose } from '../../../brush.js'
import { brass, cable, dark, flue, foundation, glow, panes, rim, spark, timber } from './details.js'

const S = Math.sin
const R = Math.round

export function sea({ d, rnd }, f, level) {
  const colors = f.night
    ? ['#464e75', '#353f61', '#2b3453', '#212a47', '#1b2340']
    : ['#b86e72', '#7e566c', '#595072', '#3b4163', '#2b3453']
  for (const [i, c] of colors.entries()) {
    const y = level + [0, 4, 11, 21, 37][i]
    d(c, 0, y, f.W, f.H - y)
    for (let j = 0; j < f.W / 5; j++)
      d(colors[Math.max(0, i - 1)], rnd() * f.W, y + rnd() * (3 + i * 3), 2 + rnd() * 11)
  }
  for (let j = 0; j < f.W * 0.6; j++) {
    const depth = rnd() ** 2
    d(
      j % 4 ? '#18274545' : '#e79fa63d',
      rnd() * f.W,
      level + depth * (f.H - level),
      2 + depth * 17 + rnd() * 9,
    )
  }
  // Broken metallic reflections recede into a fine line at the horizon.
  for (const axis of [242, 705, 1138]) {
    for (let i = 0; i < 125; i++) {
      const z = rnd()
      const x = axis + (rnd() - 0.5) * (30 + z * 107) + S(z * 16) * 5
      d(f.night ? '#b3cdea63' : '#ffd39374', x, level + z * (60 + (axis % 32)), 2 + z * 10)
    }
  }
}

function headland({ d, rnd, pine }, x, y, span, rise, shade, edge) {
  for (let i = -span; i <= span; i++) {
    const h = R(rise * (1 - Math.abs(i / span) ** 1.7) * (0.76 + 0.16 * S(i * 0.072) + rnd() * 0.08))
    d(shade, x + i, y - h, 1, h + 1)
    if (i % 4 === 0 && h > 7) pine(x + i, y - h + 2, 4 + rnd() * 20, shade)
    if (rnd() < 0.3) d(edge, x + i, y - h, 1, 1 + rnd() * 4)
  }
}

export function inlet(b, f) {
  const { d } = b
  const far = f.night ? '#3a4165' : '#985d71'
  for (const [x, w, h] of [
    [28, 168, 62],
    [316, 131, 28],
    [494, 58, 17],
    [787, 156, 47],
    [920, 88, 24],
    [1262, 224, 53],
  ])
    headland(b, x, 177, w, h, far, f.night ? '#555781' : '#bf7479')
  sea(b, f, 177)
  for (const [x, w, h] of [
    [24, 119, 38],
    [175, 94, 28],
    [599, 69, 11],
    [714, 104, 23],
    [1004, 83, 25],
    [1240, 123, 31],
    [1431, 199, 61],
  ]) {
    const rock = f.night ? '#222c51' : '#484364'
    headland(b, x, 187, w, h, rock, f.night ? '#424a71' : '#675373')
    for (let i = 0; i < 33; i++)
      d(rock + '82', x + (b.rnd() * 2 - 1) * w, 188 + b.rnd() * 6, b.rnd() * 16)
  }
  // A tiny ruined fort occupies the largest island.
  for (const [x, h] of [
    [678, 23],
    [690, 15],
    [702, 30],
    [716, 18],
    [725, 23],
  ]) {
    const top = 169 - h
    d('#373755', x, top, 11, h + 15)
    for (let j = 0; j < 3; j++) d('#373755', x + j * 4, top - 3, 3, 4)
    d(f.night ? '#ffc076' : '#ab7481', x + 4, top + 3, 2, 4)
  }
}

function derrick(b, x, y) {
  const { d, line, post, disk } = b
  for (const side of [-1, 1]) {
    line(ink, x + side * 19, y, x, y - 82, 6)
    line(timber, x + side * 19 + 1, y, x + 1, y - 81, 3)
    line(rose, x + side * 19 + 2, y, x + 2, y - 81)
  }
  post(x, y, 102)
  line(ink, x - 49, y - 62, x + 72, y - 83, 6)
  line(red, x - 48, y - 61, x + 73, y - 82, 3)
  line(peach, x - 48, y - 61, x + 73, y - 82)
  for (const j of [-46, 67]) line(dark, x, y - 100, x + j, y - 70 - j * 0.18)
  disk(ink, x + 68, y - 80, 5)
  disk(brass, x + 68, y - 80, 3)
  d(ink, x + 68, y - 80, 1, 38)
  d(ink, x + 71, y - 80, 1, 38)
  d(ink, x + 66, y - 44, 8, 6)
  d(rose, x + 67, y - 43, 6)
  d(dark, x + 69, y - 39, 2, 6)
  d(dark, x + 69, y - 34, 6, 2)
  d(dark, x + 74, y - 36, 1, 3)
  for (let i = 0; i < 5; i++) d(i % 2 ? red : timber, x - 49, y - 56 + i * 3, 16, 3)
}

function dryDock(b, x, y, night) {
  const { d, line, post } = b
  for (const i of [-62, -26, 19, 62]) post(x + i, y + 18, 72)
  for (let i = 0; i < 11; i++) {
    const top = y - 49 + i * 4
    const half = 67 - R(i * 1.6)
    d(ink, x - half, top, 2 * half + 1, 5)
    d(i % 3 ? '#644056' : '#724258', x - half + 1, top, 2 * half - 1, 3)
    d(red, x - half + 2, top, half + 19)
  }
  for (const i of [-56, 52]) line(timber, x + i, y - 2, x + i + (i < 0 ? 19 : -19), y - 47, 3)
  panes(b, x - 41, y - 38, 13, 16, night)
  panes(b, x - 16, y - 38, 13, 16, night)
  d(ink, x + 12, y - 36, 30, 39)
  for (let j = 0; j < 5; j++) d('#674054', x + 15 + j * 5, y - 33, 4, 33)
  line(red, x + 14, y - 5, x + 38, y - 31, 2)
  for (let j = 0; j < 23; j++) {
    const half = 32 + 2 * j
    d(ink, x - half - 1, y - 74 + j, 2 * half + 3, 4)
    d(j % 4 ? '#3d3b58' : '#252842', x - half, y - 74 + j, 2 * half + 1)
    d(rose, x - half, y - 74 + j, 3)
    d(peach, x + half - 2, y - 74 + j, 3)
  }
  d(ink, x - 77, y - 50, 155, 4)
  d(brass, x - 77, y - 50, 155)
  for (let j = 0; j < 4; j++) d('#5b324a', x + 5, y - 60 + j * 3, 47, 2)
  // Hand-painted anchor crest on the boathouse.
  d(ink, x - 13, y - 65, 27, 25)
  d('#344e65', x - 12, y - 64, 25, 23)
  b.disk(peach, x, y - 60, 3)
  b.disk(timber, x, y - 60, 1)
  d(peach, x - 1, y - 57, 3, 13)
  d(peach, x - 5, y - 55, 11)
  for (const s of [-1, 1]) {
    line(peach, x, y - 44, x + s * 8, y - 49, 2)
    d(peach, x + s * 8, y - 51, 2, 4)
  }
}

function keeperHouse(b, x, y, lit) {
  const { d, line, disk } = b
  d(ink, x - 53, y - 46, 106, 60)
  for (let j = 0; j < 10; j++) {
    d('#4c475c', x - 51, y - 44 + j * 5, 102, 4)
    d('#887079', x - 51, y - 44 + j * 5, 102)
  }
  d(ink, x + 16, y - 96, 12, 51)
  d(timber, x + 18, y - 95, 8, 50)
  d(rose, x + 18, y - 95, 2, 50)
  d(ink, x + 14, y - 97, 16, 5)
  d(peach, x + 15, y - 96, 14)
  for (let j = 0; j <= 36; j++) {
    const half = R(4 + 1.52 * j)
    d(ink, x - half - 1, y - 83 + j, half * 2 + 3, 5)
    d(j % 6 ? '#315669' : '#263950', x - half, y - 83 + j, 2 * half)
    d('#508a88', x - half, y - 83 + j, half)
    d(peach, x - half - 1, y - 83 + j, 2)
  }
  d(ink, x - 62, y - 46, 124, 4)
  d('#b58373', x - 62, y - 46, 124)
  disk(ink, x, y - 61, 11)
  disk(brass, x, y - 61, 9)
  disk(lit ? peach : '#526781', x, y - 61, 7)
  d(timber, x - 7, y - 61, 15)
  d(timber, x, y - 68, 1, 15)
  if (lit) glow(b, x, y - 61, 24)
  for (const sign of [-1, 1]) {
    panes(b, x + 32 * sign - 7, y - 33, 14, 17, lit)
    line(timber, x + 51 * sign, y - 29, x + 58 * sign, y - 43, 3)
  }
  d(ink, x - 12, y - 32, 25, 36)
  for (let j = 0; j < 5; j++) d(timber, x - 9 + j * 4, y - 30, 3, 30)
  d(brass, x - 9, y - 27, 19)
  d(peach, x + 5, y - 14, 2)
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
  foundation(b, g, 133, 53, g(133) - 8)
  dryDock(b, 133, g(133), f.night)
  derrick(b, 295, g(295))
  cable(b, 198, g(133) - 51, 295, g(295) - 79, 27, true)
  for (const x of [360, 380, 1040, 1059]) {
    b.post(x, g(x) + 29, 55)
    for (let j = 0; j < 4; j++) d(j % 2 ? brass : timber, x - 4, g(x) - 20 + j * 2, 9, 2)
  }
  for (const x of [402, 414, 1009, 1026]) {
    d(ink, x - 3, 236, 7, f.H - 236)
    d(timber, x - 2, 237, 4, 37)
    d(brass, x - 2, 237, 1, 12)
    for (let j = 0; j < 14; j++) d('#3c4365', x - 6 + rnd() * 4, 248 + j * 4, 7 + rnd() * 6)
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
  foundation(b, g, 1297, 53, g(1297) - 2)
  keeperHouse(b, 1297, g(1297), f.restored)
  // Slanted ribs and the last bit of rigging of a submerged wreck.
  for (let i = 0; i < 9; i++) {
    const x = 645 + i * 11
    b.line(dark, x, 215, x - 6, 211 - i * 0.75 + S(i) * 4, 3)
    d(rose, x - 6, 211 - i * 0.75 + S(i) * 4, 2)
    d('#ba8c904d', x - 4, 219 + rnd() * 4, 8)
  }
  d(dark, 642, 214, 95, 3)
  b.line(dark, 691, 215, 670, 158, 3)
  b.line(rose, 691, 215, 670, 158)
  b.line(dark, 652, 188, 704, 170, 2)
  cable(b, 671, 161, 728, 209, 19)
  for (let j = 0; j < 17; j++) d('#7e708d', 637 + rnd() * 108, 216 + rnd() * 2, 9 + rnd() * 8)
  cable(b, 1120, g(1120) - 129, 1247, g(1297) - 44, 35, true)
  foundation(b, g, 1120, 35, g(1120) - 2)
  lighthouse(b, 1120, g(1120), f.restored, f.season)
}

export function shimmer(b, f, first, last, level) {
  const { t, ox, W, night } = f
  const color = night ? '#dce4ff91' : '#ffd799a3'
  for (let i = 0; i < Math.min(92, (last - first) / 4); i++) {
    const x = first + ((i * 179) % (last - first)) - ox + S(i * 16 + t) * 3
    if (x < 0 || x > W || S(i * 37 + t * 1.7) < 0.1) continue
    const y = level + ((i * 29) % 47) + S(t * 2 + i)
    if (f.id === 'shore' && y > f.ground(x + ox) - 6) continue
    b.d(color, x, y, 2 + R(S(t * 1.8 + i) * 2) + (i % 6))
    if (i % 11 === 0) spark(b, x, y, cream)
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
  if (f.restored && 1297 - ox > -70 && 1297 - ox < W + 10)
    flue(b, 1319 - ox, f.ground(1297) - 98, t, f.night)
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
