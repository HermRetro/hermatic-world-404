import { hull, limb } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'
import { lineOf, post, tarp } from './craft.js'
import { bay, wall, twinkle } from './masonry.js'
const { PI, sin, cos, abs, sqrt, round } = Math

// Glass built in gores. The leaves are behind the glazing and bolts.
function dome(b, c, x, y, r, h, color) {
  const { d, disk, line, rnd } = b
  const span = (u) => sqrt(Math.max(0, 1 - u * u))
  for (let j = 0; j <= h; j++) {
    const w = round(r * span(1 - j / h))
    d(c.ink, x - w - 4, y - h + j, w * 2 + 9, 5)
    d(blend(c.iron, color, 0.83 - (j / h) * 0.62), x - w, y - h + j, w * 2 + 1)
  }
  for (let i = -3; i <= 3; i++) {
    const u = x + (i * r) / 5
    const size = h * (0.24 + 0.54 * rnd())
    line(c.pine, u, y, u + 6, y - size, 3)
    for (let j = 0; j < 4; j++) {
      const q = j % 2 ? 1 : -1,
        v = y - size * (0.95 - j * 0.23)
      hull(b, j % 2 ? c.pine : c.iron, [
        [u + 4, v + 9],
        [u + q * r * 0.15, v - 13],
        [u + q * r * 0.23, v - 12],
        [u + q * r * 0.18, v],
        [u + 4, v + 13],
      ])
    }
  }
  for (let i = -3; i <= 3; i++) {
    const k = sin((i * PI) / 6)
    for (let j = 0; j < h; j++) {
      const w = round(r * span(1 - j / h))
      const u = x + round(w * k)
      d(c.dark, u - 2, y - h + j, 5)
      d(c.steel, u - 1, y - h + j, 2)
      if (i < 3 && w > 24 && j > h * 0.2 && j < h * 0.75) {
        d('#ccffff27', u + 3, y - h + j, round(w * 0.05))
        d('#ccffff23', u + 5 + w * 0.06, y - h + j, 2)
      }
    }
  }
  for (let i = 1; i < 4; i++) {
    const v = round(y - (h * i) / 4),
      w = round(r * span(i / 4))
    d(c.ink, x - w - 3, v, w * 2 + 7, 4)
    d(c.steel, x - w, v, 2 * w + 1)
    for (let j = -2; j <= 2; j++) disk(c.wood, x + w * sin((j * PI) / 6), v + 1, 2)
  }
}
export function conservatory(b, c, p, ground) {
  const { d, line } = b
  wall(b, c, ground, -142, 135, -50, c.iron, true)
  dome(b, c, 0, -37, 105, 211, c.ice)
  dome(b, c, -98, -37, 46, 73, c.steel)
  dome(b, c, 95, -44, 43, 91, c.sage)
  for (const x of [-143, -54, 55, 135]) post(b, c, x, -53, ground(x))
  for (const u of [-51, 9]) {
    d(c.ink, u, -211, 5, 74)
    d(c.steel, u + 1, -210, 2, 72)
    line(c.ice, u, -209, u + 5, -209, 2)
  }
  d(c.ink, -53, -210, 68, 10)
  d(c.steel, -51, -209, 63, 4)
  for (const x of [-85, 76]) line(c.ink, x, -144, x, -66, 5)
  // Slatted roof vent casts a shadow over the catwalk.
  d(c.ink, -26, -258, 52, 15)
  for (let j = 0; j < 3; j++) d(c.steel, -23, -255 + j * 4, 46, 2)
  for (let x = -45; x < 46; x += 15)
    if (abs(x) > 25) bay(b, c, x - 6, -22, 11, 32, 1, 4, '#8bcc99', c.iron)
}

export function market(b, c, p, ground) {
  const { d, disk, line } = b
  wall(b, c, ground, -114, 111, -84, c.shade)
  for (let j = -2; j <= 2; j++) post(b, c, 49 * j, -93, ground(49 * j))
  // A sheltered stall set into the folded underside of a scarlet cap.
  for (let u = -145; u <= 145; u++) {
    const f = abs(u) / 145
    const y = -144 + round(64 * (1 - sqrt(1 - Math.max(0, (f - 0.52) / 0.48) ** 2)))
    const bot = -65 - round(14 * f * f)
    const red = blend(c.shade, c.red, 0.35 + 0.62 * (1 - f))
    d(c.ink, u, y - 2, 1, bot - y + 6)
    d(red, u, y, 1, bot - y)
    d(c.grain, u, y, 1, 2)
    d(c.wood, u, bot - 10, 1, 9)
    d(c.rope, u, bot - 11, 1, 2)
    d(c.shade, u, bot - 4, 1, 4)
  }
  for (let j = -13; j <= 13; j++) {
    const x = j * 10
    line(c.shade, x, -78 - 12 * (x / 135) ** 2, x * 0.76, -65, 3)
  }
  for (const [x, y, r] of [
    [-111, -107, 11],
    [-74, -124, 8],
    [-54, -113, 4],
    [-13, -112, 15],
    [17, -122, 6],
    [55, -114, 8],
    [89, -119, 11],
    [109, -102, 4],
  ]) {
    disk(c.shade, x, y, r, r * 0.59)
    disk(c.rope, x, y - 1, r - 1, r * 0.55)
    disk(c.cloth, x - 2, y - 2, r * 0.62, r * 0.39)
  }
  for (const q of [-1, 1]) {
    const x = q === 1 ? 34 : -98
    bay(b, c, x, -24, 64, 35, 1, 0, c.iron)
    for (let i = 0; i < 3; i++) {
      const u = x + 11 + i * 21
      disk(c.ink, u, -29, 11, 8)
      disk(c.wood, u, -29, 10, 6)
      for (let j = 0; j < 4; j++)
        disk(
          [c.red, c.sage, c.rope][(i + (q === 1 ? 2 : 0)) % 3],
          u + sin(j * 7) * 6,
          -36 + cos(j * 3) * 3,
          4,
        )
    }
    tarp(b, c, x - 4, -66, 72, 0, 0, c.pine)
  }
  lineOf(b, c.ink, -133, -77, 133, -77, 8, 2)
}

export function glowcap(b, c, p, ground) {
  const { disk, d, line } = b
  // The front door has grown into the split in an old root. Veins fan
  // out from its crown and descend into the bank on both sides.
  for (let i = -100; i <= 100; i++) {
    const f = abs(i / 100)
    const y = round(-135 + 132 * f ** 2.6)
    d(c.ink, i, y - 3, 1, ground(i) - y + 6)
    d(f > 0.72 ? c.iron : c.pine, i, y, 1, ground(i) - y)
    if (i % 6 === 0) d(c.dark + '8b', i, y, 2, ground(i) - y)
  }
  for (const q of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = q * (60 + 28 * i)
      const pts = [
        [q * 11, -101, 18],
        [q * (28 + i * 12), -75, 12],
        [q * (39 + i * 15), -29, 9],
        [x, ground(x) + 4, 5],
      ]
      limb(b, c.ink, pts, 2)
      limb(b, i % 2 ? c.iron : c.pine, pts)
      limb(
        b,
        c.steel + '6b',
        pts.map(([u, v]) => [u + 3, v, 1]),
      )
    }
    for (const x of [43, 65]) disk(c.ice, x * q, -39 + (x === 43 ? 0 : 16), 4, 8)
  }
  for (const [x, y, r, h] of [
    [-80, -74, 51, 53],
    [-34, -97, 62, 78],
    [50, -105, 79, 39],
    [100, -49, 39, 41],
  ]) {
    const trunk = x * 0.72
    limb(
      b,
      c.ink,
      [
        [trunk, ground(trunk) + 8, 12],
        [x * 0.74, y + 23, 9],
        [x, y - 5, 12],
      ],
      2,
    )
    limb(b, c.pine, [
      [trunk, ground(trunk) + 8, 12],
      [x * 0.74, y + 23, 9],
      [x, y - 5, 12],
    ])
    for (let u = -r; u <= r; u++) {
      const f = u / r
      const v =
        y - round(h * (x === 50 ? 1 - Math.max(0, (abs(f) - 0.52) / 0.48) ** 2 : sqrt(1 - f * f)))
      d(c.ink, x + u, v - 3, 1, y - v + 7)
      d(c.pine, x + u, v, 1, y - v + 2)
      d(c.sage, x + u, v, 1, 4)
      if (u % 12 === 0) d(c.steel + '66', x + u, v + 3, 2, y - v)
    }
    disk(c.ink, x, y, r + 3, 12)
    disk(c.sage, x, y - 1, r, 9)
    for (let k = -6; k <= 6; k++) line(c.pine, x + k * r * 0.14, y - 6, x + k * r * 0.09, y + 4, 2)
    disk(c.ice, x, y + 1, r * 0.6, 3)
    halo(b.ctx, x, y, r, c.sage)
  }
}

export function greenhouseLife(b, c, p, t, lit) {
  const { line, disk, ctx, d } = b
  if (p.plan === 'bazaar') {
    for (let i = 0; i < 2; i++) {
      const x = (i ? 1 : -1) * 124,
        v = x + 3 * sin(t * 1.4 + i)
      line(c.ink, x, -81, v, -54, 2)
      disk(c.ink, v, -46, 9, 12)
      disk(lit ? c.light : c.grain, v, -46, 7, 10)
      for (const y of [-52, -46, -40]) d(c.shade, v - 6, y, 13, 1)
      halo(ctx, v, -46, 38, '#ffbe5b')
    }
  } else if (p.plan === 'mycelium') {
    for (let i = 0; i < 15; i++) {
      const x = 98 * sin(i * 4.03),
        f = (t * 0.13 + i * 0.19) % 1
      const v = (x < -44 ? -75 : x < 78 ? -95 : -48) + 6 + f * 47
      const u = x + sin(t + i * 31) * 6
      if (abs(u) < 31) continue
      disk(c.ice, u, v, lit ? 2 : 1)
      halo(ctx, u, v, 17, c.sage)
    }
  } else if (p.plan === 'terrarium') {
    for (const x of [-93, 91]) {
      const y = x < 0 ? -82 : -106
      const u = x + sin(t * 1.2 + x) * 1.6
      line(c.sage, x, y + 34, u, y, 2)
      for (const q of [-1, 1])
        limb(b, c.pine, [
          [x, y + 25, 1],
          [x + q * 7, y + 18, 4],
          [x + q * 12, y + 12, 1],
        ])
      for (let j = 0; j < 5; j++) {
        const a = j * PI * 0.4 + 0.36
        const f = (lit ? 10 : 5) + sin(t * 0.85 + x) * 0.9
        disk(lit ? c.rope : c.ice, u + cos(a) * f, y + sin(a) * f, 6)
      }
      disk(c.grain, u, y, 4)
    }
    const u = 55 + cos(t * 0.53) * 19
    twinkle(b, u, -163 + sin(t * 0.83) * 17, t, c.ice)
  }
}
