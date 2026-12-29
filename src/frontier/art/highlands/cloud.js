import { ink, plum, rose, peach, cream } from '../../../art/brush.js'
import { updraft } from '../../travel.js'
import { cable, glow, near, path, pennant, shape, wheel } from './marks.js'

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
  const { d } = b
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
  // Narrow basalt pinnacles rise out of the fog.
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

// A spring emerges from a joint below the cap rock. Its pool fills the
// saddle to a single horizontal waterline where it meets both banks.
const spring = { x: 837, y: 168, width: 12, level: 248 }

function waterfall(b, ground) {
  const { d, rnd, disk } = b
  const { x, y, width, level } = spring
  const center = x + width / 2
  disk(ink, center - 6, y - 3, 19, 9)
  disk('#295062', center - 6, y - 1, 16, 5)
  d('#5496a5', x - 13, y - 3, width + 16, 4)
  d('#8de2e4', x - 9, y - 3, width + 9)
  for (let i = -1; i <= width; i++) {
    const color = i < 0 || i === width ? '#376383' : i % 4 ? '#61afbf' : '#5192ac'
    d(color, x + i, y, 1, level - y)
    d('#cefafa', x + i, y, 1, 2 + rnd() * 5)
    for (let j = 9; j < level - y - 15; j += 19)
      d(rnd() < 0.4 ? '#cbffff' : '#90dfde', x + i, y + j + rnd() * 8, 1, 3 + rnd() * 7)
  }
  for (let u = 765; u <= 952; u++) {
    const depth = Math.round(ground(u)) - level
    if (depth <= 0) continue
    d('#28516c', u, level, 1, depth + 1)
    d('#5996a7', u, level, 1, Math.min(depth, 2 + rnd() * 4))
    d('#90dfde', u, level)
    if (depth > 8 && rnd() < 0.35) d('#6cb7be', u, level + rnd() * (depth - 5), 3 + rnd() * 6)
  }
  for (const u of [0, 5, width - 1]) {
    disk('#89e1ea75', x + u, level, 9, 5)
    disk('#d7ffff83', x + u, level, 6, 4)
  }
  for (const u of [786, 799, 874, 890, 903])
    b.rock(u, ground(u) + 4, 11, 18 + rnd() * 9, [ink, plum, '#476482', '#87bfcb'])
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
    [58, 141, 54],
    [116, 173, 29],
    [265, 151, 40],
    [654, 209, 31],
    [853, 112, 66],
    [906, 152, 39],
    [1421, 120, 33],
  ])
    summit(b, f, x, y, w)
  waterfall(b, ground)
  for (const [x, h] of [
    [145, 72],
    [172, 54],
    [242, 83],
    [333, 37],
    [482, 46],
    [574, 43],
    [681, 56],
    [964, 103],
    [983, 84],
    [1033, 45],
    [1190, 48],
    [1282, 74],
    [1388, 101],
  ]) {
    b.pine(x, ground(x) + 2, h, '#242640', '#45616b')
  }
  for (const x of [26, 59, 269, 356, 448, 604, 759, 927, 969, 1039, 1205, 1273, 1356, 1391]) {
    b.rock(x, ground(x) + 2, 7 + (x % 5), 7 + (x % 9), [ink, plum, teal, '#90be97'])
    b.tuft(x + 6, ground(x + 6))
  }
  mooring(b, restored)
  airship(b, restored, ground)
}

// Seed heads lift off the two islands and drift up the glider's stretch
// of warm air. The bent stems still point the way in a paused picture.
function seeds({ d }, f) {
  const { left, right } = updraft
  for (let i = 0; i < 9; i++) {
    const centre = left + ((i + 0.5) * (right - left)) / 9
    if (!near(f, centre, 23)) continue
    const rise = (f.t * (0.19 + (i % 3) * 0.023) + i * 0.618) % 1
    const start = Math.min(f.ground(centre) - 15, 205 - 6 * i)
    const y = start - rise * (start - 80 + 4 * i)
    const a = 7 * rise + 2 * i
    const x = centre + Math.sin(a) * 13
    const color = rise < 0.08 || rise > 0.9 ? '#e6fffa6b' : '#e6ffface'
    for (let j = 0; j < 10; j++) {
      const u = centre + Math.sin(a - j * 0.075) * 13
      d(j < 5 ? '#d5fff566' : '#d5fff52e', u, y + j + 4)
    }
    d(color, x, y, 1, 4)
    d(color, x - 3, y - 2, 2)
    d(color, x + 2, y - 2, 2)
    d(color, x - 1, y - 1, 3)
    d('#ffe0a3', x, y + 3, 2, 2)
  }
}

// Streamers belong to the two summits and the launch rail. Their
// increasing lift gives the path, even before the first flight.
function streamers({ d, line }, f) {
  for (const [i, [x, y, rise]] of [
    [448, 190, 3],
    [631, 209, 14],
    [880, 112, 9],
  ].entries()) {
    if (!near(f, x, 40)) continue
    const top = y - 21
    d(ink, x - 1, top, 3, 23)
    d('#c48254', x, top, 1, 22)
    line(peach, x, y - 8, x + 4, y + 1)
    d(ink, x - 2, top - 2, 5, 4)
    d(peach, x - 1, top - 1, 3, 2)
    for (let k = 1; k <= 25; k++) {
      const v = top + 4 - (rise * k) / 25 + Math.sin(k * 0.28 - f.t * 4) * k * 0.088
      const h = 6 - Math.floor(k * 0.16)
      if (i === 2 && k % 4 === 3 && k > 15) continue
      d(ink, x + k, v - 1, 1, h + 2)
      d(f.lights?.[i] ? '#7fdcc4' : '#b65347', x + k, v, 1, h)
      d(k < 6 ? cream : peach, x + k, v)
    }
  }
}

function live(b, f) {
  streamers(b, f)
  seeds(b, f)
  const { d } = b
  const { x, y, width, level } = spring
  if (near(f, x)) {
    for (let j = 0; j < 7; j++) {
      const u = x + ((j * 7) % width)
      const drop = (f.t * 0.94 + j / 7) % 1
      d('#d3ffff', u, y + drop ** 2 * (level - y - 5), 1, 2 + drop * 3)
      const a = (f.t * 1.8 + j * 0.37) % 1
      const v = x + width / 2 + (j % 2 ? 1 : -1) * a * (11 + j)
      d('#d3ffff', v, level - 36 * a * (1 - a), 2, 2)
    }
    for (let j = -3; j <= 3; j++) {
      const u = x + width / 2 + j * 4
      d('#c7ffff', u - 2, level + Math.sin(f.t * 6 + j), 5, 3)
    }
  }
  if (near(f, 1370)) pennant(b, 1372, 141, f.t)
  if (!f.restored || !near(f, 1120, 130)) return
  const turn = Math.cos(f.t * 1.3)
  for (let j = 0; j < Math.abs(turn) * 124; j += 4) {
    const h = 4 + Math.round(j * 0.076)
    d(j < 60 ? '#ffdb8733' : '#ffdb871c', 1120 + Math.sign(turn) * j, 94 - h, 4, h * 2)
  }
  d(cream, 1119 + 10 * turn, 86, 3, 16)
}
export const cloud = { back, land, live }
