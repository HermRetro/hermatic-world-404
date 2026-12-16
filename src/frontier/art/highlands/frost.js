import { ink, peach, cream, rose } from '../../../brush.js'
import { cable, forest, glow, near, pane, path, shape, smoke, wheel } from './marks.js'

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
  // Warm windows of the hamlet on the opposite shore.
  for (const [x, w, h] of [
    [289, 15, 10],
    [312, 11, 13],
    [338, 17, 8],
    [363, 12, 14],
    [382, 9, 29],
    [404, 13, 11],
    [429, 15, 12],
    [635, 16, 9],
    [654, 11, 16],
    [895, 14, 12],
    [918, 11, 17],
    [947, 16, 14],
    [970, 12, 29],
    [992, 15, 10],
  ]) {
    const y = 213 - h
    d('#293653', x - w, y, w * 2, h)
    shape(b, '#293653', [
      [x - w - 2, y],
      [x, y - h * 0.8],
      [x + w + 3, y],
    ])
    path(
      b,
      pale,
      [
        [x - w - 2, y],
        [x, y - h * 0.8],
        [x + w + 3, y],
      ],
      2,
    )
    for (let u = -w + 3; u < w - 2; u += 5) {
      d(rnd() < 0.7 ? peach : ice, x + u, y + 3, 2, 3)
      d('#ffcd7950', x + u, 215, 1, rnd() * 10)
    }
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

function foundation(b, left, right, y, ground) {
  const { d } = b
  let floor = y
  for (let u = left; u <= right; u++) floor = Math.max(floor, Math.round(ground(u)))
  d(ink, left, y - 2, right - left, floor - y + 7)
  for (let v = y; v < floor + 5; v += 5) {
    for (let x = left + (v % 2) * 4; x < right - 8; x += 10) {
      d(slate, x, v, 9, 4)
      d('#64789c', x, v, 8)
    }
  }
  d(ice, left - 2, y - 3, right - left + 4, 3)
  d(snow, left - 1, y - 3, right - left + 2)
}

function roof(b, x, y, w, h) {
  const { line, d, rnd } = b
  shape(b, ink, [
    [x - w, y + 4],
    [x, y - h - 5],
    [x + w + 1, y + 4],
  ])
  shape(b, '#442e46', [
    [x - w + 6, y],
    [x, y - h + 1],
    [x + w - 5, y],
  ])
  for (let j = -w + 8; j < w - 5; j += 5) {
    const v = y - Math.round((1 - Math.abs(j) / w) * h)
    d('#724556', x + j, v, 3, y - v)
  }
  for (const s of [-1, 1]) {
    line(ink, x, y - h + 2, x + s * w, y, 5)
    line('#5b7baa', x - 2, y - h - 2, x + s * w - 2, y - 4, 6)
    line(ice, x - 2, y - h - 4, x + s * w - 2, y - 6, 5)
    line(snow, x - 2, y - h - 5, x + s * w - 2, y - 7, 4)
    line('#fff3da', x, y - h - 5, x + s * w, y - 7)
    for (let j = 8; j < w - 1; j += 4) {
      const v = y - h + Math.round((j * (h - 2)) / w)
      const len = Math.round(rnd() * 9)
      d(ice, x + j * s, v, 1, len + 1)
      d(snow, x + j * s, v, 1, Math.min(len, 3))
    }
    line(ink, x, y - 4, x + s * (w * 0.52), y - h * 0.45, 3)
  }
  d(ink, x - w, y, w * 2 + 1, 5)
  d(rose, x - w + 1, y + 1, w * 2 - 1)
}

// The inn and way houses have a steep front gable and a long, low side roof.
const homes = [
  { x: 145, w: 28, h: 41, rise: 22, lit: true },
  { x: 232, w: 48, h: 72, rise: 40, balcony: true },
  { x: 794, w: 39, h: 60, rise: 34, balcony: true },
  { x: 1044, w: 47, h: 50, rise: 28, dormers: true },
  { x: 1181, w: 35, h: 46, rise: 38 },
  { x: 1342, w: 42, h: 61, rise: 28, lit: true, dormers: true },
]
function cottage(b, home, f) {
  const { d, line } = b
  const { x, w, h, rise, balcony } = home
  const lit = home.lit || f.restored
  const y = Math.round(f.ground(x)),
    top = y - h
  const chimney = x + Math.floor(w * 0.56)
  foundation(b, x - w - 1, x + w + 2, y - 2, f.ground)
  d(ink, x - w, top, w * 2 + 1, h)
  for (let j = 0; j < h - 4; j += 5) {
    d(log, x - w + 2, top + j, w * 2 - 3, 4)
    d('#945054', x - w + 2, top + j, w * 2 - 3)
    d('#432b43', x - w + 1, top + j + 2, 6, 2)
    d('#432b43', x + w - 8, top + j + 2, 6, 2)
  }
  d(ink, x - 10, y - 36, 21, 35)
  d('#974e4b', x - 8, y - 33, 17, 29)
  for (let u = -6; u <= 6; u += 4) d(log, x + u, y - 30, 2, 25)
  pane(b, x - 5, y - 30, 10, 8, lit)
  d(peach, x + 5, y - 15, 2, 2)
  for (const s of [-1, 1]) {
    const u = x + s * Math.round(w * 0.65)
    pane(b, u - 5, y - 30, 10, 15, lit)
    d('#38223a', u - 9, y - 11, 18, 3)
    d(snow, u - 8, y - 12, 15, 2)
    if (h > 56) pane(b, u - 6, y - 54, 12, 11, lit)
  }
  if (balcony) {
    for (const s of [-1, 1]) {
      d(ink, x + s * (w - 3) - 2, y - 45, 5, 48)
      line(ink, x + s * (w - 3), y - 21, x + s * (w - 16), y - 38, 3)
    }
    d(ink, x - w - 4, y - 39, w * 2 + 9, 6)
    for (let u = 2 - w; u < w; u += 6) d(ink, x + u, y - 47, 2, 10)
    d(ink, x - w - 4, y - 48, w * 2 + 9, 3)
    d(snow, x - w - 4, y - 50, w * 2 + 9, 2)
    d('#b54649', x - 7, y - 49, 15, 15)
    d('#ee8555', x - 6, y - 48, 13, 2)
    path(b, cream, [
      [x, y - 46],
      [x + 4, y - 41],
      [x, y - 36],
      [x - 4, y - 41],
      [x, y - 46],
    ])
    d(peach, x - 1, y - 42, 3, 3)
  }
  d(ink, chimney - 5, top - rise - 6, 11, rise + 10)
  d('#854f5a', chimney - 3, top - rise - 5, 5, rise + 6)
  d(ink, chimney - 7, top - rise - 7, 15, 5)
  d(snow, chimney - 7, top - rise - 9, 15, 3)
  if (home.dormers) {
    for (let j = 0; j < rise; j++) {
      const span = w - 17 + Math.round((24 * j) / rise)
      d(ink, x - span, top - rise + j, 2 * span + 1)
      d(j % 5 === 0 ? '#6d85af' : '#486087', x - span + 1, top - rise + j, 2 * span - 1)
      if (j < 6 || j > rise - 4) d(snow, x - span, top - rise + j, 2 * span + 1)
    }
    for (const u of [-17, 17]) {
      roof(b, x + u, top - 6, 14, 14)
      pane(b, x + u - 4, top - 13, 8, 8, lit)
    }
    d(ink, x - w - 6, top, w * 2 + 13, 4)
    for (let u = -24; u < 24; u += 6) {
      d(u % 12 ? '#b44851' : '#d8775b', x + u, y - 40, 6, u % 12 ? 8 : 6)
      d(snow, x + u, y - 42, 6, 3)
    }
  } else {
    roof(b, x, top, w + 8, rise)
    pane(b, x - 5, top - rise * 0.57, 10, 9, lit)
  }
  for (const s of [-1, 1]) {
    const u = x + s * w
    drift(b, u, Math.round(f.ground(u)) + 1, 12)
  }
}

// Split logs under a lean-to with a pair of red socks drying by the stove.
function woodStore(b, ground) {
  const { d, line, disk } = b
  for (const x of [328, 389]) b.post(x, ground(x), ground(x) - (x === 328 ? 184 : 193))
  line(ink, 320, 182, 399, 193, 6)
  line(ice, 320, 180, 399, 191, 4)
  line(snow, 320, 178, 399, 189, 3)
  for (let i = 0; i < 9; i++) {
    const x = 333 + i * 6
    for (let j = 0; j < 4 - Math.floor(i / 3); j++) {
      const y = ground(x) - 2 - j * 6
      disk(ink, x, y, 4)
      disk(j % 2 ? rose : '#9a5350', x, y, 3)
      d(peach, x - 2, y - 1, 3)
      d(log, x, y)
    }
  }
  cable(b, 276, 148, 329, 37, 4)
  for (const u of [295, 310]) {
    const v = 148 + ((u - 276) * 37) / 53 + 4
    d('#a4394b', u, v, 6, 11)
    d('#e8614d', u, v + 7, 10, 5)
    d(snow, u, v, 6, 2)
    d(peach, u + 8, v + 8, 2, 3)
  }
}

function iceYard(b, ground) {
  const { d, line } = b
  // Tongs hang under the winch. Cut blocks are stacked on a runner sled.
  for (const x of [438, 489]) {
    b.post(x, ground(x), ground(x) - 167)
    line(ink, x, 187, x + 15, 170, 3)
  }
  d(ink, 429, 164, 96, 7)
  d(rose, 430, 165, 94, 2)
  d(snow, 429, 161, 96, 4)
  line(ink, 439, 171, 515, 158, 2)
  wheel(b, 440, 204, 12, rose, peach)
  d(ink, 440, 166, 2, 27)
  d(ink, 512, 163, 2, 38)
  wheel(b, 513, 165, 6, rose, peach)
  for (const s of [-1, 1]) {
    line(ink, 512, 198, 512 + s * 9, 208, 3)
    d(ink, 512 + s * 9, 208, 3, 7)
  }
  foundation(b, 440, 513, 252, ground)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3 - i; j++) {
      const x = 450 + i * 8 + j * 16,
        y = 229 - i * 13
      d(ink, x, y, 17, 15)
      d('#5382a8', x + 1, y + 1, 15, 13)
      d('#8fcfdc', x + 2, y + 2, 12, 9)
      d(snow, x + 1, y + 1, 14, 2)
      line('#bbe8ed', x + 3, y + 8, x + 8, y + 3, 2)
    }
  }
  for (const x of [456, 486]) d(ink, x, 243, 4, 8)
  d(ink, 444, 243, 58, 3)
  d(rose, 443, 249, 67, 3)
  line(rose, 508, 249, 514, 242, 3)
  drift(b, 528, ground(528) + 1, 17)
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
    [297, 144],
    [371, 100],
    [403, 129],
    [534, 93],
    [628, 123],
    [663, 93],
    [756, 138],
    [928, 112],
    [961, 148],
    [992, 91],
    [1241, 101],
    [1268, 145],
    [1389, 110],
    [1423, 147],
  ])
    fir(b, x, Math.round(ground(x)), h)
  for (const home of homes) cottage(b, home, f)
  woodStore(b, ground)
  iceYard(b, ground)
  foundation(b, 834, 886, Math.floor(ground(860)) - 4, ground)
  // The string of lights spans the valley between two actual eaves.
  const y = ground(794) - 57
  cable(b, 831, y, 1003, ground(1044) - 48 - y, 26)
  for (let i = 1; i < 12; i++) {
    const a = i / 12,
      x = 831 + 172 * a,
      v = y + (ground(1044) - 48 - y) * a + 104 * a * (1 - a)
    d(ink, x - 2, v, 5, 8)
    d(restored ? peach : slate, x - 1, v + 3, 3, 4)
    if (restored) glow(b, x, v + 4, 9)
  }
  beacon(b, 211, restored)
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
  for (const home of homes) {
    const x = home.x + Math.floor(home.w * 0.56)
    if ((home.lit || f.restored) && near(f, x))
      smoke(b, x, Math.round(f.ground(home.x)) - home.h - home.rise - 10, f.t + x)
  }
  if (!f.restored || !near(f, 1120)) return
  for (let i = -3; i <= 3; i++) {
    const h = 13 + Math.sin(f.t * 5 + i * 2) * 4 - Math.abs(i) * 2
    b.d(i % 2 ? cream : '#fff7d5', 1119 + i * 2, 100 - h, 2, h)
  }
}

export const frost = { back, land, live }
