import { cream, ink, peach, plum, red, rose, violet } from '../../../art/brush.js'
import { brass, dark, glass, foundation, glow, rim, spark, timber, shape } from './details.js'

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
    [194, 28, '#643654'],
    [181, 26, '#ac6069'],
    [173, 24, '#65395c'],
    [168, 22, '#322944'],
  ])
    disk(color, x, y, rx, ry)
  for (let j = 0; j < 109; j++) {
    const a = rnd() * Math.PI * 2
    d(j % 2 ? '#d68173' : violet, x + 188 * C(a) - 6, y + 29 * S(a), 3 + rnd() * 19)
  }
  for (let j = 0; j < 66; j++) d('#f6838a55', x + rnd() * 112 - 59, y + 3 + rnd() * 17, 4 + rnd() * 24)
  glow(b, x, y - 42, 59, '#8a457a')
  const low = (v) => R(v * 0.57)
  // An impact split the meteor in two. A seam of incandescent glass
  // shows between the charred faces, mirrored in the shallow pool.
  /** @type {[string, number[]][]} */
  const facets = [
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
  ]
  for (const [c, facet] of facets)
    shape(
      b,
      c,
      x,
      y,
      facet.map((v, i) => (i % 2 ? low(v) : v)),
    )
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
      line('#9d485e', x + u - 1, y + low(v) - 1, x + a - 1, y + low(z) - 1, 3)
      line('#ce7871', x + u, y + low(v), x + a, y + low(z))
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
    disk(ink, x + u, y + low(v), 4, 3)
    d('#b15c68', x + u - 2, y + low(v) + 2, 4)
  }
  glow(b, x - 7, y + low(-41), 25, '#c55850')
  for (const dx of [-61, -45, -18, 9, 26, 54])
    b.rock(x + dx, y + 3, 9 + rnd() * 12, 5 + rnd() * 14, [ink, dark, scar, fire])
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

  // The resting telescope seats on a fork bolted to the western buttress.
  const support = mount - 102
  d(ink, support - 4, y - 106, 9, 110)
  d(brass, support - 2, y - 106, 2, 106)
  for (const side of [-1, 1]) {
    line(ink, support + side * 13, y - 116, support, y - 106, 4)
    line(brass, support + side * 13, y - 116, support, y - 106)
  }
  rim(b, support, y - 6, 11)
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
    [136, 28, 21],
    [173, 46, 33],
    [219, 19, 25],
    [328, 16, 18],
    [370, 46, 23],
    [389, 31, 27],
    [462, 65, 26],
    [483, 55, 33],
    [521, 27, 32],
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
  observatory(b, f)
}

export function starshine(b, f) {
  const { ox, t, W } = f
  // Light follows the actual elliptic scar in the pool. Each completed
  // column opens one section of the rim and casts it into the water.
  for (const [i, lit] of (f.lights ?? []).entries()) {
    if (!lit) continue
    const angle = 4.025 + i * 0.75
    for (let k = -38; k <= 38; k++) {
      const a = angle + k * 0.01
      const x = 705 - ox + 181 * C(a),
        y = 222 + 26 * S(a)
      const pulse = Math.abs(S(3 * a - t * 1.4))
      b.d('#78e4e344', x - 1, y - 2, 4, 6)
      b.d(pulse > 0.92 ? '#c0fff5' : '#65bbce', x, y, 3)
      if (k % 6 === 0) {
        b.d('#a5f1ec80', x - 2, y + 3 + S(k + t), 5)
        b.d('#79efed52', x - 2, y + 6 + S(k + t), 3)
      }
    }
  }
  for (let i = 0; i < 17; i++) {
    const dx = 705 - ox + ((i * 83) % 226) - 114
    if (dx < 0 || dx > W) continue
    const a = (t * 0.16 + i * 0.173) % 1
    const x = dx + S(i + t * 0.7) * 13
    const y = 225 - a * (56 + ((i * 23) % 112))
    b.d(a > 0.66 ? '#f3b2c277' : fire, x, y, 1, 2)
    if (f.restored && i % 8 === 0 && a < 0.5) spark(b, x, y)
  }
  const x = mount - 103 - ox,
    y = f.ground(1120) - 176
  if (f.restored && x > -20 && x < W + 20) spark(b, x + 3 * S(t * 2), y, cream)
}
