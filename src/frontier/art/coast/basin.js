import { cream, ink, peach, plum, red, rose, violet } from '../../../brush.js'
import { brass, dark, glass, foundation, glow, rim, spark, timber } from './details.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const fire = '#ff937d'
const ash = '#363551'
const scar = '#6e445e'

export function cirque({ d, rnd }, f) {
  const ranges = f.night ? ['#3f4265', '#2b3155', '#1c2548'] : ['#a66076', '#6d4b6c', '#423957']
  for (let j = 0; j < 3; j++) {
    for (let x = 0; x < f.W; x++) {
      const r = x + j * 151
      const top = R(129 + j * 30 + S(r * 0.018) * 25 + S(r * 0.046) * 6 + S(r * 0.095) * 3 - rnd() * 3)
      d(ranges[j], x, top, 1, f.H - top)
      if (f.season === 'winter' && top < 130) d('#dfd8e6a8', x, top, 1, rnd() * 5)
      if (rnd() < 0.19) d('#dac1e01d', x, top, 1, 1 + rnd() * 12)
      if (j === 2 && rnd() < 0.1) d(ranges[j], x, top - rnd() * 22, 2, 25)
    }
  }
  // Outcrops formed by the impact point towards the basin center.
  for (const [x, y, h, lean] of [
    [57, 233, 63, -31],
    [156, 227, 33, -14],
    [315, 224, 76, -21],
    [399, 219, 45, -7],
    [551, 248, 71, 19],
    [812, 209, 59, 31],
    [1053, 207, 58, 26],
    [1308, 216, 100, 32],
  ]) {
    d('#252443', x - 26, y - 1, 53, f.H - y + 1)
    d('#413756', x - 26, y - 1, 21, f.H - y + 1)
    for (let i = 0; i < h; i++) {
      const half = R(4 + Math.sqrt(i / h) * 23)
      const left = x + lean * (1 - i / h) - half
      d('#252443', left, y - h + i, 2 * half)
      d('#413756', left, y - h + i, half * 0.8)
      if (i < 8 || rnd() < 0.25) d('#85576e', left, y - h + i, rnd() * 3)
    }
  }
}

function impact(b, x, y) {
  const { d, disk, rnd, line } = b
  // The ellipse disappears behind the walkable rim. A second, fainter
  // ellipse holds still under the tilted stone as a broken reflection.
  for (const [rx, ry, color] of [
    [230, 36, ink],
    [218, 32, scar],
    [208, 31, dark],
    [194, 28, '#94485f'],
    [181, 26, '#e66e68'],
    [173, 24, '#65395c'],
    [168, 22, '#322944'],
  ])
    disk(color, x, y, rx, ry)
  for (let j = 0; j < 104; j++) {
    const a = rnd() * Math.PI * 2
    d(j % 2 ? '#d68173' : violet, x + 188 * C(a) - 6, y + 29 * S(a), 3 + rnd() * 19)
  }
  for (let j = 0; j < 53; j++) d('#f6838a45', x + rnd() * 59 - 31, y + 3 + rnd() * 17, 4 + rnd() * 24)
  glow(b, x, y - 35, 90, '#f15784')
  const seams = [
    [0, -16],
    [-22, -35],
    [-7, -43],
    [-23, -61],
    [-17, -74],
    [-26, -92],
  ]
  // Angular cross-sections preserve a jagged silhouette at pixel resolution.
  for (let j = 0; j < 93; j++) {
    const axis = x - R((j / 92) ** 1.6 * 31)
    const half = R(3 + Math.min(38, 14 + j * 0.48, (93 - j) * 0.64) + S(j * 0.21) * 2)
    const top = y - j
    d(ink, axis - half - 1, top, 2 * half + 3)
    d('#52304f', axis - half + 1, top, half * 2 - 1)
    d('#79365a', axis - half + 2, top, half * 0.68)
    d('#af4e67', axis - half + 2, top, half * 0.31)
    d('#fb836c', axis - half + 1, top, 2)
    if (j % 3 === 0) d('#c76b7a', axis + half - 1, top, 1, 2)
    if (rnd() < 0.66) d('#261e3d', axis + R((rnd() * 2 - 1) * half * 0.8), top, 1 + rnd() * 2)
  }
  // Ejecta overlaps the stone at the impact point, with molten edges.
  for (const [dx, w, h] of [
    [-36, 15, 7],
    [-18, 11, 14],
    [6, 19, 6],
    [31, 13, 10],
  ]) {
    b.rock(x + dx, y + 3, w, h, [ink, dark, scar, fire])
  }
  for (let i = 1; i < seams.length; i++) {
    const [u, v] = seams[i - 1],
      [a, z] = seams[i]
    line('#cd5866', x + u - 1, y + v, x + a - 1, y + z, 3)
    line(peach, x + u, y + v + 1, x + a, y + z + 1)
    if (i % 2 === 0) line(fire, x + u, y + v, x + u + 13, y + v - 7)
  }
  for (const [u, v] of [
    [10, -35],
    [8, -50],
    [-38, -56],
    [-27, -19],
    [-12, -79],
  ]) {
    disk(ink, x + u, y + v, 4, 3)
    d('#bd5765', x + u - 2, y + v + 1, 4)
  }
}

function armillary(b, x, y, r, lit) {
  const { d, disk, line } = b
  line(ink, x - r * 0.65, y + r, x + r * 0.44, y - r, 4)
  line(brass, x - r * 0.65, y + r, x + r * 0.44, y - r)
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 230; i++) {
      const a = (i * Math.PI * 2) / 230
      const u = r * C(a),
        v = r * S(a)
      const bx = x + (j === 1 ? u * 0.52 + v * 0.2 : u)
      const by = y + (j === 2 ? v * 0.34 - u * 0.4 : v)
      d(timber, bx - 1, by - 1, 3, 3)
      d(i > 110 ? peach : brass, bx, by)
    }
  }
  disk(ink, x, y, 7)
  disk(lit ? peach : violet, x, y, 5)
  if (lit) {
    spark(b, x, y)
    glow(b, x, y, 19)
  }
}

function scope(b, x, y, lit) {
  const { d, disk } = b
  // Fixed, stepped barrel pitches up to the left. Draw bands perpendicular
  // to the tube so its silhouette stays crisp on the pixel grid.
  for (let i = 0; i < 104; i++) {
    const ring = i < 7 || i > 91 || i % 26 < 5
    const half = (i < 28 ? 9 : i < 60 ? 12 : 15) + (ring ? 3 : 0)
    for (let j = -half; j <= half; j++) {
      const bx = x - i - j * 0.65,
        by = y - i * 0.65 + j
      const metal = j < -half + 3 ? peach : j < 0 ? brass : red
      const enamel = j < -half + 4 ? '#6e9e96' : j < 0 ? '#3a6572' : '#2a374e'
      d(Math.abs(j) === half ? ink : ring ? metal : enamel, bx, by, 2, 2)
    }
  }
  disk(ink, x, y, 14)
  disk(rose, x, y, 11)
  disk(timber, x, y, 8)
  disk(peach, x, y, 4)
  if (lit) {
    b.line(glass, x - 115, y - 51, x - 94, y - 84, 3)
    glow(b, x - 103, y - 66, 35, '#6ffeea')
  }
}

function observatory(b, f) {
  const { d, disk, line } = b
  const x = 1120,
    y = f.ground(x)
  for (const s of [-1, 1]) {
    const bx = x + s * 93
    d(ink, bx - 26, y - 48, 53, 67)
    d(plum, bx - 24, y - 45, 49, 61)
    for (let i = -1; i <= 1; i++) d(dark, bx + i * 14 - 4, y - 34, 9, 43)
    rim(b, bx, y - 47, 28)
    d(ink, bx - 7, y - 57, 15, 11)
    d(brass, bx - 4, y - 56, 9, 9)
    armillary(b, bx, y - 74, 22, f.restored)
  }
  d(ink, x - 74, y - 87, 149, 95)
  d(plum, x - 70, y - 86, 141, 92)
  for (let i = -3; i <= 3; i++) {
    const bx = x + i * 20
    const by = y - 54
    disk(ink, bx, by, 8, 11)
    d(ink, bx - 8, by, 17, 58)
    d(violet, bx - 10, by - 17, 3, 76)
    d(rose, bx - 9, by - 17, 1, 76)
    d(brass, bx - 12, by - 18, 7, 5)
    if (i === 0) continue
    const lit = f.restored || i === -2
    disk(lit ? peach : violet, bx, by, 5, 8)
    d(lit ? '#dd7959' : '#424565', bx - 5, by, 11, 26)
    d(lit ? peach : violet, bx - 4, by, 9, 19)
    d(ink, bx, by - 8, 1, 34)
    d(ink, bx - 6, by + 8, 13)
    if (lit) glow(b, bx, by, 16)
  }
  for (let j = 0; j < 72; j++) {
    const w = R(71 * Math.sqrt(1 - ((71 - j) / 71) ** 2))
    const top = y - 158 + j
    d(ink, x - w - 2, top, 2 * w + 5)
    d('#26354f', x - w, top, 2 * w + 1)
    d('#32606c', x - w + 1, top, w * 1.15)
    d('#50827e', x - w + 1, top, w * 0.51)
    for (const k of [-0.95, -0.7, -0.4, 0, 0.4, 0.7, 0.95]) {
      d(ink, x + w * k - 2, top, 4)
      d(k < 0 ? brass : '#864c54', x + w * k - 1, top, 2)
      if (k < 0) d(peach, x + w * k - 1, top)
    }
    if (j % 14 === 0) d('#131c3b69', x - w, top, 2 * w + 1, 1)
  }
  rim(b, x, y - 87, 79)
  rim(b, x, y - 78, 74)
  rim(b, x, y - 158, 14)
  line(ink, x, y - 156, x, y - 175, 3)
  disk(brass, x + 1, y - 177, 3)
  d(dark, x - 30, y - 144, 31, 58)
  scope(b, x - 15, y - 109, f.restored)
}

export function crater(b, f) {
  const { ground } = f
  // Cool, fractured basalt carries the near lip of the crater down to the trail.
  for (let x = 475; x <= 935; x++) {
    const bottom = R(ground(x))
    b.d(x % 17 < 2 ? ink : dark, x, 222, 1, bottom - 221)
    if (x % 23 === 0) b.d(scar, x, 230, 1, (bottom - 230) * 0.76)
  }
  impact(b, 705, 222)
  for (const x of [
    18, 45, 76, 181, 244, 317, 373, 410, 451, 528, 606, 665, 771, 791, 867, 912, 970, 1261, 1308, 1374,
    1421,
  ]) {
    const y = ground(x)
    const height = 16 + b.rnd() * 37
    const radius = 15 + b.rnd() * 31
    foundation(b, ground, x, Math.round(radius), y + 4)
    b.rock(x, y + 5, radius, height, [ink, dark, ash, scar])
    if (height > 34) b.line('#dc6c72', x - 10, y - height + 6, x - 3, y - height + 14)
  }
  for (const [x, h, r] of [
    [119, 55, 35],
    [278, 45, 21],
    [473, 46, 24],
    [1314, 61, 31],
  ]) {
    const y = ground(x)
    foundation(b, ground, x, 23, y - 4)
    for (let j = 0; j < 3; j++) rim(b, x, y - j * 6 - 4, 22 - j * 4)
    b.d(dark, x - 5, y - h, 11, h - 16)
    b.d(rose, x - 4, y - h, 2, h - 16)
    armillary(b, x, y - h, r, f.restored)
  }
  observatory(b, f)
}

export function starshine(b, f) {
  const { ox, t, W } = f
  for (let i = 0; i < 38; i++) {
    const dx = 705 - ox + ((i * 83) % 226) - 114
    if (dx < 0 || dx > W) continue
    const a = (t * 0.16 + i * 0.173) % 1
    const x = dx + S(i + t * 0.7) * 13
    const y = 225 - a * (56 + ((i * 23) % 112))
    b.d(a > 0.66 ? '#f3b2c277' : fire, x, y, 1, 2)
    if (i % 8 === 0 && a < 0.5) spark(b, x, y)
  }
  const x = 1002 - ox,
    y = f.ground(1120) - 176
  if (f.restored && x > -20 && x < W + 128) {
    for (let j = 0; j < 100; j += 2) {
      const cy = y - j * 0.65
      b.d('#8ffdf82f', x - j - 1, cy - 10 - j * 0.07, 2, 19 + j * 0.14)
      b.d('#fafff939', x - j - 1, cy - 2, 2, 4)
    }
    spark(b, x + 3 * S(t * 2), y, cream)
  }
}
