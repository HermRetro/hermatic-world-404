import { cream, ink, peach, red, rose } from '../../../brush.js'
import {
  brass,
  cable,
  dark,
  flue,
  foundation,
  glow,
  panes,
  rim,
  spark,
  timber,
  shape,
} from './details.js'
import { cask, lifering, sea, shimmer } from './quay.js'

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
  const { d, rnd } = b
  const far = f.night ? '#343b62' : '#8c566f'
  const mid = f.night ? '#242d50' : '#53415f'
  for (const [x, h, w, near] of [
    [15, 56, 214, 0],
    [312, 22, 99, 0],
    [526, 29, 131, 0],
    [714, 15, 95, 0],
    [1210, 60, 288, 0],
    [78, 31, 118, 1],
    [1228, 30, 207, 1],
  ]) {
    const c = near ? mid : far,
      y = 177
    for (let j = -w; j <= w; j += 3) {
      const height = R(h * Math.sqrt(1 - (j / w) ** 2) * (0.67 + 0.12 * S(j / 23) + 0.08 * S(j / 9)))
      d(c, x + j, y - height, 3, height)
      if (height > 6) {
        const h = R(4 + rnd() * 13)
        d(c, x + j, y - height - h, 1, h)
        d(c, x + j - 1, y - height - h * 0.68, 3, h)
        d(c, x + j - 2, y - height - h * 0.38, 5, h)
      }
    }
  }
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
  // Roofless watch keep. The last occupied room looks out over the channel.
  const stone = f.night ? '#212541' : '#403550'
  d(stone, 494, 129, 46, 30)
  for (const [x, y, w] of [
    [493, 119, 12],
    [505, 123, 17],
    [521, 102, 15],
    [534, 126, 7],
  ]) {
    d(stone, x, y, w, 152 - y)
    d('#cc82904d', x, y, 3, 147 - y)
    for (let j = 0; j < w - 1; j += 4) d(stone, x + j, y - 3, 2, 4)
    d(f.night ? peach : '#b57983', x + 4, y + 6, 2, 4)
  }
  d(stone, 523, 89, 1, 14)
  shape(b, red, 523, 89, [0, 0, 17, 3, 0, 5])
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

function loft(b, f) {
  const { d, line, post } = b
  // Open lower bay with a hull on stocks, sail cloth curing in the loft.
  foundation(b, f.ground, 134, 77, 227)
  d(ink, 51, 128, 166, 104)
  d('#482b44', 53, 130, 162, 49)
  for (let i = 54; i < 214; i += 5) {
    d(i < 147 ? '#914555' : '#68364b', i, 130, 4, 46)
    d(i < 147 ? rose : '#974854', i, 130, 1, 46)
  }
  d(dark, 53, 179, 161, 50)
  for (let i = 58; i < 216; i += 13) d('#372639', i, 178, 5, 50)
  for (const x of [55, 145, 213]) {
    post(x, 231, 102)
    for (const sign of [-1, 1])
      if (x + sign * 16 > 50 && x + sign * 16 < 216) line(timber, x, 198, x + sign * 16, 179, 4)
  }
  for (const x of [68, 91, 163, 188]) panes(b, x, 145, 13, 20, f.night || x === 163)
  for (let i = 0; i < 36; i++) {
    const left = 73 - R(i * 0.84),
      top = 95 + i
    d(ink, left - 2, top, 152 + R(i * 0.77), 4)
    d(i % 5 ? '#3e3b58' : dark, left, top, 149 + R(i * 0.77))
    d(i % 5 ? '#655068' : dark, left, top, 53)
    d(rose, left, top, 3)
    for (let j = 0; j < 4; j++) d('#937080', left + 13 + j * 32, top, 2)
  }
  shape(b, ink, 121, 130, [-39, 3, 0, -41, 39, 3])
  shape(b, '#854153', 121, 130, [-32, 3, 0, -36, 32, 3])
  for (const sign of [-1, 1]) {
    line(peach, 121, 89, 121 + sign * 39, 132)
    line(timber, 121, 103, 121 + sign * 25, 131, 2)
  }
  rim(b, 133, 132, 89)
  rim(b, 133, 174, 87, '#a56058')
  d(ink, 109, 106, 25, 66)
  for (let j = 0; j < 4; j++) {
    d(j % 2 ? '#bf805f' : '#d79466', 111 + j * 5, 115, 5, 54 - j * 3)
    d('#784454', 111 + j * 5, 124, 5)
  }
  d(ink, 103, 111, 37, 4)
  d(brass, 104, 111, 36)
  // An anchor sewn into the long canvas advertises the sail loft.
  b.disk(timber, 121, 123, 4)
  b.disk(peach, 121, 123, 2)
  d(timber, 120, 126, 3, 20)
  d(timber, 115, 131, 13, 2)
  for (const side of [-1, 1]) {
    line(timber, 121, 147, 121 + side * 7, 142, 2)
    d(timber, 121 + side * 7, 139, 2, 5)
  }
  // Rail, two brace feet, clinker planking and exposed ribs.
  for (const x of [67, 126]) {
    d(timber, x - 5, 221, 12, 10)
    line(rose, x, 227, x + (x < 100 ? 9 : -9), 218, 3)
  }
  for (let i = 0; i < 10; i++) {
    const x = 62 + i * 8
    line(red, x, 206, x - 3, 193 + R(S(i / 3) * 4), 3)
    d(peach, x - 3, 193 + R(S(i / 3) * 4), 2)
  }
  shape(b, '#8e4652', 97, 206, [-43, -8, 45, -5, 34, 9, 19, 15, -24, 14, -35, 6])
  for (let i = 0; i < 4; i++) {
    const y = 199 + i * 5
    line(i ? timber : peach, 55 + i * 5, y, 85, y + 4, 2)
    line(i ? timber : peach, 85, y + 4, 141 - i * 5, y + 2, 2)
  }
  for (let i = 0; i < 5; i++) d(i % 2 ? '#904759' : '#713a4e', 153, 188 + i * 8, 48, 7)
  line(rose, 153, 225, 198, 188, 3)
  lifering(b, 181, 200)
  cask(b, 48, 231)
  cask(b, 223, 235)
}

function wreck(b) {
  const { line, d, rnd } = b
  const ribs = '#272740'
  // The broken masts and ragged sail lean together. The forward rail
  // disappears below the waterline, leaving the net buoys in clear water.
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

  loft(b, f)
  foundation(b, g, 281, 22, g(281) - 8)
  derrick(b, 281, g(281))
  cable(b, 219, 134, 281, 154, 17, true)
  // Rope sling wrapped around new spars on the crane hook.
  for (const side of [-1, 1]) b.line(timber, 352, 204, 352 + side * 14, 213)
  for (let i = 0; i < 3; i++) {
    d(ink, 328, 212 + i * 3, 50, 4)
    d(i % 2 ? red : brass, 329, 212 + i * 3, 48, 2)
  }
  for (const x of [338, 366]) d(timber, x, 212, 2, 9)
  cask(b, 248, 238)
  for (const x of [323, 382, 1040, 1059]) {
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

  wreck(b)
  // A projecting gallery brings the keeper down the slope to the cottage.
  for (let i = 0; i < 10; i++) {
    const x = 1152 + i * 10,
      y = 210 + i * 2
    d(ink, x, y, 11, 35)
    d('#494058', x, y, 9, 15)
    d(rose, x, y, 10, 2)
    if (i % 2 === 0) b.post(x, y, 17)
  }
  b.line(ink, 1150, 194, 1247, 213, 3)
  b.line(brass, 1150, 194, 1247, 213)
  cable(b, 1120, g(1120) - 129, 1247, g(1297) - 44, 35, true)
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
  lifering(b, 1159, 209)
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
