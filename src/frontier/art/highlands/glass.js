import { ink, plum, peach, rose, cream } from '../../../brush.js'
import { cable, crate, glow, glint, near, path, shape, smoke, wheel } from './marks.js'

const shade = '#48283f',
  clay = '#88404e',
  ochre = '#c46a51',
  gold = '#ed9d5e'
const aqua = '#70e6dc',
  blue = '#409fce',
  enamel = '#347483'

function back(b, { W, H, night }) {
  const { d, rnd } = b
  const sun = night ? '#8794bf' : '#ffd187'
  const [sky, haze, red, violet, deep] = night
    ? ['#636a98', '#475280', '#383f6d', '#292d51', '#21213e']
    : ['#f19a72', '#c5736b', '#994f5e', '#6d3752', '#402847']
  // The old stepped city, half submerged on the far side of the dunes.
  for (const [x, y, w] of [
    [54, 134, 28],
    [108, 147, 39],
    [275, 132, 41],
    [342, 103, 33],
    [435, 154, 25],
    [531, 120, 37],
    [625, 141, 54],
    [683, 106, 25],
    [721, 119, 20],
    [784, 129, 38],
    [956, 117, 29],
    [1035, 146, 32],
    [1235, 117, 44],
    [1298, 92, 26],
    [1377, 148, 58],
  ]) {
    for (let i = 0; i < 5; i++) {
      const a = Math.round(w * (0.37 + i * 0.18)),
        v = y + i * 12
      d(haze, x - a, v, a * 2, 225 - v)
      d(sky, x - a, v, a * 0.6, 225 - v)
      d(i ? sky : sun, x - a, v, a * 2)
      for (let u = 1; u < 4; u++) d(red, x + u * 3, v + 3, 1, 5)
    }
    if (w >= 35) {
      const peak = y - 7
      d(haze, x - 7, peak, 15, 8)
      d(sky, x - 7, peak, 4, 8)
      d(sun, x - 8, peak, 16)
      d(red, x - 1, peak + 3, 4, 4)
      for (const u of [-1, 1]) {
        const side = x + u * Math.round(w * 0.62)
        d(haze, side - 4, y + 9, 9, 20)
        d(sky, side - 4, y + 9, 3, 20)
        d(sun, side - 5, y + 9, 11)
      }
    } else {
      shape(b, haze, [
        [x - 8, y],
        [x, y - 30],
        [x + 8, y],
      ])
      shape(b, sky, [
        [x - 8, y],
        [x, y - 30],
        [x - 1, y],
      ])
      d(sun, x - 1, y - 19, 1, 7)
    }
  }
  // A lit slip face and a longer windward slope for each crest.
  function dune(color, edge, points) {
    shape(b, color, [...points, [W, H], [0, H]])
    path(b, edge, points)
    for (let i = 1; i < points.length; i++) {
      const [a, y] = points[i - 1],
        [z, v] = points[i]
      for (let x = a; x < z; x += 5) {
        const top = y + ((x - a) * (v - y)) / (z - a)
        if (v > y && rnd() < 0.65) d(edge + '52', x, top + 3 + rnd() * 7, 2 + rnd() * 6)
        if (rnd() < 0.25) d('#ffe49433', x, top + 9 + rnd() * 14, 6 + rnd() * 11)
      }
    }
  }
  dune(haze, sky, [
    [0, 150],
    [72, 161],
    [145, 166],
    [206, 149],
    [255, 145],
    [330, 160],
    [413, 166],
    [461, 175],
    [550, 166],
    [598, 149],
    [662, 156],
    [745, 177],
    [829, 159],
    [890, 153],
    [926, 154],
    [1004, 173],
    [1101, 164],
    [1157, 143],
    [1244, 169],
    [1320, 154],
    [1371, 153],
    [W, 166],
  ])
  dune(red, sky, [
    [0, 194],
    [107, 174],
    [150, 171],
    [249, 199],
    [353, 191],
    [418, 170],
    [442, 166],
    [494, 179],
    [578, 192],
    [676, 178],
    [721, 171],
    [781, 186],
    [832, 189],
    [937, 178],
    [1020, 193],
    [1099, 184],
    [1153, 174],
    [1214, 196],
    [1261, 192],
    [1346, 171],
    [W, 182],
  ])
  shape(b, haze, [
    [353, 191],
    [442, 166],
    [426, 176],
    [434, 175],
    [379, 188],
  ])
  shape(b, haze, [
    [574, 193],
    [721, 171],
    [684, 184],
    [690, 181],
    [643, 193],
  ])
  shape(b, haze, [
    [1214, 196],
    [1346, 171],
    [1327, 181],
    [1331, 177],
    [1285, 193],
  ])
  dune(violet, red, [
    [0, 176],
    [64, 184],
    [110, 206],
    [188, 216],
    [270, 201],
    [340, 205],
    [451, 194],
    [527, 203],
    [610, 216],
    [698, 215],
    [804, 196],
    [855, 188],
    [961, 205],
    [1067, 212],
    [1147, 193],
    [1218, 214],
    [1336, 203],
    [1391, 190],
    [W, 188],
  ])
  dune(deep, violet, [
    [0, 215],
    [123, 202],
    [191, 234],
    [244, 232],
    [299, 211],
    [421, 200],
    [504, 225],
    [628, 229],
    [732, 245],
    [828, 223],
    [962, 206],
    [1000, 212],
    [1148, 232],
    [1241, 203],
    [1347, 212],
    [W, 202],
  ])
}

function shard(b, x, y, w, h, lean, on) {
  const top = [x + lean, y - h]
  const ridge = [x + lean * 0.36, y - h * 0.77]
  const left = [x - w + lean * 0.72, y - h * 0.62]
  const right = [x + w + lean * 0.65, y - h * 0.55]
  const heel = [x + w, y + 6],
    toe = [x - w, y + 6]
  const cut = [x - w * 0.18, y + 4]
  shape(b, '#25305a', [toe, left, top, right, heel])
  shape(b, on ? aqua : '#74b0be', [left, top, ridge])
  shape(b, on ? '#c5fff1' : '#afcacc', [ridge, top, right])
  shape(b, on ? '#327fac' : '#566494', [left, ridge, cut, toe])
  shape(b, on ? '#355f89' : '#434472', [ridge, right, heel, cut])
  shape(b, '#d7c0e750', [left, ridge, [x - w * 0.25, y - h * 0.44]])
  shape(b, '#97f5ff4a', [ridge, right, [x + w * 0.66, y - h * 0.27]])
  shape(b, '#29295684', [toe, [x + lean * 0.3, y - h * 0.41], cut])
  path(b, on ? cream : '#f2d9c6', [toe, left, top, right])
  path(b, on ? '#b8fff3' : '#8cc8d8', [left, ridge, right])
  path(b, on ? aqua : '#878dc1', [ridge, cut])
  if (h > 40) {
    path(b, '#dca1bc', [
      [x - w * 0.7, y - h * 0.24],
      [x + w * 0.8, y - h * 0.39],
    ])
    path(b, '#e9ffff88', [
      [x + lean * 0.85, y - h * 0.93],
      [x + lean * 0.68 - w * 0.6, y - h * 0.67],
    ])
  }
}

function pillar(b, x, y, w, h, lean, on) {
  const { d } = b
  for (let j = 0; j < h + 16; j++) {
    const u = x + Math.round(((h - j) * lean) / h)
    const a = w + Math.floor((4 * j) / h)
    d(ink, u - a, y - h + j, a * 2 + 1)
    if (j % 12 === 0) continue
    d('#673348', u - a + 2, y - h + j, a * 1.4)
    d(clay, u - a + 2, y - h + j, 6)
    d(ochre, u - a + 2, y - h + j, 2)
    if (j % 12 === 1) d('#ad5d57', u - a + 2, y - h + j, a * 1.55)
    if (j % 12 === 7) d(shade, u - a + 8, y - h + j, a * 0.39)
  }
  const u = x + lean,
    v = y - h
  d(ink, u - w - 4, v - 4, w * 2 + 9, 10)
  d(ochre, u - w - 3, v - 3, w * 2 + 7, 4)
  d(peach, u - w - 3, v - 3, w * 2 + 5)
  d(ink, u - 6, v + 7, 13, 19)
  path(b, on ? aqua : gold, [
    [u, v + 9],
    [u + 4, v + 16],
    [u, v + 23],
    [u - 4, v + 16],
    [u, v + 9],
  ])
  d(on ? cream : rose, u - 1, v + 15, 3, 3)
}

function ring(b, x, y, r, on) {
  const { d, line } = b
  const inner = r - 13
  for (let j = -r; j <= r; j++) {
    const outer = Math.round(Math.sqrt(r * r - j * j))
    const cut = Math.round(Math.sqrt(Math.max(0, inner * inner - j * j)))
    for (const s of [-1, 1]) {
      const u = x + (s > 0 ? cut : -outer)
      d(ink, u, y + j, outer - cut + 1)
      d(shade, u + 1, y + j, Math.max(1, outer - cut - 2))
      d(j < 0 ? gold : ochre, x + s * outer, y + j, 2)
      d(on ? aqua : '#ae7890', x + s * cut, y + j)
    }
  }
  for (let j = 0; j < 48; j++) {
    const a = (j * Math.PI) / 24,
      c = Math.cos(a),
      s = Math.sin(a)
    const u = x + c * (r - 7),
      v = y + s * (r - 7)
    line(ink, x + c * inner, y + s * inner, x + c * r, y + s * r)
    line(j % 4 ? clay : ochre, x + c * (r - 11), y + s * (r - 11), x + c * (r - 3), y + s * (r - 3), 2)
    if (j % 4 === 0) {
      b.disk(ink, u, v, 5)
      b.disk(on ? blue : clay, u, v, 4)
      d(on ? cream : peach, u - 1, v - 2, 2, 2)
    } else d(j % 2 ? rose : gold, u, v, 2, 2)
  }
}

function kiln(b, ground, on) {
  const { d, disk, line } = b
  // Bricked firebox, a narrowing flue and shelves of cooling bottles.
  const x = 146,
    y = 242
  for (let j = 0; j <= 107; j++) {
    const w = 10 + Math.round(19 * Math.min(1, Math.max(0, (j - 28) / 36)) ** 1.5)
    d(ink, x - w, y - 102 + j, 2 * w + 1)
    if (j % 7 === 0) continue
    d(clay, x - w + 2, y - 102 + j, w * 1.6)
    d(ochre, x - w + 2, y - 102 + j, w * 0.41)
    for (let u = 6; u < w * 2; u += 13)
      d(shade, x - w + u + (Math.floor(j / 7) % 2) * 4 - 3, y - 102 + j)
  }
  for (const [v, w] of [
    [139, 14],
    [164, 13],
    [203, 32],
  ]) {
    d(ink, x - w, v, w * 2 + 1, 6)
    d(gold, x - w + 1, v + 1, w * 2 - 1)
    d(rose, x - w + 1, v + 2, w * 2 - 1, 2)
  }
  disk(ink, x, 224, 15)
  d(ink, x - 15, 224, 31, 28)
  disk('#c34e45', x, 224, 11)
  d('#d65341', x - 11, 224, 23, 14)
  for (let i = -8; i < 9; i += 4) {
    d(gold, x + i, 222 + (i % 3), 3, 14)
    d(cream, x + i, 230 + (i % 3), 3, 7)
  }
  glow(b, x, 228, 25, '#ff932a25')
  for (let u = -24; u <= 24; u += 8) d(ink, x + u, 236, 5, 18)
  d(ink, 116, 238, 61, 19)
  d(rose, 117, 238, 59)
  for (const u of [180, 241]) b.post(u, ground(u), ground(u) - 178)
  line(ink, 178, 179, 242, 175, 4)
  for (let j = 0; j < 70; j++) {
    const v = 175 + Math.round(7 * Math.sin((j * Math.PI) / 69))
    const stripe = Math.floor(j / 10)
    d(ink, 175 + j, v, 1, 13 - (j % 2))
    d(stripe % 2 ? '#347c82' : '#ad524f', 175 + j, v + 1, 1, 10)
    d(stripe % 2 ? '#88c2ac' : gold, 175 + j, v + 1, 1, 2)
  }
  for (const v of [210, 232]) {
    d(ink, 178, v, 67, 5)
    d(rose, 179, v, 65, 2)
    for (let u = 188; u < 239; u += 10) {
      const color = [on ? aqua : '#6aaca9', gold, '#b6799e'][(u + v) % 3]
      d(ink, u - 2, v - 14, 5, 8)
      d(color, u - 1, v - 13, 3, 8)
      disk(ink, u, v - 5, 4, 5)
      disk(color, u, v - 5, 3, 4)
      d(cream, u - 1, v - 7, 1, 3)
    }
  }
  crate(b, 219, ground(219), 20, 15)
  crate(b, 201, ground(201), 15, 19)
}

function engine(b, on) {
  const { d, line, disk } = b
  const x = 1120,
    y = 166
  const rim = on ? aqua : gold
  // The two bearings support the ring on stone cheeks above the steps.
  for (const s of [-1, 1]) {
    const u = x + 88 * s
    pillar(b, u, 242, 12, 107, 0, on)
    d(ink, x + (s < 0 ? -89 : 56), y - 6, 34, 13)
    d(ochre, x + (s < 0 ? -88 : 56), y - 4, 33, 4)
    line(ink, u, y + 44, x + 53 * s, y + 24, 6)
    line(ochre, u + 1, y + 45, x + 53 * s + 1, y + 25, 2)
    wheel(b, u, y, 12, ochre, peach)
  }
  ring(b, x, y, 70, on)
  for (let i = -4; i <= 4; i++) {
    const a = (i * Math.PI) / 10,
      s = Math.sin(a),
      c = Math.cos(a)
    const r = i === 0 ? 95 : i % 2 ? 78 : 85
    const tip = [x + r * s, y - r * c]
    const left = [x + 69 * s - 5 * c, y - 69 * c - 5 * s]
    const right = [x + 69 * s + 5 * c, y - 69 * c + 5 * s]
    shape(b, shade, [left, tip, right])
    shape(b, ochre, [left, tip, [x + 69 * s, y - 69 * c]])
    path(b, rim, [left, tip, right])
  }
  for (let j = 0; j < 5; j++) {
    const w = 32 + j * 11
    d(ink, x - w, 201 + j * 9, w * 2 + 1, 12)
    d(clay, x - w + 1, 202 + j * 9, w * 2 - 1, 6)
    d(gold, x - w + 1, 202 + j * 9, w * 2 - 1)
    for (let u = -w + 5; u < w; u += 9) d(ochre, x + u, 205 + j * 9, 4, 2)
  }
  // Empty jaws surround a dark lens until the missing prism is seated.
  disk(ink, x, y, 31)
  disk(ochre, x, y, 29)
  disk(plum, x, y, 26)
  disk(ink, x, y, 23)
  for (const s of [-1, 1]) {
    line(ink, x + s * 11, 204, x + s * 36, 175, 6)
    line(ochre, x + s * 12, 205, x + s * 37, 176, 2)
    disk(ink, x + s * 35, 175, 6)
    disk(rim, x + s * 35, 175, 3)
  }
  d(ink, x - 12, 188, 25, 18)
  d(enamel, x - 10, 190, 21, 10)
  if (on) {
    glow(b, x, y, 50, '#4cd9ff20')
    shape(b, blue, [
      [x, 125],
      [x + 18, y],
      [x, 193],
      [x - 18, y],
    ])
    shape(b, aqua, [
      [x, 125],
      [x - 18, y],
      [x, y + 5],
    ])
    shape(b, '#cefff8', [
      [x, 125],
      [x + 18, y],
      [x, y + 5],
    ])
    shape(b, '#2868af', [
      [x - 18, y],
      [x, 193],
      [x, y + 5],
    ])
    path(b, cream, [
      [x, 125],
      [x + 18, y],
      [x, 193],
      [x - 18, y],
      [x, 125],
    ])
  } else {
    path(b, '#797693', [
      [x, 141],
      [x + 13, y],
      [x, 188],
      [x - 13, y],
      [x, 141],
    ])
    d('#797693', x - 6, y, 13)
  }
  d(ink, x - 20, 197, 41, 5)
  d(rim, x - 19, 197, 39, 2)
}

const crystals = [
  [50, 13, 59, -12],
  [77, 7, 32, 8],
  [326, 9, 27, -5],
  [414, 12, 49, 11],
  [454, 17, 91, 19],
  [476, 9, 43, 18],
  [646, 9, 40, -11],
  [666, 6, 20, 3],
  [782, 10, 52, 8],
  [801, 6, 26, 9],
  [922, 14, 61, 12],
  [947, 8, 35, -4],
  [1251, 10, 53, -8],
  [1266, 6, 26, 8],
  [1364, 16, 76, 21],
  [1396, 8, 35, 8],
]

function land(b, { ground, restored }) {
  const { d, line } = b
  for (const [x, h, w, lean] of [
    [14, 106, 15, -8],
    [297, 43, 11, 7],
    [369, 91, 13, -14],
    [515, 39, 14, 7],
    [625, 24, 8, -6],
    [813, 38, 10, -4],
    [990, 74, 12, 9],
    [1337, 43, 13, -9],
    [1420, 105, 14, 4],
  ])
    pillar(b, x, Math.round(ground(x)), w, h, lean, restored)
  ring(b, 252, Math.round(ground(252)) - 17, 57, false)
  kiln(b, ground, restored)
  for (const [x, w, h, lean] of crystals) shard(b, x, Math.round(ground(x)) + 2, w, h, lean, restored)
  // The surveyor's sighting mast and the last torn strips of the shade cloth.
  cable(b, 355, 115, 443, 79, 12)
  b.post(443, ground(443), ground(443) - 190)
  for (let j = 0; j < 53; j++) {
    const a = j / 88
    const v = 115 + a * 79 + 48 * a * (1 - a)
    const h = 26 - j * 0.37 + (j % 8)
    d(j % 12 < 6 ? '#90394c' : '#b74850', 355 + j, v + 1, 1, h)
    d(gold, 355 + j, v + h - 3, 1, 2)
  }
  for (const x of [412, 434, 967, 1007, 1316, 1399]) {
    const y = ground(x)
    line(ink, x, y - 1, x - 7, y - 20, 3)
    line(ochre, x + 1, y - 1, x - 6, y - 20)
    d(ink, x - 9, y - 21, 8, 5)
    d(gold, x - 9, y - 21, 8)
  }
  engine(b, restored)
  // The kiln's blue channel runs just behind the walking surface.
  for (let x = 527; x < 1001; x++) {
    const y = ground(x)
    d(shade, x, y - 5, 1, 6)
    d(restored ? blue : ochre, x, y - 4, 1, 2)
    if (x % 16 < 4) d(ink, x, y - 8, 1, 8)
    if (x % 16 === 1) d(gold, x - 1, y - 8, 4)
  }
  for (const x of [
    26, 72, 109, 172, 267, 284, 341, 377, 397, 441, 469, 486, 521, 609, 638, 662, 755, 790, 837, 912,
    944, 971, 1002, 1046, 1194, 1241, 1268, 1315, 1370, 1404,
  ]) {
    for (let j = -2; j < 3; j++) {
      const u = x + j * 5
      const w = 3 + Math.round(b.rnd() * 6)
      const y = Math.round(ground(u))
      d(ink, u - w, y - w + 2, w * 2 + 1, w + 5)
      d(shade, u - w + 1, y - w + 1, w * 2 - 2, w - 1)
      d(clay, u - w + 2, y - w, w + 1, 3)
      d(gold, u - w + 2, y - w, w)
    }
  }
}

function live(b, f) {
  if (near(f, 146)) {
    smoke(b, 146, 139, f.t)
    for (let j = 0; j < 4; j++) b.d(cream, 138 + j * 5, 231 + Math.sin(f.t * 5 + j) * 3, 2, 4)
  }
  for (const [x, , h, lean] of crystals) {
    if (!near(f, x)) continue
    const amount = Math.sin(f.t * 1.8 + x)
    if (amount > 0.74) glint(b, x + lean, f.ground(x) + 2 - h, Math.round((amount - 0.74) * 10))
  }
  if (!f.restored || !near(f, 1120, 108)) return
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6 + f.t * 0.34
    const x = 1120 + 63 * Math.cos(a),
      y = 166 + 63 * Math.sin(a)
    b.d(aqua, x - 1, y - 1, 3, 3)
    if (j % 3 === 0) glint(b, x, y, 3)
  }
  // One continuous ribbon twists out of the lens, passing through the crown.
  for (let j = 0; j < 48; j++) {
    const a = j * 0.16 - f.t * 2.1
    const width = 7 + Math.round(Math.cos(a) * 2)
    const x = 1120 + (13 + j * 0.27) * Math.sin(a) - width / 2
    const y = 164 - j * 2
    b.d(width > 7 ? '#5abdffaf' : '#4987d8a8', x, y, width, 3)
    b.d('#9dfbffbe', x, y, 2, 3)
  }
  glint(b, 1120, 166, 5)
}
export const glass = { back, land, live }
