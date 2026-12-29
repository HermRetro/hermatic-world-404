import { ink, violet } from '../../../art/brush.js'
import { glass, foundation, glow, spark, shape, brass } from './details.js'
import { headlands } from './quay.js'

const tide = 145
const shadow = '#14263e',
  wall = '#254061',
  face = '#38627a',
  edge = '#64949b'
const R = Math.round
const S = Math.sin

export function skyline(b, f) {
  const { d, rnd } = b

  headlands(b, f, tide, [
    [62, 53, 222, 0],
    [444, 32, 132, 0],
    [795, 47, 204, 0],
    [1263, 65, 278, 0],
    [157, 26, 195, 1],
    [886, 19, 127, 1],
  ])
  // Two surviving bays of the drowned causeway. Both ends trail into the water.
  const stone = f.night ? '#1e2b50' : '#383657'
  for (const x of [388, 492]) {
    for (let j = -52; j <= 52; j++) {
      const h = R(7 + 41 * (1 - Math.sqrt(1 - (j / 52) ** 2)))
      d(stone, x + j, 120, 1, h)
      d('#242744', x + j, 120 + h, 1, 4)
    }
    for (const u of [x - 52, x + 52]) d(stone, u - 6, 141, 13, f.H - 141)
    d('#665475', x - 52, 120, 104, 2)
  }
  d(f.night ? '#103049a9' : '#285371bb', 0, tide, f.W, f.H - tide)
  for (let j = 1; j < 6; j++) d('#10274324', 0, tide + j * 13, f.W, f.H - tide - j * 13)
  for (let x = 0; x < f.W; x += 47 + R(rnd() * 110)) {
    const length = 35 + rnd() * 128
    const width = 4 + rnd() * 27
    for (let j = 0; j < length; j++) {
      const left = x - j * 0.36
      d('#85efde12', left, tide + j, width + j * 0.09)
      d('#c8f5e111', left + width + 7, tide + j, 3)
    }
  }
  for (let j = 0; j < 440; j++) d('#7de7dc59', rnd() * f.W, tide + rnd() * 107, 1 + rnd() * 1.35)
}

function buttress({ d, rnd }, x, y, h, w) {
  for (let j = 0; j < h; j += 9) {
    const a = x - w,
      b = y - j - 9
    d(ink, a, b, 2 * w, 11)
    d(wall, a + 1, b + 1, 2 * w - 2, 8)
    d(face, a + 1, b + 1, w, 7)
    d(edge, a + 1, b + 1, 2, 7)
    d('#568296', a + 3 + rnd() * 3, b + 2, rnd() * 4)
  }
  for (const j of [0, h]) {
    d(ink, x - w - 4, y - j - 3, 2 * w + 8, 9)
    d(face, x - w - 3, y - j - 2, 2 * w + 6, 4)
    d(edge, x - w - 3, y - j - 2, 2 * w + 5)
  }
}

function weeds({ d, rnd }, x, y, len) {
  const lean = rnd() * 3
  d('#1d4656', x - 2, y - 1, 5, 2)
  for (let j = 0; j < len; j++) {
    const left = x + S(lean + j * 0.21) * 2
    d('#1d4656', left, y + j, 2)
    if (j % 4 === 0) {
      const sign = j % 8 === 0 ? 1 : -1
      d('#288283', left + sign * 2, y + j, 3, 2)
      d('#5acbad', left + sign * 2, y + j + 1, 2)
    }
  }
}

// The two sides of a lancet meet at a point. Leave the central opening
// untouched so the water and distant skyline show through.
function span(b, x, base, w, h, broken = false) {
  const { d, rnd } = b
  for (let j = -w; j <= w; j++) {
    if (broken && j > -17 && j < 8) continue
    const u = Math.abs(j) / w
    const y = R(base - h * Math.sqrt(1 - u * 0.64 - u * u * 0.36))
    const depth = R(11 + u * 6)
    d(ink, x + j, y, 1, depth + 3)
    d(j % 11 === 0 ? shadow : wall, x + j, y + 1, 1, depth - 1)
    d(face, x + j, y + 1, 1, 4)
    d(edge, x + j, y)
    d('#8f6479', x + j, y + 3)
    if (j % 13 === 0 && u < 0.9) {
      d(shadow, x + j - 1, y - 4, 3, 5)
      b.disk(edge, x + j, y - 4, 1)
    }
    if (rnd() < 0.06) weeds(b, x + j, y + depth, 4 + rnd() * 25)
  }
  if (!broken) {
    d(ink, x - 6, base - h - 6, 13, 23)
    d(face, x - 5, base - h - 5, 11, 21)
    d(edge, x - 4, base - h - 3, 9, 2)
    spark(b, x, base - h + 6, glass)
  }
}

function lancet({ d }, x, base, width, h, lit) {
  for (let i = -width; i <= width; i++) {
    const height = h - R((Math.abs(i) / width) ** 1.5 * h * 0.43)
    d(ink, x + i, base - height, 1, height)
    if (Math.abs(i) < width - 1) {
      d(lit ? '#52bcbf' : '#24415d', x + i, base - height + 3, 1, height - 5)
      d(lit ? '#c1ffdc' : face, x + i, base - height + 3, 1, 6)
    }
  }
  d(shadow, x - 1, base - h + 4, 2, h - 5)
  d(shadow, x - width, base - h * 0.58, 2 * width)
}

function finial(b, x, y, h) {
  const { d, line, disk } = b
  shape(b, ink, x, y, [-14, 0, -5, -16, 0, -h, 6, -15, 14, 0])
  shape(b, violet, x, y, [-12, 0, -4, -15, 0, -h + 4, 0, 0])
  line('#b78889', x, y - h - 5, x, y - 1)
  d(ink, x - 15, y - 2, 31, 6)
  d('#ab7881', x - 14, y - 2, 29)
  disk(brass, x, y - h - 4, 2)
}

function bellTower(b, f) {
  const { d, disk, line } = b
  const x = 1120,
    y = f.ground(x),
    lit = f.restored
  for (const side of [-1, 1]) {
    const u = x + side * 73
    foundation(b, f.ground, u, 31, y - 15)
    d(shadow, u - 29, y - 79, 59, 75)
    for (let j = -1; j <= 1; j++) lancet(b, u + j * 17, y - 21, 8, 50, lit)
    buttress(b, u + side * 22, y + 14, 115, 8)
    finial(b, u + side * 22, y - 101, 29)
    line(ink, u + side * 22, y - 79, x + side * 38, y - 112, 6)
    line(edge, u + side * 22, y - 80, x + side * 38, y - 113, 2)
    weeds(b, u, y - 79, 37)
  }
  d(ink, x - 52, y - 149, 105, 153)
  d(shadow, x - 51, y - 147, 103, 150)
  for (let j = 0; j < 18; j++) {
    for (let i = 0; i < 5; i++) d('#1f3958', x - 49 + i * 19 + (j % 2) * 7, y - 145 + j * 8, 18, 7)
  }
  // The pearl sits below a copper shell fan with nine radial ribs.
  disk(ink, x, y - 132, 46, 52)
  disk('#25445d', x, y - 132, 44, 50)
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.35,
      u = x + S(a) * 39,
      v = y - 133 - Math.cos(a) * 44
    line(ink, x, y - 114, u, v, 4)
    line(i < 0 ? '#c58176' : '#825773', x, y - 114, u, v, 2)
    disk(ink, u, v, 4)
    disk(lit ? glass : edge, u, v, 2)
  }
  finial(b, x, y - 177, 20)
  for (const sign of [-1, 1]) {
    const u = x + sign * 47
    buttress(b, u, y + 4, 138, 11)
    d(ink, u - 10, y - 158, 21, 31)
    lancet(b, u, y - 133, 8, 31, lit)
    finial(b, u, y - 158, 36)
    lancet(b, x + sign * 20, y - 100, 8, 30, lit)
    lancet(b, x + sign * 27, y - 6, 6, 27, lit)
    weeds(b, u - 4, y - 91, 48)
    for (let j = 0; j < 6; j++) d('#916278', u - 11, y - 128 + j * 16, 22, 2)
  }
  lancet(b, x, y - 99, 11, 48, lit)
  d(ink, x - 60, y - 100, 121, 7)
  d('#97677b', x - 59, y - 99, 119, 3)
  d('#e7ac91', x - 59, y - 99, 59)
  const cy = y - 61
  for (const [r, c] of [
    [30, ink],
    [29, '#9c7783'],
    [28, face],
    [26, shadow],
    [24, wall],
    [20, ink],
  ])
    disk(c, x, cy, r)
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6
    const dx = Math.cos(angle),
      dy = S(angle)
    const a = x + dx * 16,
      h = cy + dy * 16
    line(lit ? glass : edge, a, h, x + dx * 10, cy + dy * 10, 2)
    disk(lit ? '#71ddcc' : face, a, h, 4)
    disk(lit ? '#367fa0' : shadow, a, h, 2)
    line(lit ? glass : edge, x + dx * 22, cy + dy * 22, x + dx * 26, cy + dy * 26)
  }
  disk(lit ? '#64cfda' : wall, x, cy, 10)
  if (lit) {
    disk('#b2fff0', x - 2, cy - 2, 7)
    disk('#f7fff1', x - 4, cy - 4, 3)
    glow(b, x, cy, 46, '#65ebec')
  }
  lancet(b, x, y, 11, 29, lit)
}

function coral(b, x, y) {
  const { line, disk } = b
  const width = x % 2 ? 1 : -0.63,
    height = 0.5 + (x % 7) * 0.1
  for (const [u, v, a, h] of [
    [0, 0, -3, -18],
    [-3, -18, 2, -29],
    [2, -29, 1, -36],
    [-2, -14, -13, -17],
    [-13, -17, -15, -28],
    [-1, -9, 11, -18],
    [11, -18, 13, -28],
    [11, -18, 19, -23],
    [-14, -21, -21, -25],
    [1, -29, 8, -34],
  ]) {
    line('#572f52', x + u * width - 1, y + v * height, x + a * width - 1, y + h * height, 4)
    line('#b96076', x + u * width, y + v * height, x + a * width, y + h * height, 2)
    disk('#f6a88c', x + a * width, y + h * height, 1)
  }
}

export function cathedral(b, f) {
  const { d, rock, rnd } = b
  // Match each arch's springing line to a capital. The column below
  // terminates in solid stone even on the deepest part of the seabed.
  for (const [x, cap, w] of [
    [204, 166, 12],
    [382, 166, 12],
    [475, 201, 14],
    [953, 193, 14],
    [1284, 174, 13],
    [1424, 174, 15],
  ]) {
    const base = Math.round(f.ground(x)) + 11
    buttress(b, x, base, base - cap, w)
    weeds(b, x - 8, cap + 4, 25)
  }
  span(b, 293, 166, 89, 64)
  span(b, 1354, 174, 70, 45, true)
  // A fallen section of fluted column lies partly buried on the slope.
  shape(b, shadow, 420, 240, [-14, -48, 8, -53, 52, 12, 20, 12])
  for (let j = 0; j < 4; j++) b.line(j % 2 ? face : wall, 409 + j * 5, 192 - j, 442 + j * 6, 248, 4)
  b.line(ink, 399, 194, 431, 183, 6)
  b.line(edge, 400, 194, 430, 183, 2)
  for (const x of [22, 173, 245, 361, 442, 490, 666, 920, 1001, 1196, 1230, 1383]) {
    const y = f.ground(x)
    const radius = 8 + rnd() * 21
    foundation(b, f.ground, x, Math.round(radius), y + 3)
    rock(x, y + 4, radius, 7 + rnd() * 26, [ink, shadow, wall, face])
    for (let j = 0; j < 6; j++) {
      const bx = x + rnd() * 28 - 14
      const stem = f.ground(bx)
      const height = 4 + rnd() * 28
      for (let k = 0; k < height; k++) {
        d(j % 2 ? '#318481' : '#1e5c66', bx + 2 * S(k * 0.25 + j), stem - k, 2)
        if (k > height - 2) d(j % 2 ? glass : '#69b5a2', bx + 2 * S(k * 0.25 + j), stem - k)
      }
    }
  }
  // Kelp forests occupy the sheltered hollows between the masonry.
  for (const x of [13, 153, 187, 516, 647, 804, 1215, 1241, 1405]) {
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 6 + R(rnd() * 5)
      const lean = rnd() * 0.24 - 0.12
      const height = R((f.ground(u) - tide - 8) * (0.42 + rnd() * 0.55))
      for (let j = 0; j < height; j++) {
        const stem = u + j * (lean + S(j / 12 + i) * 0.06)
        const y = f.ground(u) - j
        d('#1d555e', stem, y, 2)
        if (j % 9 === 0) {
          const side = j % 18 ? 1 : -1
          b.line('#26716c', stem, y, stem + side * 5, y - 6, 3)
          b.line('#62b091', stem, y, stem + side * 5, y - 6)
        }
      }
    }
  }
  for (const x of [70, 392, 463, 536, 774, 1187, 1350]) {
    const y = f.ground(x)
    for (let j = 0; j < 3; j++) {
      const a = x + j * 4,
        top = y - 6 - R(rnd() * 11)
      b.line('#7fbfbc', a, f.ground(a), a - 1, top)
      b.disk('#47869a', a - 1, top, 5, 2)
      b.disk(glass, a - 1, top - 1, 3, 1)
    }
    glow(b, x + 3, y - 10, 18, '#74efdb')
  }
  foundation(b, f.ground, 1120, 47, f.ground(1120) - 1)
  bellTower(b, f)
  for (const x of [54, 246, 394, 510, 674, 923, 1251, 1381]) coral(b, x, f.ground(x) + 3)
  for (const x of [385, 475, 953, 1284]) {
    const y = f.ground(x) - 44
    for (const s of [-1, 1]) weeds(b, x + s * 7, y, 36)
  }
  d('#10496042', 0, tide, f.W, f.H - tide)
  for (let j = 0; j < 5; j++) {
    d('#98e4de14', 0, tide + j * 2, f.W)
    for (let i = 0; i < 100; i++)
      d('#b6fce87a', rnd() * f.W, tide + j * 2 + R(rnd() * 3), 1 + rnd() * (26 - j * 4))
  }
}

export function bubbles({ d, disk }, f) {
  const { ox, t, W } = f
  // A plume from the bell tower breaks the surface in five rings.
  // The three diameters repeat the frieze on the arches below.
  if (f.restored && ox < 1150 && ox + W > 1090) {
    for (const [i, r] of [7, 5, 3, 5, 7].entries()) {
      const p = (t * 0.14 + (5 - i) / 5) % 1
      const u = 1120 - ox + 14 * S(p * 11),
        h = 160 - p * 119
      disk('#a7fcea29', u, h, r + 3)
      disk('#ceffffbc', u, h, r)
      disk('#467899', u, h, r - 1)
      d('#fff7c8', u - 2, h - r + 1, 3)
    }
  }
  for (const vent of [57, 207, 368, 516, 803, 1120, 1264, 1390]) {
    const x = vent - ox
    if (x < -16 || x > W + 16) continue
    const pearl = vent === 1120 && f.restored
    const base = f.ground(vent) - (pearl ? 61 : 4)
    for (let j = 0; j < (pearl ? 9 : 5); j++) {
      const a = (t * 0.25 + vent * 0.054 + j * 0.217) % 1
      const bx = x + S(a * 11 + j) * 5 + S(j) * 6
      const by = base - (base - tide) * a
      const color = pearl ? '#d4fff1' : '#86d6da99'
      if (j % 3 === 0 || pearl) {
        d(color, bx - 1, by - 2, 3)
        d(color, bx - 2, by - 1, 1, 3)
        d(color, bx - 1, by + 2, 3)
        d(color, bx + 2, by - 1, 1, 3)
        d('#d9fff9', bx - 1, by - 1)
      } else d(color, bx, by, 1, 2)
    }
  }
  for (let u = 26 * Math.floor(ox / 26); u < ox + W; u += 26)
    d('#cefff79f', u - ox, tide + S(u + t * 2) * 2, 7 + 5 * S(t + u))
  // Small shoals stay in the clear channel above the bell mechanisms.
  for (const center of [304, 544, 902, 1347]) {
    const left = center - ox + S(t * 0.58 + center) * 38
    if (left < -36 || left > W + 36) continue
    const dir = Math.cos(t * 0.58 + center) > 0 ? 1 : -1
    for (let i = 0; i < 6; i++) {
      const x = left - dir * (i % 3) * 15,
        y = tide + 14 + i * 3 + S(t * 1.8 + i) * 4
      d('#52969e', x - 4, y, 8, 3)
      d('#9ed4bb', x - 2, y, 5)
      d('#43879a', x - dir * 5 - 1, y - 1, 2, 5)
      d(shadow, x + dir * 2, y + 1)
    }
  }
}
