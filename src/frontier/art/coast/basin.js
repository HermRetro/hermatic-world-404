import { cream, ink, peach, plum, red, rose, violet } from '../../../brush.js'
import { brass, dark, glass, foundation, glow, rim, spark, timber, shape, panes } from './details.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const fire = '#ff937d'
const ash = '#363551'
const scar = '#6e445e'
const mount = 1146

// The sawtooth rim is lower on the east side where the star broke through.
const ridges = [
  [
    [-20, 144],
    [91, 79],
    [144, 103],
    [182, 92],
    [251, 136],
    [321, 118],
    [380, 71],
    [415, 89],
    [444, 61],
    [520, 128],
    [590, 149],
    [665, 115],
    [713, 134],
    [833, 167],
    [953, 114],
    [1035, 75],
    [1093, 109],
    [1191, 56],
    [1273, 122],
    [1370, 88],
    [1460, 118],
  ],
  [
    [-20, 119],
    [66, 144],
    [126, 127],
    [219, 179],
    [283, 144],
    [326, 158],
    [389, 132],
    [456, 160],
    [511, 133],
    [632, 186],
    [760, 165],
    [822, 194],
    [938, 137],
    [1055, 159],
    [1164, 113],
    [1275, 151],
    [1391, 122],
    [1460, 158],
  ],
]
export function cirque(b, f) {
  const { d, rnd } = b
  const palette = f.night
    ? [
        ['#414267', '#313758', '#706584'],
        ['#282e50', '#212746', '#514466'],
      ]
    : [
        ['#995974', '#784966', '#cf817b'],
        ['#614664', '#453856', '#995976'],
      ]
  for (const [layer, ridge] of ridges.entries()) {
    const [sun, shadow, edge] = palette[layer]
    for (let i = 1; i < ridge.length; i++) {
      const [x, y] = ridge[i - 1],
        [u, v] = ridge[i]
      const steep = v > y
      for (let j = x; j < u; j++) {
        const t = (j - x) / (u - x)
        const top = R(y + (v - y) * t + (4 * S(j / 9) + 1.6 * S(j / 3)) * S(t * Math.PI) - rnd() * 2)
        const color = steep ? shadow : sun
        d(color, j, top, 1, f.H - top)
        if (!steep && rnd() < 0.7) d(edge, j, top, 1, rnd() * 4)
        if (f.season === 'winter' && top < 113) d('#dacfea96', j, top, 1, (113 - top) * 0.21 + rnd() * 4)
      }
      if (!steep && i < ridge.length - 1) {
        shape(b, shadow, u, v + 1, [0, 0, -6, 26, -12, 20, -34, 57, -9, 36, 0, 75])
        shape(b, sun, u, v + 6, [0, 0, 7, 19, 2, 17, 0, 42])
      }
    }
  }
  const stone = f.night ? '#1b2340' : '#342e4d'
  for (let j = 0; j < f.W; j += 4) {
    const top = R(193 + S(j / 67) * 17 + S(j / 31) * 5 + rnd() * 3)
    d(stone, j, top, 4, f.H - top)
    if (j % 12 === 0) b.pine(j, top + 4, rnd() * 19 + 8, stone)
  }
  for (const [x, h, w, tilt] of [
    [18, 76, 34, -36],
    [242, 82, 40, -25],
    [294, 64, 25, -18],
    [453, 41, 33, -6],
    [822, 67, 19, 31],
    [945, 97, 41, 40],
    [1308, 103, 38, 41],
    [1351, 65, 31, 27],
  ]) {
    shape(b, stone, x, 224, [-w, 0, -w + tilt, -h + 16, tilt, -h, tilt + w, -h + 7, w, 0])
    shape(b, '#65516c', x, 224, [-w, 0, -w + tilt, -h + 16, tilt, -h, -w / 2, 0])
    b.line('#b97177', x - w + tilt, 240 - h, x + tilt, 224 - h)
  }
}

function impact(b, x, y) {
  const { d, disk, rnd, line } = b
  for (const [rx, ry, color] of [
    [230, 36, ink],
    [222, 34, scar],
    [210, 32, dark],
    [194, 28, '#94485f'],
    [181, 26, '#e66e68'],
    [173, 24, '#65395c'],
    [168, 22, '#322944'],
  ])
    disk(color, x, y, rx, ry)
  for (let j = 0; j < 109; j++) {
    const a = rnd() * Math.PI * 2
    d(j % 2 ? '#d68173' : violet, x + 188 * C(a) - 6, y + 29 * S(a), 3 + rnd() * 19)
  }
  for (let j = 0; j < 66; j++) d('#f6838a55', x + rnd() * 112 - 59, y + 3 + rnd() * 17, 4 + rnd() * 24)
  glow(b, x, y - 69, 95, '#f15784')
  // An impact split the meteor in two. A seam of incandescent glass
  // shows between the charred faces, mirrored in the shallow pool.
  for (const [c, facet] of [
    [ink, [-48, 0, -79, -45, -57, -61, -79, -123, -39, -113, -1, -88, 23, -36, 35, 0]],
    ['#ad4662', [-46, -1, -75, -45, -54, -62, -76, -120, -14, -78, 20, -29, 28, -1]],
    ['#723258', [-43, -1, -73, -43, -45, -53, -71, -112, -30, -73, 25, -1]],
    ['#442949', [-43, -1, -67, -38, -32, -46, -48, -88, -29, -78, 25, -1]],
    ['#c2616e', [-77, -121, -42, -111, -6, -87, -27, -78]],
    ['#81405c', [-5, -84, 21, -33, 7, -39, -25, -77]],
    [ink, [7, -5, 10, -50, 58, -86, 66, -52, 49, -13, 29, 0]],
    ['#723052', [11, -12, 13, -48, 56, -81, 44, -41, 24, -15]],
    ['#aa425c', [16, -48, 56, -81, 40, -61, 18, -32]],
    ['#442949', [27, -7, 50, -45, 58, -78, 62, -52, 46, -15, 38, -5]],
  ])
    shape(b, c, x, y, facet)
  for (const path of [
    [
      [-76, -120],
      [-27, -78],
      [-29, -53],
      [-7, -41],
      [3, -5],
    ],
    [
      [-29, -53],
      [-47, -66],
      [-62, -82],
    ],
    [
      [-7, -41],
      [15, -48],
      [56, -82],
    ],
    [
      [16, -47],
      [37, -48],
      [42, -59],
    ],
    [
      [-44, -2],
      [-54, -33],
      [-72, -43],
    ],
  ]) {
    for (let i = 1; i < path.length; i++) {
      const [u, v] = path[i - 1],
        [a, z] = path[i]
      line('#d45264', x + u - 1, y + v - 1, x + a - 1, y + z - 1, 4)
      line(peach, x + u, y + v, x + a, y + z)
    }
  }
  for (const [u, v] of [
    [-51, -76],
    [-34, -36],
    [-50, -43],
    [41, -31],
    [-28, -88],
    [34, -39],
    [-14, -61],
  ]) {
    disk(ink, x + u, y + v, 4, 3)
    d('#d46268', x + u - 2, y + v + 2, 4)
  }
  glow(b, x - 7, y - 41, 34, '#ff804f')
  spark(b, x - 7, y - 41)
  for (const dx of [-61, -45, -18, 9, 26, 54])
    b.rock(x + dx, y + 3, 9 + rnd() * 12, 5 + rnd() * 14, [ink, dark, scar, fire])
}

function armillary(b, x, y, r, lit) {
  const { d, disk, line } = b
  line(ink, x - r * 0.65, y + r, x + r * 0.44, y - r, 4)
  line(brass, x - r * 0.65, y + r, x + r * 0.44, y - r)
  // Trace the outline before the brass so successive points do not erase the highlight.
  const steps = R(r * 7)
  for (let j = 0; j < 3; j++) {
    for (const outline of [true, false]) {
      for (let i = 0; i < steps; i++) {
        const a = (i * Math.PI * 2) / steps
        const u = r * C(a),
          v = r * S(a)
        const bx = x + (j === 1 ? u * 0.52 + v * 0.2 : u)
        const by = y + (j === 2 ? v * 0.34 - u * 0.4 : v)
        if (outline) d(timber, bx - 1, by - 1, 3, 3)
        else d(i > steps / 2 ? brass : rose, bx, by)
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    d(peach, x + r * C(a), y + r * S(a), 2, 2)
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
  // Pivot the tube up from its service cradle when the lens is fitted.
  const slope = lit ? 0.65 : 0.18
  for (let i = 0; i < 104; i++) {
    const ring = i < 7 || i > 91 || i % 26 < 5
    const half = (i < 28 ? 9 : i < 60 ? 12 : 15) + (ring ? 3 : 0)
    for (let j = -half; j <= half; j++) {
      const bx = x - i - j * slope,
        by = y - i * slope + j
      const metal = j < -half + 3 ? peach : j < 0 ? brass : red
      const enamel = j < -half + 4 ? '#6e9e96' : j < 0 ? '#3a6572' : '#2a374e'
      d(Math.abs(j) === half ? ink : ring ? metal : enamel, bx, by, 2, 2)
    }
  }

  b.line(ink, x - 23, y - 23 * slope - 15, x - 65, y - 65 * slope - 20, 5)
  b.line(brass, x - 23, y - 23 * slope - 15, x - 65, y - 65 * slope - 20, 2)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    disk(brass, x + 15 * C(a), y + 15 * S(a), 3)
    if (lit) d(cream, x - 101 - (i - 6) * slope * 2, y - 101 * slope + (i - 6) * 2)
  }
  disk(ink, x, y, 14)
  disk(rose, x, y, 11)
  disk(timber, x, y, 8)
  disk(peach, x, y, 4)
  if (lit) {
    b.line(glass, x - 115, y - 51, x - 94, y - 84, 3)
    glow(b, x - 103, y - 66, 35, '#6ffeea')
    for (let j = 0; j < 100; j++) {
      const cy = y - 67 - j * slope
      d('#8ffdf82f', x - 103 - j, cy - 14 - j * 0.05, 1, 28 + j * 0.1)
      d('#fafff939', x - 103 - j, cy - 2, 1, 4)
    }
  }
}

function observatory(b, f) {
  const { d, disk, line } = b
  const x = 1120,
    y = f.ground(x)

  // Outbuildings share a copper service rail around the drum.
  for (const sign of [-1, 1]) {
    const u = x + sign * 96
    d(ink, u - 31, y - 47, 63, 70)
    for (let j = 0; j < 9; j++) d(j % 2 ? '#553550' : '#684056', u - 29, y - 45 + j * 6, 59, 5)
    for (const v of [-14, 12]) panes(b, u + v - 8, y - 36, 15, 19, f.restored)
    rim(b, u, y - 49, 33)
    for (let j = -29; j <= 30; j += 6) d(ink, u + j, y - 62, 2, 14)
    d(ink, u - 31, y - 62, 63, 3)
    d(brass, u - 30, y - 62, 61)
    if (sign > 0) {
      d(timber, u - 3, y - 103, 7, 54)
      armillary(b, u, y - 86, 30, f.restored)
    } else {
      const support = mount - 102
      d(ink, support - 3, y - 106, 7, 58)
      d(brass, support - 2, y - 106, 2, 57)
      for (const side of [-1, 1]) {
        line(ink, support + side * 13, y - 116, support, y - 106, 4)
        line(brass, support + side * 13, y - 116, support, y - 106)
      }
    }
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
  d(dark, mount - 15, y - 144, 31, 58)
  disk(ink, x, y - 37, 17)
  d(ink, x - 17, y - 37, 35, 38)
  disk(timber, x, y - 37, 14)
  d(timber, x - 14, y - 37, 29, 31)
  for (let i = -12; i <= 12; i += 4) d(rose, x + i, y - 38, 1, 32)
  d(dark, x - 15, y - 29, 31, 2)
  d(dark, x - 15, y - 13, 31, 2)
  disk(ink, x, y - 40, 8)
  disk(f.restored ? peach : violet, x, y - 40, 6)
  spark(b, x, y - 40)
  for (let j = 0; j < 3; j++) rim(b, x, y - 9 + j * 4, 20 + 4 * j)
  for (let j = 0; j < 12; j++) {
    const u = x - 65 + j * 12
    d(ink, u, y - 86, 3, 8)
    d(f.restored ? cream : brass, u + 1, y - 84, 1, 3)
  }
  scope(b, mount, y - 109, f.restored)
}

function survey(b, f) {
  const { d, line, disk } = b
  // An open canvas field station, held by a pair of guy lines.
  for (const [u, v] of [
    [35, 107],
    [208, 185],
  ]) {
    line(ink, u, 215, v, 122, 2)
    d(ink, u - 3, 204, 5, 14)
    d(rose, u - 3, 204, 5)
  }
  shape(b, ink, 0, 0, [56, 216, 67, 162, 108, 114, 181, 119, 206, 166, 208, 216])
  shape(b, '#844256', 0, 0, [66, 210, 75, 162, 177, 131, 203, 166, 205, 216])
  shape(b, '#be6361', 0, 0, [66, 165, 108, 115, 180, 120, 201, 165])
  shape(b, '#e39168', 0, 0, [66, 165, 108, 115, 86, 159, 156, 165])
  shape(b, '#592e4b', 0, 0, [109, 116, 149, 162, 194, 165, 178, 122])
  shape(b, '#26213f', 0, 0, [72, 215, 108, 121, 146, 216])
  for (const u of [68, 148, 203]) b.post(u, 216, 57)
  d(timber, 108, 103, 3, 25)
  shape(b, brass, 108, 103, [0, 0, 27, 3, 0, 8])
  panes(b, 162, 173, 24, 17, true)
  // Telescope maker's bench with a polishing wheel, glass and rolled chart.
  for (const u of [206, 271]) b.post(u, f.ground(u), f.ground(u) - 195)
  rim(b, 238, 193, 42)
  disk(ink, 255, 175, 18)
  disk(brass, 255, 175, 16)
  disk(timber, 255, 175, 13)
  for (let j = 0; j < 6; j++)
    line(rose, 255, 175, 255 + C((j * Math.PI) / 3) * 15, 175 + S((j * Math.PI) / 3) * 15, 2)
  disk(peach, 255, 175, 4)
  line(ink, 255, 175, 266, 186, 2)
  disk(glass, 222, 186, 11, 5)
  d(cream, 219, 183, 9)
  d(brass, 209, 189, 26, 4)
  d('#efc585', 201, 186, 8, 7)
  disk(timber, 204, 187, 3)
  // A storage chest protects the astronomer's instruments near the rim.
  d(ink, 335, 223, 37, 26)
  for (let j = 0; j < 4; j++) d(timber, 337, 226 + j * 4, 33, 3)
  d(brass, 336, 225, 35, 2)
  d(brass, 352, 226, 3, 6)
}

export function crater(b, f) {
  const { ground } = f
  for (let x = 475; x <= 935; x++) {
    const bottom = R(ground(x))
    b.d(x % 17 < 2 ? ink : dark, x, 222, 1, bottom - 221)
    if (x % 23 === 0) b.d(scar, x, 230, 1, (bottom - 230) * 0.76)
  }
  impact(b, 705, 222)
  for (const [x, h, w] of [
    [8, 65, 32],
    [46, 26, 20],
    [328, 16, 18],
    [370, 46, 23],
    [389, 31, 27],
    [462, 65, 26],
    [483, 55, 33],
    [521, 27, 32],
    [621, 14, 24],
    [644, 31, 27],
    [772, 18, 34],
    [813, 35, 23],
    [921, 27, 33],
    [950, 50, 26],
    [978, 18, 22],
    [1254, 26, 19],
    [1372, 43, 29],
    [1410, 28, 25],
    [1431, 72, 28],
  ]) {
    const y = R(ground(x)) + 8,
      tilt = x < 710 ? -10 : 10
    foundation(b, ground, x, w, y)
    shape(b, ink, x, y, [-w, 1, -w + tilt, -h + 9, tilt, -h, w, -h + 11, w, 1])
    shape(b, ash, x, y, [-w, 0, -w + tilt + 1, -h + 10, tilt, -h + 2, 0, -h + 16, -w / 2, 0])
    shape(b, scar, x, y, [-w + tilt, -h + 10, tilt, -h + 2, w - 2, -h + 11, 0, -h + 15])
    b.line(x > 400 && x < 950 ? fire : violet, x - w + tilt, y - h + 9, x + tilt, y - h + 1)
    for (let i = 0; i < 12; i++) {
      const u = x - w + Math.max(tilt, 0) + b.rnd() * w
      b.d(i % 2 ? dark : scar, u, y - h + 15 + b.rnd() * (h - 14), 2 + b.rnd() * 4, 1 + b.rnd() * 2)
    }
  }
  survey(b, f)
  for (const [x, h, r] of [
    [414, 81, 44],
    [1314, 61, 32],
  ]) {
    const y = ground(x)
    foundation(b, ground, x, 25, y - 4)
    for (let j = 0; j < 3; j++) rim(b, x, y - j * 6 - 4, 24 - j * 4)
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
  const x = mount - 103 - ox,
    y = f.ground(1120) - 176
  if (f.restored && x > -20 && x < W + 20) spark(b, x + 3 * S(t * 2), y, cream)
}
