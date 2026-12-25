import { ink, peach, cream, rose } from '../../../art/brush.js'
import { forest, glow, near, pane, path, shape } from './marks.js'

const snow = '#dceef4',
  ice = '#82a8ce',
  slate = '#39446b',
  log = '#65384b'

function back(b, { W, H, night }) {
  const { d, rnd } = b
  if (night) {
    for (let x = 0; x < W; x += 2) {
      const y = 65 + Math.sin(x * 0.021) * 16 + Math.sin(x * 0.043) * 8
      const h = 30 + 14 * Math.sin(x * 0.061) + 13 * rnd()
      d('#318bc423', x, y - h, 2, h)
      d('#50e8bc46', x, y - h * 0.5, 2, h * 0.5 + 1)
      d('#91ffd877', x, y, 2, 2)
      d('#a59ef036', x, y + 2, 2, 5)
    }
  }
  const pale = night ? '#526993' : '#959ec3'
  const sun = night ? '#94adcf' : '#ffddc6'
  const blue = night ? '#394975' : '#586695'
  const ridge = [
    [-1, 126],
    [53, 155],
    [119, 112],
    [146, 120],
    [221, 157],
    [266, 143],
    [311, 152],
    [368, 99],
    [387, 93],
    [418, 66],
    [444, 108],
    [473, 116],
    [502, 149],
    [570, 167],
    [621, 139],
    [646, 140],
    [712, 81],
    [755, 134],
    [786, 147],
    [811, 166],
    [845, 160],
    [866, 175],
    [916, 145],
    [932, 146],
    [1007, 100],
    [1079, 137],
    [1141, 146],
    [1224, 79],
    [1260, 114],
    [1302, 119],
    [1354, 164],
    [1415, 125],
    [W, 129],
  ]
  shape(b, blue, [...ridge, [W, H], [0, H]])
  shape(b, pale, [
    [222, 211],
    [368, 99],
    [387, 93],
    [418, 66],
    [395, 119],
    [383, 116],
    [330, 179],
    [350, 141],
  ])
  shape(b, sun, [
    [298, 160],
    [368, 99],
    [387, 93],
    [418, 66],
    [399, 102],
    [406, 84],
    [379, 113],
    [385, 101],
    [358, 112],
    [342, 136],
    [347, 122],
  ])
  shape(b, pale, [
    [418, 66],
    [444, 108],
    [473, 116],
    [502, 149],
    [457, 121],
    [465, 140],
    [439, 115],
    [429, 126],
  ])
  shape(b, '#212e534d', [
    [422, 97],
    [455, 152],
    [453, 140],
    [524, 197],
    [475, 191],
    [429, 144],
    [413, 147],
  ])
  shape(b, pale, [
    [569, 192],
    [621, 139],
    [646, 140],
    [712, 81],
    [690, 125],
    [697, 120],
    [659, 166],
    [665, 148],
    [626, 175],
  ])
  shape(b, sun, [
    [606, 155],
    [621, 139],
    [646, 140],
    [712, 81],
    [681, 119],
    [687, 107],
    [651, 149],
    [633, 145],
  ])
  shape(b, pale, [
    [712, 81],
    [755, 134],
    [786, 147],
    [803, 169],
    [765, 150],
    [748, 152],
    [726, 109],
    [735, 146],
  ])
  shape(b, pale, [
    [837, 209],
    [938, 142],
    [1007, 100],
    [982, 140],
    [963, 147],
    [969, 135],
    [933, 173],
    [936, 160],
  ])
  shape(b, sun, [
    [889, 163],
    [916, 145],
    [932, 146],
    [1007, 100],
    [969, 136],
    [975, 125],
    [932, 153],
    [920, 151],
  ])
  shape(b, pale, [
    [1096, 176],
    [1224, 79],
    [1195, 125],
    [1203, 124],
    [1167, 169],
    [1164, 144],
  ])
  shape(b, sun, [
    [1139, 148],
    [1224, 79],
    [1197, 106],
    [1200, 103],
    [1176, 131],
    [1179, 118],
  ])
  shape(b, pale, [
    [1224, 79],
    [1260, 114],
    [1302, 119],
    [1354, 164],
    [1280, 130],
    [1258, 128],
    [1240, 115],
    [1249, 150],
  ])
  path(b, sun, ridge)
  for (let i = 0; i < 74; i++) {
    const x = rnd() * W,
      y = 151 + 43 * rnd()
    d('#e3e9ff28', x, y, 15 + 72 * rnd())
    d('#edf6ff18', x + 9, y + 2, 24)
  }
  forest(
    b,
    [
      [0, 167],
      [88, 180],
      [258, 164],
      [389, 188],
      [506, 207],
      [563, 198],
      [671, 175],
      [759, 181],
      [880, 217],
      [1004, 186],
      [1208, 157],
      [1395, 189],
      [W, 178],
    ],
    H,
    night ? '#263956' : '#3d5079',
    pale,
    23,
  )
  d(night ? '#35537c' : '#718bb0', 0, 213, W, H - 213)
  for (let i = 0; i < 175; i++) d('#cbe5fc4a', rnd() * W, 213 + rnd() * 41, 3 + rnd() * 22)
  // Thin ice at the edge of the lake reflects the distant snow line.
  for (let i = 0; i < 43; i++) {
    const x = rnd() * W,
      y = 214 + rnd() * 26
    const w = 8 + rnd() * 22
    d(ice, x, y, w, 2)
    d(snow, x + 2, y, w * 0.7)
  }
  forest(
    b,
    [
      [0, 198],
      [129, 201],
      [260, 223],
      [374, 241],
      [488, 254],
      [641, 214],
      [763, 224],
      [915, 245],
      [1000, 235],
      [1260, 180],
      [1380, 215],
      [W, 193],
    ],
    H,
    '#1e2b4a',
    '#526589',
    29,
  )
}

function drift(b, x, y, w) {
  b.disk('#526b98', x, y, w, 6)
  b.disk(ice, x - 1, y - 2, w - 1, 5)
  b.disk(snow, x - 2, y - 4, w - 3, 4)
  b.d('#fff3db', x - w * 0.53, y - 8, w)
}

function fir(b, x, y, h) {
  const { d, rnd } = b
  d(ink, x - 2, y - h, 5, h + 5)
  d('#694353', x - 1, y - h, 1, h + 2)
  for (let i = 5; i >= 0; i--) {
    const top = y - h + Math.round(h * i * 0.125)
    const w = Math.round(h * (0.038 + i * 0.031))
    const len = Math.round(h * (0.15 + i * 0.023))
    for (let j = -w; j <= w; j++) {
      const p = Math.abs(j) / w
      const foot = top + Math.round(len * (0.68 + 0.32 * p) + rnd() * 4)
      const v = Math.min(foot - 1, top + Math.round(len * p ** 0.68 * 0.9 + rnd() * 3))
      d('#16223e', x + j, v, 1, foot - v + 1)
      d('#3b5277', x + j, v, 1, Math.round((foot - v) * 0.55) + 1)
      const cap = Math.min(foot - v, Math.round(2 + rnd() * 3 + (1 - p) * 2))
      d(j > 0 ? ice : snow, x + j, v, 1, cap)
    }
  }
  drift(b, x, y + 3, 19)
}

function beacon(b, y, on) {
  const { d, disk, line } = b
  const x = 1120
  d(ink, x - 26, y - 103, 53, 107)
  d('#453450', x - 22, y - 101, 45, 100)
  for (let u = -21; u <= 21; u += 7) d('#774e63', x + u, y - 96, 3, 91)
  for (const s of [-1, 1]) {
    d(ink, x + s * 22 - 2, y - 97, 5, 103)
    line(ink, x + s * 20, y - 74, x + s * 34, y - 94, 3)
    pane(b, x + s * 11 - 4, y - 76, 8, 18, on)
  }
  disk(ink, x, y - 30, 14)
  d(ink, x - 14, y - 30, 29, 36)
  disk(on ? peach : slate, x, y - 30, 11)
  d(log, x - 11, y - 29, 23, 33)
  for (let u = -9; u < 11; u += 4) d('#3f2943', x + u, y - 29, 2, 30)
  d(rose, x - 11, y - 29, 23, 2)
  d(peach, x + 4, y - 14, 2, 2)
  d(ink, x - 21, y - 140, 43, 47)
  d(on ? '#e35651' : '#3e5279', x - 18, y - 135, 37, 40)
  disk(on ? '#ff9358' : '#657a9c', x, y - 116, 16)
  if (on) {
    glow(b, x, y - 115, 66, '#ff52632c')
    glow(b, x, y - 116, 31, '#ffa4372c')
    disk(peach, x, y - 114, 10, 13)
    disk(cream, x, y - 113, 5, 11)
  }
  for (const u of [-17, -11, 10, 16]) d(ink, x + u, y - 139, 2, 41)
  for (let i = -33; i < 34; i += 6) d(ink, x + i, y - 105, 2, 11)
  for (const h of [52, 95, 106, 137]) {
    const w = h === 52 ? 27 : h === 137 ? 31 : 36
    d(ink, x - w, y - h, 2 * w + 1, h === 106 ? 3 : 6)
    d(ice, x - w, y - h, 2 * w + 1, 2)
    d(snow, x - w + 1, y - h - 1, 2 * w - 1)
  }
  for (let i = 0; i < 36; i++) {
    const w = Math.round(4 + 26 * (i / 35) ** 1.85)
    d(ink, x - w, y - 173 + i, w * 2 + 1)
    d('#34466d', x - w + 1, y - 173 + i, w + 1)
    d(i % 6 === 0 ? ice : '#6583ab', x - w, y - 173 + i, Math.ceil(w * 0.63))
    d(snow, x - w, y - 173 + i, 2)
  }
  d(ink, x - 1, y - 183, 3, 13)
  disk(ink, x, y - 183, 4)
  disk(on ? cream : ice, x, y - 183, 2)
}

function land(b, f) {
  const { d } = b
  const { ground, restored } = f
  for (const [x, h] of [
    [8, 100],
    [52, 160],
    [94, 96],
    [183, 127],
    [224, 86],
    [257, 106],
    [297, 144],
    [371, 100],
    [406, 63],
    [534, 93],
    [628, 123],
    [663, 93],
    [756, 138],
    [786, 97],
    [817, 60],
    [928, 112],
    [961, 148],
    [992, 91],
    [1241, 101],
    [1268, 145],
    [1389, 110],
    [1423, 147],
  ])
    fir(b, x, Math.round(ground(x)), h)
  // Snow collects on the uphill faces of the boulder fields.
  for (const [x, w, h] of [
    [20, 24, 24],
    [126, 28, 21],
    [178, 32, 39],
    [224, 19, 27],
    [285, 28, 26],
    [358, 24, 19],
    [384, 28, 17],
    [521, 24, 20],
    [622, 17, 17],
    [770, 30, 26],
    [808, 17, 19],
    [986, 32, 28],
    [1031, 26, 33],
    [1194, 26, 19],
    [1243, 30, 35],
    [1372, 26, 21],
  ]) {
    const foot = Math.round(ground(x)) + 7
    b.rock(x, foot, w, h, [ink, '#24355a', slate, '#6584ab'])
    drift(b, x - 1, foot - h + 2, Math.round(w * 0.65))
  }
  beacon(b, ground(1120), restored)
  for (const x of [22, 62, 167, 288, 397, 535, 671, 892, 950, 989, 1096, 1141, 1229, 1264, 1393]) {
    drift(b, x, ground(x) + 1, 12 + (x % 8))
  }
  if (restored) {
    for (const x of [1070, 1094, 1146, 1165]) {
      const y = ground(x)
      b.disk('#d86671', x, y, 15, 5)
      b.disk('#ffab98', x - 1, y - 2, 13, 5)
      d('#ffe1bf', x - 8, y - 7, 14)
    }
    for (let x = 1035; x < 1200; x += 2) {
      const distance = Math.abs(x - 1120)
      const h = Math.round(3 + (82 - distance) * 0.22)
      d(distance < 41 ? '#ff687355' : '#ff637c2b', x, ground(x) - h, 2, h + 1)
    }
  }
}

function live(b, f) {
  if (!f.restored || !near(f, 1120)) return
  for (let i = -3; i <= 3; i++) {
    const h = 13 + Math.sin(f.t * 5 + i * 2) * 4 - Math.abs(i) * 2
    b.d(i % 2 ? cream : '#fff7d5', 1119 + i * 2, f.ground(1120) - 111 - h, 2, h)
  }
}

export const frost = { back, land, live }
