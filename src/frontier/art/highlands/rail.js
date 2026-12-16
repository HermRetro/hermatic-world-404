import { ink, plum, violet, rose, peach, cream } from '../../../brush.js'
import { cable, glow, near, pane, path, pennant, shape, smoke } from './marks.js'

function back(b, { night, H }) {
  const { d, pine, rnd } = b
  const high = [
    [-10, 132],
    [48, 170],
    [120, 133],
    [204, 182],
    [235, 167],
    [318, 194],
    [406, 154],
    [460, 149],
    [537, 191],
    [594, 164],
    [658, 186],
    [772, 124],
    [810, 146],
    [882, 105],
    [970, 173],
    [1060, 138],
    [1170, 190],
    [1240, 145],
    [1310, 164],
    [1380, 119],
    [1450, 160],
  ]
  shape(b, night ? '#39466b' : '#835573', [...high, [1450, H], [-10, H]])
  path(b, night ? '#617392' : '#c47b74', high)
  // A river of light seen through three cuts in the ridge.
  d(night ? '#334466' : '#855b77', 0, 219, 1440, H - 219)
  for (let i = 0; i < 265; i++)
    d(i % 4 ? '#dc96901e' : '#ffd28b42', rnd() * 1440, 218 + rnd() * 75, 4 + rnd() * 36)
  for (const [left, top, right, bottom] of [
    [-10, 141, 329, 224],
    [702, 172, 844, 247],
    [834, 166, 1150, 242],
    [1140, 169, 1450, 216],
  ]) {
    for (let x = left; x < right; x += 4) {
      const y = top + Math.abs(Math.sin(x * 0.012)) * 24 + Math.sin(x * 0.041) * 8
      const edge = bottom + 8 * Math.sin(x * 0.036)
      d(night ? '#283657' : '#4a4064', x, y, 4, edge - y)
      if (rnd() < 0.44) pine(x, y + 12, 13 + rnd() * 31, night ? '#283657' : '#4a4064')
    }
  }
  for (const x of [74, 349, 905, 1203]) viaduct(b, x, H, night)
  for (let x = 0; x < 1440; x += 3) {
    const y = 208 + 20 * Math.sin(x * 0.018) + 29 * Math.sin(x * 0.007)
    if (x >= 314 && x < 670) continue
    d('#242c4e', x, y, 3, H - y)
    if (x % 9 === 0) pine(x, y + 14, 21 + rnd() * 36, '#242c4e')
  }
  for (const [x, y] of [
    [319, 207],
    [627, 214],
    [1215, 214],
  ]) {
    cascade(b, x, y, H, night)
  }
  for (let x = 0; x < 1440; x += 4) {
    const y = 285 + 17 * Math.sin(x * 0.027) + 11 * Math.sin(x * 0.013)
    d('#1b203c', x, y, 4, H - y)
    if (x % 12 === 0) pine(x, y + 4, 15 + rnd() * 26, '#1b203c')
  }
}

function viaduct(b, x, H, night) {
  const { d, line, rnd, pine, disk } = b
  const arch = night ? '#293454' : '#443955'
  const edge = night ? '#617492' : '#ba7371'
  // Each span starts and ends just inside a tunnel mouth.
  for (const side of [-1, 1]) {
    const u = side < 0 ? x + 3 : x + 210
    const ridge = 154 + Math.round(rnd() * 15)
    shape(b, arch, [
      [u - 6 * side, 192],
      [u + 6 * side, 174],
      [u + 27 * side, ridge],
      [u + 53 * side, 178],
      [u + 85 * side, 204],
      [u + 115 * side, H],
      [u - 27 * side, H],
    ])
    for (let i = 0; i < 7; i++)
      pine(u + side * (7 + i * 5), 176 + Math.abs(3 - i) * 3, 22 + rnd() * 17, arch)
    d(arch, u - 11, 185, 23, 12)
    disk(arch, u, 185, 11)
    disk(edge, u, 186, 8)
    disk('#202543', u, 186, 6)
    d('#202543', u - 6, 186, 13, 6)
    d(night ? cream : peach, u - 1, 183, 2)
  }
  for (let i = 0; i < 7; i++) {
    const a = x + 30 * i
    d('#363554', a, 192, 5, H - 192)
    line('#363554', a, 214, a + 15, 193, 3)
    line('#363554', a + 15, 193, a + 30, 214, 3)
  }
  d('#363554', x + 210, 192, 5, H - 192)
  d('#363554', x, 188, 214, 6)
  d(edge, x, 188, 214)
}

function cascade(b, x, y, H, night) {
  const { d, disk, rnd } = b
  // Split the flow around a rock step so the head of each fall is
  // visible above the trestle, even when its foot is behind the trees.
  shape(b, night ? '#293454' : '#443955', [
    [x - 29, H],
    [x - 17, y - 10],
    [x - 4, y - 2],
    [x + 11, y - 2],
    [x + 17, y - 7],
    [x + 24, y + 6],
    [x + 38, H],
  ])
  const water = night ? '#4d6187' : '#68789a'
  const light = night ? '#8298b6' : '#bca8b0'
  d(water, x - 4, y - 3, 16, 4)
  d(light, x - 3, y - 2, 8)
  d(light, x + 7, y, 6)
  b.rock(x - 5, y + 3, 7, 6, ['#242b48', '#323554', '#424762', '#596082'])
  for (let j = 0; j < H - y; j++) {
    const w = Math.min(7, Math.floor(j / 4))
    d(water, x - w, y + j, 11 + w * 2)
    if (j < 12) d('#38486b', x + 5 - w, y + j, 3)
    if (rnd() > 0.24) d(light, x + 1 - w, y + j, 2 + rnd() * 2)
    if (rnd() > 0.56) d(light, x + 9 + w, y + j, 1, 2)
  }
  b.rock(x + 11, y + 13, 6, 6, ['#303152', '#444660', '#555d76', light])
  for (const u of [-7, 2, 13]) {
    disk('#8298b655', x + u, y + 23, 8, 5)
    d(light, x + u - 2, y + 21, 5)
  }
}

function trestle(b) {
  const { d, line } = b
  // Seven riveted spans. The floor painter leaves the gorge open here.
  for (let i = 0; i <= 7; i++) {
    const x = 400 + 90 * i
    d('#14192f', x - 9, 243, 18, 138)
    for (const j of [-9, 3]) {
      d('#60364b', x + j, 246, 6, 138)
      d('#a65c58', x + j, 246, 2, 138)
      for (let y = 260; y < 380; y += 14) d('#ef9869', x + j + 2, y, 1, 2)
    }
    for (let y = 254; y < 380; y += 28) d(ink, x - 11, y, 22, 5)
    if (i === 7) break
    for (const side of [-1, 1]) {
      const start = x + (side === 1 ? 7 : 83)
      line(ink, start, 311, start + side * 42, 250, 5)
      line('#8c4650', start + 1, 311, start + side * 42 + 1, 250, 2)
      line('#3c2941', start, 259, start + side * 38, 296, 3)
    }
    for (let j = 12; j < 90; j += 15) {
      const dy = 36 * (1 - Math.sin((Math.PI * j) / 90))
      d(ink, x + j, 249, 3, dy + 1)
    }
    for (let j = 0; j < 90; j++) {
      const y = 284 - 34 * Math.sin((Math.PI * j) / 90)
      d(ink, x + j, y, 1, 9)
      d('#8d4a54', x + j, y + 1, 1, 2)
      if (j % 6 === 0) d('#e98860', x + j, y + 2)
    }
    d('#823e4e', x + 3, 303, 90, 4)
    d(ink, x, 306, 90, 5)
    d('#c7745a', x, 303, 90)
  }
  d(ink, 390, 239, 652, 13)
  d('#773b4b', 390, 244, 652, 4)
  d(rose, 390, 244, 652)
  for (let x = 390; x <= 1040; x += 9) {
    d('#a8584a', x, 240, 6, 4)
    d(peach, x, 240, 6)
    d('#d78462', x + 3, 246)
  }
  d('#f7bb78', 390, 238, 652, 2)
  d('#533148', 390, 240, 652)
}

function signal(b, x, y, open) {
  const { d, disk, line } = b
  d(ink, x - 3, y - 76, 7, 80)
  d('#91555a', x - 2, y - 76, 2, 76)
  d('#3f354d', x - 7, y - 69, 15, 45)
  for (let i = 0; i < 7; i++) d(ink, x - 6, y - 66 + i * 6, 13, 3)
  d(ink, x - 7, y - 82, 15, 22)
  line(ink, x - 21, y - (open ? 94 : 72), x, y - 72, 6)
  line('#d95c49', x - 21, y - (open ? 94 : 72), x, y - 72, 4)
  d(cream, x - 17, y - (open ? 90 : 72), 3, 4)
  disk(ink, x, y - 71, 7)
  disk(open ? '#78ebc8' : '#f9715b', x, y - 71, 3)
  d(cream, x - 1, y - 73, 2, 2)
  d(ink, x - 9, y - 82, 19, 3)
  d(rose, x - 8, y - 82, 16)
  glow(b, x, y - 71, 14, open ? '#27ffe01c' : '#ff653d20')
}

function waterTower(b, x, y) {
  const { d, line } = b
  for (const k of [-18, 13]) {
    d(ink, x + k, y - 89, 6, 100)
    d(rose, x + k, y - 87, 1, 89)
    line('#55334d', x + k, y - 75, x - k, y - 12, 4)
  }
  d(ink, x - 25, y - 125, 51, 53)
  for (let i = -22; i < 23; i += 4) {
    d(i < 0 ? '#503248' : '#823c43', x + i, y - 123, 3, 47)
    d(i < 0 ? rose : '#c1644d', x + i, y - 123, 1, 47)
  }
  for (let j = 0; j < 3; j++) {
    d(ink, x - 25, y - 120 + j * 18, 51, 4)
    d(violet, x - 24, y - 120 + j * 18, 49)
  }
  shape(b, ink, [
    [x - 31, y - 123],
    [x, y - 141],
    [x + 33, y - 123],
  ])
  line(peach, x - 31, y - 123, x, y - 141)
  line(violet, x, y - 141, x + 33, y - 123)
  d(ink, x - 32, y - 124, 65, 4)
  d('#8f5556', x - 31, y - 124, 61)
  d(ink, x + 21, y - 86, 23, 5)
  d(ink, x + 40, y - 83, 5, 15)
  d(rose, x + 23, y - 86, 19)
  d('#2b243b', x - 31, y - 75, 64, 6)
  d(peach, x - 31, y - 75, 64)
}

function depot(b, x, y, lit) {
  const { d, line, disk } = b
  // Copper slates, iron carriage canopy and a central platform clock.
  d(ink, x - 74, y - 79, 149, 85)
  for (let j = 0; j < 12; j++) {
    d(j % 2 ? '#683849' : '#703e4a', x - 72, y - 75 + j * 7, 145, 6)
    d('#9b5151', x - 72, y - 75 + j * 7, 145)
    for (let k = 0; k < 6; k++) d('#402841', x - 72 + k * 24 + (j % 2) * 12, y - 75 + j * 7, 1, 7)
  }
  for (const u of [-58, -35, 24, 47]) pane(b, x + u, y - 47, 12, 23, lit)
  d(ink, x - 13, y - 50, 26, 58)
  d('#57374b', x - 10, y - 47, 20, 47)
  pane(b, x - 6, y - 43, 12, 12, lit)
  d(peach, x + 5, y - 19, 2, 3)
  d(ink, x + 45, y - 123, 14, 62)
  d(rose, x + 46, y - 123, 3, 53)
  d(ink, x + 42, y - 123, 20, 5)
  d(peach, x + 42, y - 123, 18)
  for (let i = 0; i <= 24; i++) {
    const w = 65 + i
    d(i % 5 === 0 ? '#222338' : '#355064', x - w, y - 102 + i, 2 * w)
    if (i % 5 === 1) d('#5c8383', x - w, y - 102 + i, 2 * w)
  }
  for (const side of [-1, 1]) {
    for (const u of [39, 61]) {
      const window = x + u * side
      shape(b, ink, [
        [window - 12, y - 91],
        [window, y - 106],
        [window + 12, y - 91],
      ])
      path(b, peach, [
        [window - 12, y - 91],
        [window, y - 106],
        [window + 12, y - 91],
      ])
      pane(b, window - 4, y - 94, 8, 8, lit)
    }
  }
  d(ink, x - 90, y - 78, 180, 6)
  d(peach, x - 90, y - 78, 180)
  for (const s of [-1, 1]) {
    const edge = x + s * 81
    d(ink, edge - 3, y - 62, 7, 70)
    d(rose, edge - 2, y - 61, 2, 62)
    line(ink, edge, y - 37, edge - s * 22, y - 59, 3)
    line(ink, edge, y - 42, edge + s * 16, y - 58, 3)
    d(ink, edge - 6, y - 9, 13, 16)
  }
  d(ink, x - 103, y - 68, 206, 10)
  for (let u = -99; u < 99; u += 9) {
    d('#526379', x + u, y - 67, 7, 4)
    d('#aa6754', x + u, y - 62, 7)
  }
  d(peach, x - 103, y - 68, 206)
  d(ink, x - 24, y - 129, 48, 64)
  d('#63384a', x - 20, y - 128, 40, 59)
  shape(b, ink, [
    [x - 33, y - 128],
    [x, y - 152],
    [x + 33, y - 128],
  ])
  path(b, peach, [
    [x - 33, y - 128],
    [x, y - 152],
    [x + 33, y - 128],
  ])
  d(ink, x - 33, y - 128, 66, 5)
  d(ink, x - 1, y - 165, 2, 15)
  disk(ink, x, y - 98, 18)
  disk(rose, x, y - 98, 16)
  disk(lit ? peach : plum, x, y - 98, 14)
  disk(lit ? cream : violet, x, y - 98, 12)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    d(ink, x + Math.sin(a) * 11, y - 98 + Math.cos(a) * 11)
  }
  line(ink, x, y - 98, x - 6, y - 102)
  line(ink, x, y - 98, x + 4, y - 106)
  if (lit) glow(b, x, y - 98, 24)
  for (let u = -92; u <= 92; u += 184) {
    d(ink, x + u, y - 58, 1, 13)
    d(ink, x + u - 4, y - 46, 9, 11)
    d(lit ? peach : violet, x + u - 2, y - 44, 5, 7)
    if (lit) glow(b, x + u, y - 41, 17)
  }
}

function land(b, f) {
  const { ground, restored } = f
  for (const x of [4, 38, 301, 336, 1294, 1377, 1428]) {
    b.pine(x, ground(x) + 9, 87 + ((x * 37) % 67), '#1b1d39', '#58435a')
  }
  waterTower(b, 126, ground(126))
  signal(b, 354, ground(354), restored)
  signal(b, 942, 239, restored)
  const poles = [432, 612, 792, 972]
  for (const [i, x] of poles.entries()) {
    b.d(ink, x - 2, 141, 5, 101)
    b.d('#a46560', x - 1, 142, 1, 97)
    b.d(ink, x - 5, 229, 11, 11)
    b.d(rose, x - 4, 230, 8)
    for (const y of [146, 153]) {
      const pin = y === 146 ? -7 : 7
      const next = poles[i + 1]
      if (next) cable(b, x + pin, y - 2, next + pin, 0, 9, '#282139')
      b.d(ink, x - 10, y, 21, 3)
      b.d(rose, x - 9, y, 17)
      b.d(ink, x + pin - 1, y - 3, 3, 3)
      b.d('#abbaca', x + pin - 1, y - 3, 2)
    }
  }
  trestle(b)
  depot(b, 1120, ground(1120), restored)
  for (const x of [189, 243, 1252, 1334]) {
    b.post(x, ground(x) + 3, 24)
    b.tuft(x + 8, ground(x + 8))
  }
  for (const [a, z] of [
    [191, 244],
    [1253, 1335],
  ]) {
    for (let j = 0; j < 2; j++) {
      const y = ground(a) - 18 + j * 10
      b.line(ink, a, y, z, ground(z) - 18 + j * 10, 3)
      b.line(rose, a, y, z, ground(z) - 18 + j * 10)
    }
  }
  for (const x of [199, 211, 254, 1260, 1268, 1326]) {
    const y = ground(x)
    b.d(ink, x, y - 27, 3, 30)
    b.d(rose, x, y - 27, 1, 25)
    b.d('#473146', x, y - 28, 9, 4)
    b.d(peach, x, y - 28, 8)
  }
}

function live(b, f) {
  if (!f.restored || !near(f, 1120, 135)) return
  const y = f.ground(1120)
  smoke(b, 1172, y - 123, f.t)
  pennant(b, 1121, y - 165, f.t)
  const a = f.t * 0.12
  b.line('#c56045', 1120, y - 98, 1120 + 10 * Math.sin(a), y - 98 - 10 * Math.cos(a))
}

export const rail = { back, land, live }
