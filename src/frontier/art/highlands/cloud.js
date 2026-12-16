import { ink, plum, violet, rose, peach, cream } from '../../../brush.js'
import { cable, glow, glint, near, pennant, path, shape } from './marks.js'

function cloudbank(b, x, y, w, h, colors) {
  const { d, disk } = b
  const [shade, body, rim] = colors
  // Each bank has sharp horizontal trailing edges and a sunlit crest.
  for (const [u, v, r] of [
    [-0.35, 0.06, 0.31],
    [-0.15, -0.17, 0.34],
    [0.04, -0.39, 0.43],
    [0.24, -0.14, 0.33],
    [0.39, 0.02, 0.19],
  ]) {
    const cx = x + w * u,
      cy = y + h * v
    disk(rim, cx, cy, w * r * 0.48, h * r)
    disk(body, cx - 2, cy + 3, w * r * 0.48, h * r)
  }
  d(body, x - w * 0.55, y, w * 1.08, 6)
  d(shade, x - w * 0.43, y + 5, w * 0.95, 5)
  d(shade, x - w * 0.31, y + 10, w * 0.56, 3)
  d(rim, x - w * 0.62, y, w * 0.25)
  d(rim, x + w * 0.31, y + 3, w * 0.31)
  d(body, x - w * 0.59, y + 10, w * 0.16)
  d(shade, x - w * 0.24, y + 18, w * 0.32)
}

function back(b, { night, W, H }) {
  const { d, disk, line } = b
  const distance = night ? ['#404b78', '#566291', '#9d9fbe'] : ['#9a6680', '#d78883', '#ffc391']
  const nearColors = night ? ['#273157', '#343f69', '#7482a7'] : ['#584569', '#91637c', '#ef9d82']
  d(nearColors[0], 0, 206, W, H - 206)
  for (const [x, y, w, h] of [
    [70, 164, 130, 27],
    [229, 202, 216, 59],
    [422, 182, 128, 33],
    [510, 205, 196, 36],
    [747, 160, 144, 39],
    [823, 206, 239, 58],
    [1006, 180, 170, 40],
    [1265, 202, 315, 72],
  ])
    cloudbank(b, x, y, w, h, distance)
  for (const [x, y, w] of [
    [82, 125, 36],
    [257, 155, 15],
    [496, 113, 28],
    [733, 164, 32],
    [990, 101, 29],
    [1293, 152, 41],
  ]) {
    const c = night ? '#424974' : '#835c7d'
    shape(b, c, [
      [x - w, y],
      [x + w, y],
      [x + w * 0.62, y + 14],
      [x + w * 0.85, 192],
      [x + 2 * w, 221],
      [x - 1.3 * w, 221],
      [x - 0.42 * w, y + 27],
      [x - 0.6 * w, y + 11],
    ])
    // The capstone overhangs columns of split basalt. Keep the far face
    // in shadow and let the evening light catch the broken west edge.
    const shadow = night ? '#353f68' : '#6b506e'
    const sun = night ? '#53618c' : '#ad7282'
    shape(b, shadow, [
      [x - w, y],
      [x + w, y],
      [x + w * 0.6, y + 14],
      [x + w * 0.25, y + 17],
      [x + w * 0.46, 203],
      [x, 203],
      [x - w * 0.13, y + 14],
      [x - w * 0.62, y + 11],
    ])
    shape(b, sun, [
      [x - w, y],
      [x - w * 0.24, y],
      [x - w * 0.38, y + 21],
      [x - w * 0.31, y + 27],
      [x - w * 0.68, 204],
      [x - w * 0.42, y + 27],
    ])
    for (let i = -2; i <= 2; i++) {
      const u = x + i * (w * 0.16)
      const h = 15 + ((x + i * 17) % 32)
      d(i % 2 ? shadow : sun, u, y + 6, 2, h)
      d(distance[1], u, y + 6, 1, h * 0.32)
      d(shadow, u - 2, y + h + 7, 5, 2)
    }
    d(distance[2], x - w, y, 2 * w, 2)
    d(sun, x - w + 3, y + 2, w * 1.8, 2)
    for (let i = -1; i < 2; i++) b.pine(x + i * 8, y, w * 0.85 - Math.abs(i) * 9, c)
  }
  // Two mooring ropes tie each hull to a rocky outcrop above the cloud bank.
  for (const [x, y, r] of [
    [303, 84, 17],
    [361, 108, 10],
    [854, 78, 23],
    [1210, 118, 12],
  ]) {
    const col = night ? '#233053' : '#4a3658'
    const pier = x + r * 1.35
    for (const side of [-1, 1]) line(col, x + side * r * 0.31, y + r * 0.35, pier + side * 4, y + 49)
    shape(b, col, [
      [pier - 7, y + 48],
      [pier + 9, y + 48],
      [pier + 21, H],
      [pier - 17, H],
    ])
    d(distance[2], pier - 7, y + 48, 16)
    line(col, x - r * 0.8, y, x - r * 1.24, y - 5, 2)
    disk(col, x, y, r, r * 0.35)
    disk(night ? '#6874a0' : '#cc8278', x, y - r * 0.14, r * 0.85, r * 0.16)
    d(col, x - r * 0.43, y + r * 0.46, r * 0.8, 3)
    d(peach, x, y + r * 0.46, 3)
    d(col, x - r * 0.29, y + r * 0.2, 1, r * 0.3 + 2)
    d(col, x + r * 0.25, y + r * 0.2, 1, r * 0.3 + 2)
  }
  for (let x = 15; x < W + 80; x += 129)
    cloudbank(b, x, 211 + 10 * Math.cos(x), 182, 57 + 18 * Math.sin(x), nearColors)
  for (let x = 0; x < W; x += 154) cloudbank(b, x, 235 + 7 * Math.cos(x), 193, 44, nearColors)
}

function summit(b, x, y, w, h, autumn, ground) {
  const { d, pine, hanging } = b
  // The narrow volcanic neck flares into the valley floor. Extend its
  // foundation below the highest and lowest points of the foothill.
  const base = Math.max(ground(x - w), ground(x), ground(x + w)) + 24
  shape(b, '#202340', [
    [x - w * 0.58, y + 3],
    [x + w * 0.65, y + 3],
    [x + w * 0.45, y + 29],
    [x + w * 0.5, base - 42],
    [x + w * 1.08, base],
    [x - w * 1.35, base],
    [x - w * 0.65, base - 46],
    [x - w * 0.42, y + h * 0.9],
  ])
  shape(b, '#383454', [
    [x - w * 0.4, y + 13],
    [x - w * 0.19, y + 34],
    [x - w * 0.25, base - 54],
    [x - w * 0.75, base],
    [x - w, base],
  ])
  shape(b, '#564060', [
    [x + w * 0.4, y + 15],
    [x + w * 0.33, base - 44],
    [x + w * 0.79, base],
    [x + w * 0.12, base],
  ])
  for (let i = -3; i <= 3; i++) {
    const u = x + Math.floor(w * i * 0.125)
    d(violet, u, y + h * 0.8 + Math.abs(i) * 3, 1, 6 + ((i * i) % 13))
    d('#323054', u, y + 4, 2, h + ((i * i) % 11))
  }
  const silhouette = [
    [x - w, y],
    [x + w, y],
    [x + w * 0.7, y + h * 0.48],
    [x + w * 0.29, y + h * 0.61],
    [x + w * 0.18, y + h * 0.94],
    [x, y + h],
    [x - w * 0.34, y + h * 0.63],
    [x - w * 0.76, y + h * 0.38],
  ]
  shape(b, ink, silhouette)
  shape(b, plum, [
    [x - w + 1, y + 3],
    [x - w * 0.4, y + 3],
    [x - w * 0.13, y + h * 0.69],
    [x - w * 0.67, y + h * 0.34],
  ])
  shape(b, '#70445c', [
    [x + w * 0.25, y],
    [x + w - 1, y],
    [x + w * 0.63, y + h * 0.36],
    [x + w * 0.42, y + h * 0.42],
  ])
  for (let i = 0; i < 6; i++) {
    const j = x - w + i * w * 0.32
    d('#414568', j, y + 1, w * 0.24, 4 + (i % 3))
    d(violet, j + 1, y + 3, 1, 4)
  }
  const foliage = autumn ? '#cf6954' : '#3c7374'
  d(foliage, x - w - 1, y - 2, 2 * w + 3, 5)
  d(autumn ? '#ffbe66' : '#88c997', x - w - 1, y - 2, 2 * w + 3)
  for (let j = -w; j <= w; j += 6) {
    const amount = Math.abs(Math.sin(j * 3 + x))
    d(foliage, x + j, y - 3 - amount * 3, 4, 3 + amount * 3)
    d(peach, x + j, y - 3 - amount * 3, 2)
    if (j % 7 === 0) hanging(x + j, y + 2, 11 + amount * 30)
  }
  pine(x - w * 0.24, y - 1, h * 0.97, '#242844', foliage)
  pine(x - w * 0.56, y - 1, h * 0.71, '#242844', foliage)
}

function stream({ d }, x, y, h) {
  d('#8094d3', x, y, 7, h)
  d('#aae5f0', x + 1, y, 3, h - 4)
  d('#e8ffff', x + 2, y, 1, h - 12)
  d('#5573a4', x + 7, y + 6, 1, h - 16)
  d('#ddffff', x - 2, y, 13)
}

function basin(b, x, ground) {
  // Follow the walking surface, including the steep run below the glider.
  // The path's grass edge is painted later, so reserve a lip for the foam.
  for (let u = -23; u <= 23; u++) {
    const y = Math.round(ground(x + u))
    const depth = Math.round(7 * (1 - (u / 24) ** 2))
    b.d('#384871', x + u, y - depth - 2, 1, depth + 4)
    b.d('#4d87b4', x + u, y - depth, 1, depth + 1)
    if (depth > 1) b.d('#91dfe1', x + u, y - depth, 1, 2)
  }
  for (const u of [-24, -17, 15, 21]) {
    const y = ground(x + u)
    const r = 3 + Math.abs(u % 5)
    b.rock(x + u, y + 2, r, r + 2, [ink, plum, '#476482', '#87bfcb'])
  }
  for (const u of [-7, 0, 5]) {
    b.disk('#95e2f747', x + u, ground(x + u) - 8, 9, 5)
    b.disk('#c8ffff7d', x + u, ground(x + u) - 6, 6, 3)
  }
}

function spray({ d }, x, ground, t) {
  for (let i = 0; i < 10; i++) {
    const age = (t * 1.75 + i * 0.37) % 1
    const u = x + (i % 2 ? -1 : 1) * age * (8 + i)
    const y = ground(u) - 4 - (31 + i * 1.5) * age * (1 - age)
    d(i % 3 ? '#e5fffb' : '#89cee9', u, y, 1 + (i % 2), 2)
  }
  for (let i = -3; i <= 3; i++) {
    const u = x + 4 * i
    d('#7bbbd4', u - 2, ground(u) - 2, 5, 3)
    d('#e9ffff', u - 2, ground(u) - 3 + Math.sin(t * 6 + i), 4, 2)
  }
}

function post(b, x, y, h) {
  const { d, line } = b
  d(ink, x - 5, y - h, 11, h + 10)
  d('#654159', x - 3, y - h + 4, 4, h - 5)
  d('#bd6a54', x - 3, y - h + 4, 1, h - 5)
  for (let i = 8; i < h; i += 24) {
    d('#2a2041', x - 7, y - i, 15, 5)
    d(rose, x - 6, y - i, 12)
    d(peach, x - 4, y - i + 2)
  }
  d(ink, x - 14, y - h, 29, 5)
  d(peach, x - 13, y - h, 27)
  for (const side of [-1, 1]) line(ink, x + side * 13, y - h + 2, x, y - h + 17, 2)
}

function lighthouse(b, x, y, on) {
  const { d, disk, line } = b
  for (const side of [-1, 1]) {
    line(ink, x + side * 39, y + 4, x + side * 16, y - 98, 7)
    line('#85505a', x + side * 39 + 1, y + 4, x + side * 16 + 1, y - 98, 2)
    line(ink, x + side * 14, y, x + side * 17, y - 100, 5)
    line(violet, x + side * 14, y, x + side * 17, y - 100)
    line(ink, x + side * 29, y - 39, x - side * 16, y - 96, 4)
    line(rose, x + side * 29, y - 39, x - side * 16, y - 96)
    for (const offset of [14, 39]) {
      const foot = x + side * offset
      d(ink, foot - 6, y - 9, 16, 25)
      d(violet, foot - 5, y - 7, 14, 2)
      d(rose, foot - 4, y - 8, 11)
    }
  }
  for (const h of [44, 81, 98]) {
    const w = h === 44 ? 38 : 29
    d(ink, x - w, y - h, w * 2, 7)
    d(rose, x - w + 1, y - h + 2, w * 2 - 2, 2)
    d(peach, x - w, y - h, w * 2)
  }
  d(ink, x - 21, y - 138, 43, 40)
  d(on ? '#bf6548' : '#37385e', x - 18, y - 136, 37, 35)
  for (let i = -17; i <= 17; i += 6) {
    d(on ? peach : '#53668a', x + i, y - 133, 4, 26)
    d(on ? cream : '#7887a5', x + i, y - 130, 4, 13)
  }
  d(ink, x - 23, y - 110, 47, 3)
  d(ink, x - 25, y - 140, 51, 6)
  shape(b, '#20314a', [
    [x - 26, y - 140],
    [x, y - 165],
    [x + 26, y - 140],
  ])
  shape(b, '#4b8b89', [
    [x - 26, y - 140],
    [x, y - 165],
    [x - 3, y - 140],
  ])
  path(b, peach, [
    [x - 26, y - 140],
    [x, y - 165],
    [x + 26, y - 140],
  ])
  d(ink, x - 1, y - 178, 3, 17)
  disk(ink, x, y - 178, 3)
  disk(peach, x, y - 178, 1)
  if (on) glow(b, x, y - 120, 47, '#ffbc501e')
}

const falls = [
  [135, 138],
  [512, 126],
  [889, 121],
  [1321, 155],
]

function land(b, { ground, season, restored }) {
  for (const [x, y, w, h] of [
    [115, 138, 43, 41],
    [390, 172, 24, 29],
    [493, 126, 51, 51],
    [719, 143, 33, 33],
    [869, 121, 48, 44],
    [1309, 155, 35, 37],
    [1419, 109, 22, 24],
  ])
    summit(b, x, y, w, h, season === 'autumn', ground)
  for (const [x, y] of falls) {
    stream(b, x, y, ground(x) - y + 6)
    basin(b, x + 3, ground)
  }
  for (const [x, h] of [
    [36, 99],
    [251, 75],
    [334, 49],
    [601, 122],
    [769, 57],
    [950, 84],
    [1000, 59],
    [1204, 63],
    [1283, 50],
    [1381, 44],
  ])
    post(b, x, ground(x), h)
  for (const [x, y, end, drop, depth] of [
    [36, ground(36) - 87, 115, 133, 36],
    [251, ground(251) - 64, 334, ground(334) - 40, 17],
    [335, ground(335) - 32, 495, 126, 55],
    [601, ground(601) - 110, 719, 143, 46],
    [770, ground(770) - 48, 868, 121, 39],
    [950, ground(950) - 73, 1000, ground(1000) - 50, 12],
    [1000, ground(1000) - 48, 1120, ground(1120) - 80, 29],
    [1204, ground(1204) - 54, 1309, 155, 22],
  ]) {
    cable(b, x, y, end, drop - y, depth)
    cable(b, x, y + 1, end, drop - y, depth, '#784452')
  }
  lighthouse(b, 1120, ground(1120), restored)
}

function live(b, f) {
  for (const [x, y] of falls) {
    if (!near(f, x)) continue
    const h = f.ground(x) - y - 10
    spray(b, x + 3, f.ground, f.t)
    for (let j = 0; j < 5; j++) b.d('#f4ffff', x + ((j * 9) % 7), y + ((f.t * 38 + j * 21) % h), 1, 4)
  }
  for (const [x, h] of [
    [36, 99],
    [251, 75],
    [601, 122],
    [950, 84],
    [1381, 44],
  ]) {
    if (near(f, x)) pennant(b, x + 2, f.ground(x) - h + 4, f.t + x)
  }
  if (f.restored && near(f, 1120, 160)) {
    const y = f.ground(1120)
    const turn = Math.sin(f.t * 1.3)
    const reach = Math.round(Math.abs(turn) * 116)
    for (let i = 0; i < reach; i += 3) {
      const extent = 4 + Math.floor(i * 0.07)
      b.d(
        i < 55 ? '#ffdb8733' : '#ffdb871c',
        1120 + Math.sign(turn) * i,
        y - 121 - extent,
        3,
        2 * extent,
      )
    }
    glint(b, 1120 + Math.round(turn * 12), y - 120, 4, cream)
  }
}

export const cloud = { back, land, live }
