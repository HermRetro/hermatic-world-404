import { ink, plum, rose, peach, cream } from '../../../brush.js'
import { cable, crate, glow, near, pane, path, pennant, shape, wheel } from './marks.js'

const timber = '#743e50',
  brass = '#d68559',
  teal = '#477e83'

function bank(b, x, y, w, h, colors) {
  const { disk, d } = b
  const [dark, shade, body, rim] = colors
  for (const [u, v, r] of [
    [-0.75, 0.15, 0.31],
    [-0.44, 0.4, 0.46],
    [0.52, 0.3, 0.54],
    [0.05, 0.55, 0.64],
    [-0.24, 0.11, 0.29],
    [0.34, 0, 0.33],
  ]) {
    const cx = x + u * w,
      cy = y - v * h
    disk(rim, cx, cy, w * r, h * r)
    disk(body, cx - 1, cy + 3, w * r, h * r)
    disk(shade, cx - 3, cy + h * r * 0.54, w * r * 0.92, h * r * 0.73)
  }
  d(shade, x - w, y, w * 2, 10)
  d(dark, x - w * 0.8, y + 8, w * 1.65, 6)
  d(dark, x - w * 0.54, y + 14, w * 0.92, 3)
  d(rim, x - w * 1.18, y, w * 0.38)
  d(rim, x + w * 0.5, y - 3, w * 0.7)
  d(body, x - w * 0.87, y + 4, w * 0.43)
  d(shade, x + w * 0.14, y + 20, w * 0.25)
}

function back(b, { W, H, night }) {
  const { d, disk, line } = b
  const far = night
    ? ['#394777', '#495583', '#646b98', '#9b9ebe']
    : ['#906680', '#bb767f', '#e48d80', '#ffd09a']
  const close = night
    ? ['#252f55', '#303d66', '#47537b', '#747faa']
    : ['#503e63', '#6e5173', '#99637c', '#eca385']
  d(far[0], 0, 181, W, H - 181)
  for (const [x, y, w, h] of [
    [35, 172, 128, 29],
    [216, 183, 131, 54],
    [412, 177, 103, 27],
    [580, 193, 118, 38],
    [771, 172, 159, 36],
    [940, 185, 107, 62],
    [1157, 176, 188, 38],
    [1350, 186, 137, 60],
  ])
    bank(b, x, y, w, h, far)
  // The far landing stages are cut into the pinnacles, above the fog.
  for (const [x, y, w] of [
    [42, 117, 31],
    [314, 144, 25],
    [547, 132, 28],
    [644, 98, 40],
    [811, 139, 14],
    [1027, 116, 43],
    [1240, 135, 19],
    [1391, 99, 28],
  ]) {
    shape(b, close[1], [
      [x - w, y],
      [x + w, y],
      [x + w * 0.62, y + 22],
      [x + w * 0.57, 183],
      [x + w * 1.5, 240],
      [x - w * 1.38, 240],
      [x - w * 0.56, y + 18],
    ])
    shape(b, close[2], [
      [x - w, y],
      [x - w * 0.35, y],
      [x - w * 0.16, 183],
      [x - w * 0.86, 215],
      [x - w * 0.56, y + 18],
    ])
    d(close[3], x - w, y, w * 2, 2)
    for (let u = -w + 4; u < w; u += 8) {
      d(close[0], x + u, y + 2, 3, 6 + Math.round((w - Math.abs(u)) * 0.7))
      if (u < 0) b.pine(x + u, y, 10 + ((w + u) % 13), close[1])
    }
    d(close[0], x + 5, y - 9, 11, 9)
    d(close[0], x + 13, y - 17, 4, 17)
    d(far[3], x + 7, y - 7, 2, 3)
    d(far[3], x + 14, y - 15, 2, 2)
  }
  cable(b, 314, 143, 547, -12, 36, close[1])
  cable(b, 644, 97, 811, 41, 41, close[1])
  cable(b, 1027, 115, 1240, 19, 27, close[1])
  for (const [x, y, r] of [
    [178, 80, 21],
    [556, 87, 13],
    [792, 81, 18],
    [984, 75, 29],
    [1373, 61, 15],
  ]) {
    const shade = night ? '#303961' : '#623f60'
    line(shade, x - r + 4, y, x - r - 7, y - 7, 3)
    line(shade, x - r + 4, y, x - r - 6, y + 6, 2)
    disk(shade, x, y, r, r * 0.4)
    disk(close[3], x + 1, y - r * 0.11, r * 0.88, r * 0.23)
    d(shade, x - r, y, r * 2, 2)
    for (const s of [-1, 1]) line(shade, x + s * r * 0.47, y + 3, x + s * r * 0.31, y + r * 0.66)
    d(shade, x - r * 0.42, y + r * 0.59, r * 0.85, 4)
    d(peach, x - 3, y + r * 0.64, 4)
  }
  d(close[0], 0, 232, W, H - 232)
  for (const [x, y, w, h] of [
    [33, 223, 143, 51],
    [260, 231, 154, 55],
    [433, 227, 101, 45],
    [645, 227, 163, 42],
    [848, 233, 119, 56],
    [1023, 219, 148, 27],
    [1208, 228, 121, 52],
    [1393, 225, 116, 40],
    [530, 263, 196, 37],
    [811, 269, 137, 32],
  ])
    bank(b, x, y, w, h, close)
}

function summit(b, f, x, y, w) {
  const { d, rnd } = b
  const foot = Math.ceil(Math.max(f.ground(x - w), f.ground(x), f.ground(x + w))) + 20
  const leaf = f.season === 'autumn' ? '#b96151' : '#3d7376'
  const light = f.season === 'autumn' ? peach : '#9aca9c'
  // Vertical joints open into a fan of scree at the foot of each ledge.
  shape(b, '#212442', [
    [x - w, y],
    [x + w, y],
    [x + w * 0.68, y + 19],
    [x + w * 0.6, foot - 44],
    [x + w * 1.3, foot],
    [x - w * 1.33, foot],
    [x - w * 0.62, foot - 54],
    [x - w * 0.54, y + 24],
  ])
  shape(b, '#3a3657', [
    [x - w + 4, y + 1],
    [x - w * 0.2, y + 1],
    [x - w * 0.35, foot - 48],
    [x - w * 0.89, foot],
    [x - w * 1.24, foot],
    [x - w * 0.54, foot - 55],
    [x - w * 0.54, y + 24],
  ])
  shape(b, '#5a425f', [
    [x + w * 0.21, y],
    [x + w * 0.74, y],
    [x + w * 0.52, foot - 46],
    [x + w * 0.99, foot],
    [x + w * 0.27, foot],
  ])
  for (let u = -w; u < w; u += 6) {
    const h = 8 + Math.round(rnd() * (w - Math.abs(u)))
    d(ink, x + u, y, 6, h)
    d(plum, x + u, y, 4, h - 4)
    d('#786184', x + u, y + 2, 1, h - 5)
    d(leaf, x + u, y - 3, 7, 5 + Math.round(rnd() * 4))
    d(light, x + u, y - 4, 7, 2)
    if (rnd() < 0.46) b.tuft(x + u, y - 4, 4)
  }
  for (const u of [-0.42, -0.27, 0.05, 0.31]) {
    const a = x + Math.round(u * w),
      v = y + Math.round((foot - y) * (0.48 + u * 0.31))
    d('#191d38', a, v, 3, foot - v)
    d('#64506d', a + 3, v, 1, Math.round((foot - v) * 0.45))
    d(ink, a - 5, v, 13, 5)
    d(leaf, a - 5, v, 12, 2)
    d(light, a - 5, v, 7)
  }
  for (const u of [-w + 6, -w + 13, w - 5]) b.hanging(x + u, y, 13 + Math.floor(rnd() * 25))
  b.pine(x - w * 0.54, y - 3, w * 1.26, '#242640', leaf)
  b.pine(x - w * 0.21, y - 3, w * 0.81, '#242640', leaf)
}

const falls = [
  [135, 138, 12],
  [512, 126, 13],
  [889, 121, 17],
  [1321, 155, 9],
]
function waterfall(b, ground, x, y, w) {
  const { d, rnd } = b
  for (let i = -1; i <= w; i++) {
    const h = ground(x + i) - y + 2
    d(i < 0 || i === w ? '#376383' : i % 4 ? '#61afbf' : '#5192ac', x + i, y - 4, 1, h + 4)
    d('#cefafa', x + i, y - 4, 1, 3 + rnd() * 5)
    for (let j = 7; j < h - 14; j += 19)
      d(rnd() < 0.4 ? '#cbffff' : '#90dfde', x + i, y + j + rnd() * 8, 1, 3 + rnd() * 7)
  }
  for (let u = -23; u <= 23; u++) {
    const a = x + Math.round(w / 2) + u
    const top = ground(a) - Math.round(8 * (1 - (u / 24) ** 2))
    d('#386483', a, top, 1, 12)
    d('#8de2e4', a, top, 1, 2)
  }
  for (const u of [0, 5, w - 1]) {
    b.disk('#89e1ea75', x + u, ground(x + u) - 8, 9, 5)
    b.disk('#d7ffff83', x + u, ground(x + u) - 7, 6, 4)
  }
  for (const u of [-14, -8, w + 7, w + 13])
    b.rock(x + u, ground(x + u) + 3, 7, 11, [ink, plum, '#476482', '#87bfcb'])
}

function mast(b, x, top, ground) {
  const { d, line } = b
  const h = ground(x) - top
  d(ink, x - 4, top, 9, h + 6)
  d(timber, x - 2, top + 1, 4, h)
  d(rose, x - 2, top + 1, 1, h - 1)
  for (const v of [top + 5, top + 21, top + h - 13]) {
    d(ink, x - 7, v, 15, 5)
    d(brass, x - 6, v + 1, 13)
  }
  for (const s of [-1, 1]) line(ink, x + s * 13, top + 6, x, top + 20, 2)
  d(ink, x - 16, top + 4, 33, 4)
  d(peach, x - 15, top + 4, 31)
}

function loft(b, ground, on) {
  const { d, line } = b
  // A half-rigged wing rests over the sailmaker's open workshop.
  const x = 212
  for (const u of [174, 245]) mast(b, u, 168, ground)
  d(ink, 173, 165, 73, 31)
  for (let i = 176; i < 243; i += 5) d(timber, i, 166, 4, 28)
  for (const u of [181, 218]) pane(b, u, 174, 20, 14, on)
  for (let j = 0; j <= 40; j++) {
    const w = Math.round(52 * Math.sqrt(1 - ((40 - j) / 40) ** 2))
    d(ink, x - w, 126 + j, w * 2 + 1)
    for (let i = -3; i < 3; i++) {
      const left = Math.round(w * Math.sin((i * Math.PI) / 6)),
        right = Math.round(w * Math.sin(((i + 1) * Math.PI) / 6))
      if (right > left + 2) d(i % 2 ? '#ad4e4d' : '#d68b5c', x + left + 1, 126 + j, right - left - 1)
      if (j === 22 || j === 23) d(cream, x + left, 126 + j, right - left)
    }
  }
  d(ink, 155, 163, 114, 7)
  d(peach, 156, 163, 112)
  for (const u of [183, 198, 213]) {
    d(ink, u, 195, 2, 21)
    d(u === 198 ? '#bc4b4e' : teal, u - 4, 196, 10, 17)
    d(peach, u - 3, 211, 8)
  }
  line(ink, 174, 197, 190, 181, 3)
  line(ink, 245, 197, 229, 181, 3)
  for (const u of [175, 194, 215, 233]) {
    const foot = Math.max(ground(u), ground(u + 15))
    crate(b, u, foot, 15, 15)
  }
  // Haul a basket up to the launch point.
  mast(b, 334, 98, ground)
  d(ink, 277, 105, 65, 6)
  d(rose, 277, 106, 65)
  line(ink, 334, 141, 305, 109, 4)
  line(rose, 335, 141, 306, 109)
  wheel(b, 284, 107, 7, brass, peach)
  wheel(b, 333, 166, 14, rose, peach)
  d(ink, 330, 110, 2, 43)
  const y = on ? 118 : 132
  d(ink, 284, 109, 2, y - 108)
  for (const s of [-1, 1]) line(ink, 284, y, 284 + s * 10, y + 10)
  crate(b, 273, y + 26, 23, 16)
  for (let i = 0; i < 3; i++) {
    d(ink, 324, 181 + i * 4, 18, 4)
    d(peach, 325, 182 + i * 4, 16)
  }
}

function mooring(b, on) {
  const { d, line, disk } = b
  const x = 1120
  for (const s of [-1, 1]) {
    line(ink, x + s * 36, 223, x + s * 16, 118, 8)
    line(timber, x + s * 36 + 1, 223, x + s * 16 + 1, 118, 4)
    line(rose, x + s * 36 + 1, 223, x + s * 16 + 1, 118)
    line(ink, x + s * 27, 177, x - s * 15, 124, 4)
    line(brass, x + s * 27 + 1, 177, x - s * 15 + 1, 124)
    d(ink, x + s * 36 - 4, 212, 16, 16)
    d(rose, x + s * 36 - 3, 213, 14, 2)
  }
  for (const u of [1109, 1119]) d(ink, u, 121, 3, 106)
  for (let v = 125; v < 224; v += 7) d(rose, 1110, v, 11, 2)
  for (const v of [121, 174, 210]) {
    d(ink, x - 41, v, 83, 8)
    d(timber, x - 40, v + 1, 81, 4)
    d(peach, x - 40, v + 1, 81)
    for (let u = -37; u < 40; u += 7) d(ink, x + u, v - 10, 2, 10)
    d(ink, x - 37, v - 12, 76, 3)
    d(rose, x - 37, v - 12, 76)
  }
  d(ink, x - 22, 71, 45, 51)
  d(on ? '#f28a50' : '#39476c', x - 19, 74, 39, 43)
  disk(on ? peach : '#7186a8', x, 94, 17)
  disk(on ? cream : '#9caac3', x, 94, 9, 15)
  for (const u of [-16, -10, 9, 15]) d(ink, x + u, 71, 2, 48)
  for (const v of [77, 108]) d(ink, x - 22, v, 45, 3)
  shape(b, ink, [
    [x - 30, 72],
    [x, 44],
    [x + 31, 72],
  ])
  shape(b, teal, [
    [x - 28, 72],
    [x, 45],
    [x - 5, 72],
  ])
  path(b, peach, [
    [x - 30, 72],
    [x, 44],
    [x + 30, 72],
  ])
  d(ink, x - 31, 70, 63, 5)
  d(rose, x - 30, 70, 61)
  d(ink, x - 1, 34, 3, 13)
  disk(ink, x, 34, 3)
  wheel(b, 1138, 151, 12, brass, peach)
  if (on) glow(b, x, 94, 53, '#ffbd5621')
}

function airship(b, on, ground) {
  const { d, disk, line } = b
  const x = 1252,
    y = 84
  // The stern line stays fast while the bow line waits for its double knot.
  mast(b, 1370, 141, ground)
  line(ink, 1292, 101, 1370, 152, 2)
  line(rose, 1292, 101, 1370, 152)
  mast(b, 1236, 190, ground)
  line(ink, 1242, 136, 1236, 197, 2)
  line(brass, 1242, 136, 1236, 197)
  if (on) {
    cable(b, 1138, 151, 1210, -54, 10)
    cable(b, 1138, 152, 1210, -54, 10, peach)
    for (let i = 0; i < 2; i++) {
      disk(ink, 1151 + i * 5, 147 - i * 2, 4)
      disk(peach, 1151 + i * 5, 147 - i * 2, 3)
      disk(timber, 1151 + i * 5, 147 - i * 2, 1)
    }
  }
  shape(b, ink, [
    [1293, 70],
    [1326, 55],
    [1322, 83],
    [1328, 111],
    [1295, 96],
  ])
  shape(b, '#bd5250', [
    [1299, 72],
    [1323, 60],
    [1319, 83],
    [1324, 106],
    [1295, 94],
  ])
  for (const s of [-1, 1]) {
    line(ink, x + s * 45, y + 13, x + s * 18, y + 48, 2)
    line(ink, x + s * 20, y + 15, x + s * 12, y + 49)
  }
  disk(ink, x, y, 61, 30)
  disk('#773e53', x, y, 59, 28)
  disk('#cf6956', x, y - 5, 57, 22)
  disk('#f4ae70', x - 3, y - 11, 50, 15)
  disk('#ffdb98', x - 8, y - 17, 38, 8)
  for (const u of [-47, -29, -10, 10, 29, 47]) {
    const h = Math.round(29 * Math.sqrt(1 - (u / 60) ** 2))
    for (let j = -h; j <= h; j++) {
      const a = x + u + (1 - (j / h) ** 2) * u * 0.15
      d(j < 0 ? '#a25a53' : '#573249', a, y + j, 2)
    }
  }
  d(ink, x - 59, y, 120, 4)
  d(brass, x - 58, y + 1, 118)
  line(ink, x + 42, y, x + 75, y - 5, 3)
  d(ink, x - 24, 122, 49, 17)
  d(timber, x - 22, 124, 45, 12)
  for (let u = -18; u < 19; u += 8) d(on ? peach : '#6a7493', x + u, 125, 5, 6)
  d(rose, x - 22, 134, 45, 2)
  d(ink, x - 17, 139, 35, 3)
  d(ink, x + 24, 130, 10, 3)
  d(ink, x + 32, 124, 2, 15)
}

function land(b, f) {
  const { ground, restored } = f
  for (const [x, y, w] of [
    [105, 138, 53],
    [490, 126, 48],
    [683, 193, 30],
    [857, 121, 57],
    [1305, 155, 37],
    [1421, 120, 23],
  ])
    summit(b, f, x, y, w)
  for (const [x, y, w] of falls) waterfall(b, ground, x, y, w)
  loft(b, ground, restored)
  for (const [x, h] of [
    [39, 126],
    [377, 114],
    [607, 177],
    [754, 161],
    [969, 129],
    [1025, 160],
  ])
    mast(b, x, h, ground)
  for (const [x, y, end, v, depth] of [
    [39, 136, 104, 137, 15],
    [334, 107, 377, 122, 8],
    [491, 124, 607, 185, 24],
    [607, 186, 754, 169, 28],
    [754, 169, 856, 121, 28],
    [969, 138, 1025, 169, 13],
    [1025, 169, 1086, 175, 12],
  ]) {
    cable(b, x, y, end, v - y, depth)
    cable(b, x, y + 1, end, v - y, depth, '#8f5154')
  }
  for (const x of [
    26, 59, 269, 356, 448, 556, 604, 613, 759, 778, 815, 927, 969, 1039, 1168, 1205, 1273, 1356, 1391,
  ]) {
    b.rock(x, ground(x) + 2, 7 + (x % 5), 7 + (x % 9), [ink, plum, teal, '#90be97'])
    b.tuft(x + 6, ground(x + 6))
  }
  mooring(b, restored)
  airship(b, restored, ground)
}

const flags = [
  [334, 99],
  [607, 177],
  [969, 129],
  [1370, 141],
]
function live(b, f) {
  const { d } = b
  for (const [x, y, w] of falls) {
    if (!near(f, x)) continue
    const foot = f.ground(x + w / 2)
    for (let j = 0; j < 7; j++) {
      const u = x + ((j * 7) % w)
      d('#d3ffff', u, y + ((f.t * 40 + j * 17) % (foot - y - 12)), 1, 5)
      const a = (f.t * 1.8 + j * 0.37) % 1
      const v = x + w / 2 + (j % 2 ? 1 : -1) * a * (11 + j)
      d('#d3ffff', v, f.ground(v) - 5 - 36 * a * (1 - a), 2, 2)
    }
    for (let j = -3; j <= 3; j++) {
      const u = x + w / 2 + j * 4
      d('#c7ffff', u - 2, f.ground(u) - 5 + Math.sin(f.t * 6 + j), 5, 3)
    }
  }
  for (const [x, y] of flags) if (near(f, x)) pennant(b, x + 2, y, f.t + x)
  if (!f.restored || !near(f, 1120, 130)) return
  const turn = Math.cos(f.t * 1.3)
  for (let j = 0; j < Math.abs(turn) * 124; j += 4) {
    const h = 4 + Math.round(j * 0.076)
    d(j < 60 ? '#ffdb8733' : '#ffdb871c', 1120 + Math.sign(turn) * j, 94 - h, 4, h * 2)
  }
  d(cream, 1119 + 10 * turn, 86, 3, 16)
}
export const cloud = { back, land, live }
