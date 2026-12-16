import { ink, peach, cream } from '../../../brush.js'
import { cable, glint, glow, near, pane, path, shape, smoke } from './marks.js'

const inn = 791
const snow = '#d9edf4',
  ice = '#83b1d5',
  slate = '#394473'

function glacier(b, x, y, w, h, night) {
  const color = night ? '#35446c' : '#536298'
  const bright = night ? '#9bbad3' : '#ffdfc4'
  const pale = night ? '#576a97' : '#a0afcc'
  const p = (u, v) => [x + u * w, y + v * h]
  shape(b, color, [
    p(-1, 1),
    p(-0.5, 0.56),
    p(-0.39, 0.54),
    p(-0.25, 0.27),
    p(-0.18, 0.25),
    p(0, 0),
    p(0.27, 0.39),
    p(0.4, 0.43),
    p(0.56, 0.62),
    p(1, 1),
  ])
  shape(b, pale, [
    p(-1, 1),
    p(-0.5, 0.56),
    p(-0.39, 0.54),
    p(-0.25, 0.27),
    p(-0.18, 0.25),
    p(0, 0),
    p(-0.07, 0.34),
    p(-0.29, 0.62),
    p(-0.16, 0.57),
    p(-0.39, 0.8),
  ])
  shape(b, bright, [
    p(-0.5, 0.56),
    p(-0.25, 0.27),
    p(-0.18, 0.25),
    p(0, 0),
    p(-0.1, 0.27),
    p(-0.02, 0.2),
    p(-0.31, 0.51),
    p(-0.25, 0.39),
  ])
  shape(b, pale, [
    p(0, 0),
    p(0.09, 0.28),
    p(0.06, 0.23),
    p(0.15, 0.49),
    p(0.28, 0.62),
    p(0.2, 0.4),
    p(0.41, 0.63),
    p(0.26, 0.37),
  ])
  shape(b, night ? '#283957' : '#424f7d', [
    p(0.08, 0.28),
    p(0.23, 0.66),
    p(0.18, 0.58),
    p(0.31, 0.97),
    p(0.72, 1),
    p(0.36, 0.73),
  ])
  path(b, bright, [p(0, 0), p(0.27, 0.39), p(0.4, 0.43)])
  path(b, pale, [p(-0.5, 0.81), p(-0.27, 0.67), p(-0.48, 0.91)])
}

function back(b, { night, W, H }) {
  const { d, pine, rnd } = b
  if (night) {
    for (let x = 0; x < W; x += 2) {
      const y = 63 + Math.sin(x * 0.025) * 16 + Math.sin(x * 0.043) * 8
      const h = 31 + 12 * Math.sin(x * 0.061) + 14 * rnd()
      d('#318bc423', x, y - h, 2, h)
      d('#51e8bd49', x, y - h * 0.5, 2, h * 0.5 + 1)
      d('#91ffd877', x, y, 2, 2)
      d('#a59ef036', x, y + 2, 2, 5)
    }
  }
  for (const [x, y, w] of [
    [-11, 129, 160],
    [125, 104, 157],
    [263, 163, 122],
    [437, 99, 152],
    [510, 117, 96],
    [637, 131, 119],
    [727, 89, 142],
    [896, 140, 140],
    [978, 119, 186],
    [1200, 74, 204],
    [1330, 151, 158],
    [1495, 102, 192],
  ])
    glacier(b, x, y, w, 262 - y, night)
  d(night ? '#455881' : '#777da7', 0, 210, W, H - 210)
  for (let i = 0; i < 58; i++) {
    const x = rnd() * W,
      y = 159 + 48 * rnd()
    d('#e3e9ff28', x, y, 10 + 70 * rnd())
    d('#edf6ff14', x + 5, y + 2, 27)
  }
  for (let x = 0; x < W; x += 5) {
    const y = 213 + 12 * Math.cos(x * 0.021) + 9 * Math.sin(x * 0.034)
    d('#28375b', x, y, 5, H - y)
    if (rnd() > 0.26) pine(x, y + 4, 9 + 21 * rnd(), '#28375b', '#586789')
  }
  // Brash ice along the moraine, each slab leaning toward the valley.
  for (let x = 0; x < W; x += 15) {
    const y = 216 + 17 * Math.sin(x * 0.016) + 8 * rnd()
    shape(b, '#3f5984', [
      [x - 7, y],
      [x + 8, y - 5],
      [x + 24, 294],
      [x, 294],
    ])
    shape(b, '#5486ae', [
      [x - 7, y],
      [x + 2, y - 3],
      [x + 16, 282],
    ])
    b.line(ice, x - 7, y, x + 8, y - 5)
  }
}

function drift(b, x, y, w) {
  b.disk(ice, x, y, w, 5)
  b.disk(snow, x - 2, y - 2, w - 2, 4)
  b.d('#fef3dc', x - w * 0.6, y - 6, w * 1.2)
}

function cottage(b, x, y, w, h, lit) {
  const { d, line } = b
  const top = y - h,
    peak = top - w * 0.73
  d(ink, x - w - 2, top, 2 * w + 4, h + 18)
  for (let i = 0; i < h + 9; i += 5) {
    d('#54364b', x - w, top + i, w * 2, 4)
    d('#774556', x - w, top + i, w * 2)
  }
  for (const u of [-w + 2, w - 4]) d('#302637', x + u, top, 3, h + 8)
  d(ink, x - 6, y - 29, 13, 32)
  d('#995753', x - 4, y - 26, 9, 26)
  d('#573149', x - 3, y - 15, 7)
  d(peach, x + 2, y - 12, 2, 2)
  for (const u of [-w * 0.62, w * 0.62]) pane(b, x + u - 5, y - 29, 10, 15, lit)
  if (h > 51) {
    for (const u of [-w * 0.63, w * 0.63]) pane(b, x + u - 6, y - 53, 12, 11, true)
    d(ink, x - w - 4, y - 38, w * 2 + 8, 3)
    d(ice, x - w - 5, y - 40, w * 2 + 10, 2)
  }
  d(ink, x + w * 0.55, peak - 7, 8, 41)
  d('#8a5856', x + w * 0.55, peak - 6, 3, 34)
  d(snow, x + w * 0.55 - 1, peak - 9, 11, 3)
  shape(b, ink, [
    [x - w - 10, top + 4],
    [x, peak - 7],
    [x + w + 10, top + 4],
  ])
  shape(b, slate, [
    [x - w, top + 1],
    [x, peak],
    [x + w, top + 1],
  ])
  for (let j = 0; j < 2; j++) {
    const side = j === 0 ? -1 : 1
    line('#415477', x, peak - 3, x + (w + 8) * side, top - 1, 6)
    line(ice, x, peak - 5, x + (w + 8) * side, top - 3, 5)
    line(snow, x, peak - 6, x + (w + 8) * side, top - 4, 3)
    for (let i = 5; i < w + 6; i += 5) {
      const edge = peak - 3 + (i * (top - peak + 2)) / (w + 8)
      d(ice, x + side * i, edge, 1, 3 + ((i * 7) % 6))
    }
  }
  if (x === 235 || x === inn) {
    // A timber gallery wraps the two inns. Small braces silhouette against the lit windows.
    d(ink, x - w - 5, y - 36, w * 2 + 10, 5)
    for (let i = 1 - w; i < w; i += 7) d(ink, x + i, y - 45, 2, 9)
    d(ice, x - w - 5, y - 46, w * 2 + 10, 2)
    for (const side of [-1, 1]) {
      d(ink, x + side * (w - 2), y - 35, 4, 47)
      line(ink, x + side * (w - 2), y - 20, x + side * (w - 14), y - 35, 3)
      line(ink, x, peak + 4, x + side * (w - 13), top, 2)
    }
    d(ink, x - 1, peak + 3, 3, top - peak)
    if (x === 235) {
      d(ink, x - 62, y - 45, 24, 3)
      d(ink, x - 60, y - 41, 9, 12)
      d(peach, x - 58, y - 39, 5, 8)
      glow(b, x - 56, y - 34, 15)
    }
  }
  if (x === 1044 || x === 1338) {
    for (let i = -1; i <= 1; i++) pane(b, x - 4 + i * 14, top - 13, 8, 9, lit)
    for (let u = -16; u < 18; u += 8) {
      d('#3a3257', x + u, y - 31, 8, 4)
      d(u % 16 ? '#be4d4f' : '#d78163', x + u, y - 33, 8, 5)
      d(snow, x + u, y - 34, 8, 2)
    }
  } else pane(b, x - 4, top - 13, 8, 9, lit)
  drift(b, x - w, y, 15)
  drift(b, x + w, y + 1, 10)
}

function stoneSkirt(b, x, w, ground) {
  const y = Math.round(ground(x))
  const foot = Math.ceil(Math.max(ground(x - w), ground(x + w)))
  b.d(ink, x - w, y - 3, w * 2, foot - y + 6)
  for (let row = 0; row <= foot - y + 3; row += 4) {
    for (let u = -w; u < w; u += 9) {
      const a = x + u + (row % 8)
      b.d(slate, a, y + row - 2, 8, 3)
      b.d('#64779b', a, y + row - 2, 6)
    }
  }
  b.d(ice, x - w, y - 5, w * 2, 2)
  b.d(snow, x - w + 1, y - 5, w * 2 - 3)
  for (const u of [-w - 1, w - 2, w + 4]) {
    const v = ground(x + u)
    b.rock(x + u, v + 2, 6, 8, [ink, slate, '#6484a8', ice])
    b.d(snow, x + u - 4, v - 7, 7, 2)
  }
}

function spire(b, x, y, lit) {
  const { d, line, disk } = b
  d(ink, x - 21, y - 117, 42, 122)
  d('#443654', x - 17, y - 117, 34, 119)
  for (let i = -13; i < 17; i += 6) d('#735065', x + i, y - 99, 2, 92)
  for (const h of [54, 67, 105]) {
    d('#232440', x - 23, y - h, 46, 6)
    d(ice, x - 22, y - h, 44)
  }
  for (const u of [-9, 0, 9]) pane(b, x + u - 3, y - 96, 6, 24, lit)
  disk(ink, x, y - 36, 12)
  d(ink, x - 12, y - 36, 25, 39)
  disk(lit ? peach : slate, x, y - 36, 9)
  d(lit ? '#b76650' : slate, x - 9, y - 36, 19, 39)
  for (let i = -6; i <= 6; i += 3) d('#4c384e', x + i, y - 36, 1, 42)
  for (let i = 0; i < 45; i++) {
    const w = 4 + Math.round(28 * (i / 44) ** 1.65)
    d(ink, x - w, y - 159 + i, w * 2 + 1)
    d('#375176', x - w + 1, y - 159 + i, w - 1)
    d(i % 5 ? '#6378a2' : ice, x - w, y - 159 + i, w * 0.58)
    d(snow, x - w, y - 159 + i, 2)
  }
  d(ink, x - 33, y - 114, 68, 6)
  d(snow, x - 32, y - 115, 64, 2)
  d(ice, x - 33, y - 113, 66)
  d(ink, x - 1, y - 175, 3, 17)
  line(ice, x - 5, y - 167, x + 5, y - 167)
  disk(ink, x, y - 175, 6)
  disk(lit ? cream : ice, x, y - 175, 3)
  if (lit) glow(b, x, y - 175, 24)
}

/** @type {[number,number,number,boolean][]} */
const homes = [
  [142, 29, 39, true],
  [235, 49, 64, false],
  [471, 38, 46, true],
  [inn, 41, 57, false],
  [1044, 54, 48, false],
  [1182, 37, 38, false],
  [1338, 39, 62, true],
]

function land(b, { ground, restored }) {
  for (const x of [18, 60, 99, 306, 353, 372, 546, 600, 654, 735, 912, 946, 1234, 1270, 1406, 1430]) {
    const y = ground(x)
    const h = 52 + ((x * 33) % 96)
    b.pine(x, y + 6, h, '#15213c', '#53618a')
    for (let j = 1; j < 6; j++) {
      const w = j * h * 0.021
      const top = y - h * (0.93 - j * 0.144)
      b.line('#6484a8', x, top, x + w, top + w * 0.72, 2)
      b.line(ice, x, top, x - w, top + w * 0.8, 2)
      b.d(snow, x - w, top + w * 0.8, w * 0.7, 2)
    }
    drift(b, x, y, 21)
  }
  for (const [x, w, h, lit] of homes) cottage(b, x, ground(x), w, h, lit || restored)
  stoneSkirt(b, inn, 44, ground)
  stoneSkirt(b, 860, 26, ground)
  spire(b, 1120, ground(1120), restored)
  for (const x of [397, 535, 698, 877, 993, 1243]) {
    b.post(x, ground(x), 21)
    drift(b, x, ground(x) - 19, 7)
  }
  const anchor = inn + 42
  const drop = ground(1044) - ground(inn)
  cable(b, anchor, ground(inn) - 46, 1011, drop, 22)
  for (let i = 1; i < 9; i++) {
    const u = i / 9
    const x = anchor + (1011 - anchor) * u,
      y = ground(inn) - 46 + drop * u + 88 * u * (1 - u)
    b.d(ink, x - 1, y, 4, 7)
    b.d(restored ? peach : slate, x, y + 2, 2, 4)
    if (restored) glow(b, x, y + 4, 7)
  }
}

function live(b, f) {
  for (const [x, w, h, lit] of homes) {
    if ((lit || f.restored) && near(f, x, 82))
      smoke(b, x + w * 0.55 + 4, f.ground(x) - h - w * 0.73 - 10, f.t + x)
  }
  if (f.restored && near(f, 1120))
    glint(b, 1120, f.ground(1120) - 175, 4 + Math.round(2 * Math.sin(f.t * 2)))
}

export const frost = { back, land, live }
