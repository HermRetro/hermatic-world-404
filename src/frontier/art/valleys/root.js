import { ink } from '../../../brush.js'
import { bark, halo } from './detail.js'

const S = Math.sin,
  R = Math.round
const turquoise = ['#263f64', '#318194', '#5bd4c9', '#bbfff2']
const lilac = ['#3d3060', '#78509b', '#ca82c1', '#ffdfdf']
const dormant = ['#27223e', '#463552', '#745374', '#ab7c92']
const wood = [ink, '#302843', '#504263', '#71628a']

export function cavern({ d, disk, rnd, ctx }, { W, H, night }) {
  const wall = night ? '#141b36' : '#192341'
  d(wall, 0, 0, W, H)
  // Successive rock curtains part to reveal a luminous seam in the distance.
  const ridges = ['#213253', '#244565', '#285572', '#223e5d', '#192846']
  for (const [i, c] of ridges.entries()) {
    for (let x = 0; x < W; x++) {
      const y = R(
        125 + i * 22 + (28 - i * 4) * S(0.016 * x + i * 0.72) + 9 * S(0.045 * x + i) + 2 * S(0.097 * x),
      )
      d(c, x, y, 1, H - y)
      if (i === 3 && x % 24 === 0) {
        const h = R(rnd() * 55)
        for (let j = 0; j < h; j += 2) d(c, x - j * 0.25, y - h + j, 1 + j * 0.51, 3)
      }
    }
  }
  const alpha = ctx.globalAlpha
  ctx.globalAlpha = alpha * 0.04
  for (let i = 0; i < 85; i++)
    disk('#9df8e3', rnd() * W, 160 + rnd() * 66, 12 + rnd() * 71, 3 + rnd() * 12)
  ctx.globalAlpha = alpha
  for (let x = 0; x < W; x++) {
    const y = R(48 + 12 * S(x * 0.022) + 6 * S(x * 0.075) + 4 * S(x * 0.13))
    d('#10152f', x, 0, 1, y)
    d('#1c2a49', x, y, 1, 3 + rnd() * 6)
    if (x % 7 === 0) {
      const h = R(10 + rnd() * 34)
      d('#314463', x, y, 1, h)
      d('#415c79', x, y + h, 1, 2)
    }
  }
  for (let x = 16; x < W; x += R(64 + rnd() * 65)) {
    const y = R(211 + rnd() * 20),
      h = R(20 + rnd() * 91)
    d('#23304e', x - 3, y - h, 7, H - y + h)
    disk('#283d5a', x, y - h, h * 0.24, h * 0.14)
    disk('#3b5973', x, y - h + 1, h * 0.2, h * 0.028)
  }
}

// Curled lip, gill fan and a scattering of luminous scales on each cap.
function fungus(b, x, y, r, h, p) {
  const { d, disk, line, rnd } = b
  if (h) {
    for (let j = 0; j < h; j++) {
      const u = x + R(S((j / h) * 5) * r * 0.13),
        w = R(r * (0.09 + (0.06 * j) / h))
      d(p[0], u - w - 1, y + j, w * 2 + 3)
      d(p[1], u - w, y + j, w)
      d(p[2], u - w, y + j, 1)
    }
  }
  disk(p[0], x, y, r + 1, r * 0.33)
  for (let i = -r + 1; i < r; i += Math.max(2, R(r * 0.17)))
    line(p[1], x + i, y, x + i * 0.22, y + r * 0.29)
  disk(p[1], x, y - 1, r, r * 0.16)
  const rise = R(r * 0.64)
  for (let i = 0; i < rise; i++) {
    const w = R(r * Math.sqrt(1 - ((rise - i - 1) / rise) ** 2))
    d(p[0], x - w, y - rise + i, w * 2 + 1)
    d(p[1], x - w, y - rise + i, w * 1.78)
    d(p[2], x - w, y - rise + i, w * 0.46)
    if (i < rise * 0.23) d(p[2], x - w, y - rise + i, w * 1.46)
  }
  for (let i = 0; i < r * 0.6; i++) {
    const u = R((rnd() - 0.5) * r * 1.5)
    d(
      i % 3 ? p[2] : p[3],
      x + u,
      y - 2 - rnd() * (rise - 2) * (1 - Math.abs(u) / r),
      1 + rnd() * r * 0.12,
      1 + rnd(),
    )
  }
  disk(p[2], x, y, r, Math.max(1, r * 0.09))
  d(p[3], x - r * 0.86, y - 1, r * 0.63)
  if (p !== dormant) halo(b, x, y, r * 1.8, p[2])
}

function tendril({ d, rnd }, x, y, n) {
  for (let j = 0; j < n; j++) {
    const u = x + R(2 * S(j * 0.14 + x))
    d(ink, u - 1, y + j, 3)
    d('#42617a', u, y + j)
    if (rnd() < 0.16) d('#487987', u + (j % 2 ? -3 : 1), y + j, 3, 2)
  }
  d('#84d9d7', x + 2 * S(n * 0.14 + x), y + n, 1, 3)
}

const shelves = [
  [-28, 51, 14],
  [15, 72, 19],
  [44, 102, 13],
  [4, 122, 24],
  [-26, 144, 16],
  [-47, 170, 19],
  [-16, 196, 12],
  [27, 209, 20],
]

export function mycelium(b, { ground, restored }) {
  const { rnd, rock } = b
  for (const [x, end, bend, fork] of [
    [18, 246, 44, 68],
    [304, 259, -62, 43],
    [573, 182, 30, 82],
    [829, 231, -33, 75],
    [1366, 251, 57, 50],
  ]) {
    const z = x + bend,
      side = Math.sign(bend)
    bark(
      b,
      [
        [x, 0, 46],
        [z, fork, 24],
        [z - side * 21, fork + 43, 17],
        [x, end - 34, 9],
        [x + side * 50, end, 2],
      ],
      wood,
    )
    bark(
      b,
      [
        [z, fork - 17, 13],
        [z + side * 44, fork + 25, 8],
        [z + side * 62, fork + 67, 1],
      ],
      wood,
    )
    tendril(b, z + side * 38, fork + 15, 39 + R(rnd() * 40))
    tendril(b, z + side * 48, fork + 26, 31)
    fungus(b, z - 12, fork + 19, 12, 0, lilac)
  }
  for (const x of [102, 163, 200, 380, 392, 430, 644, 691, 737, 913, 982, 1200, 1254, 1308, 1426]) {
    const r = R(10 + rnd() * 23),
      h = R(r * (1.25 + rnd() * 1.8))
    fungus(b, x, ground(x) - h, r, h + 4, x % 3 ? turquoise : lilac)
  }
  // Intertwined buttresses cradle the mother tree, with shelf fungi spiralling up it.
  const y = ground(1120)
  bark(
    b,
    [
      [1048, 0, 31],
      [1042, 57, 23],
      [1108, 123, 22],
      [1124, 188, 30],
      [1196, y + 6, 23],
    ],
    wood,
  )
  bark(
    b,
    [
      [1178, 0, 54],
      [1120, 62, 38],
      [1104, 101, 39],
      [1132, 156, 35],
      [1118, 211, 44],
      [1091, y + 7, 69],
    ],
    wood,
  )
  bark(
    b,
    [
      [1138, 129, 3],
      [1150, 167, 12],
      [1119, 210, 21],
      [1053, 234, 12],
      [1004, 264, 1],
    ],
    wood,
  )
  for (const [dx, h, r] of shelves) fungus(b, 1120 + dx, y - h, r, 0, restored ? turquoise : dormant)
  for (const x of [
    6, 75, 218, 270, 318, 354, 441, 516, 614, 668, 766, 809, 940, 1014, 1056, 1174, 1234, 1349, 1403,
  ]) {
    const v = ground(x)
    rock(x, v + 4, 10 + rnd() * 18, 7 + rnd() * 17, [ink, '#242345', '#354463', '#427688'])
    for (let i = 0; i < 4; i++) {
      const u = x + R(rnd() * 30) - 15,
        h = R(6 + rnd() * 16)
      fungus(b, u, ground(u) - h, 3 + R(rnd() * 5), h + 3, i % 3 ? turquoise : lilac)
    }
  }
}

export function spores({ d, disk }, { t, ox, W, restored, ground }) {
  for (let j = 0; j < 128; j++) {
    const u = R(((j * 83) % 1440) + S(t * 0.72 + j) * 6)
    const x = u - ox
    if (x < 0 || x >= W || u < 0 || u >= 1440) continue
    const age = (j * 0.618 + t * 0.086) % 1
    const y = ground(u) - age * 163
    if (age > 0.08 && age < 0.96) d(j % 4 ? '#76bfc8' : '#eab3ff', x, y, 1, 1 + S(j + t * 2))
  }
  if (!restored || ox > 1190 || ox + W < 1040) return
  for (const [i, [dx, h, r]] of shelves.entries()) {
    const pulse = (t * 2.1 - i + 10) % 10
    if (pulse > 2) continue
    const x = 1120 + dx - ox,
      y = ground(1120) - h
    disk('#d4fff0', x, y, r * 0.95, 1)
    d('#e9fff6', x - r * 0.5, y - pulse * 9, 1, 5)
    d('#e9fff6', x - r * 0.5 - 2, y - pulse * 9 + 2, 5)
  }
}
