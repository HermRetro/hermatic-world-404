import { halo } from '../scenery/light.js'
import { wheel, post, note } from './craft.js'
import { wall, brace, tiles, bay, port } from './masonry.js'
const { PI, sin, cos, sqrt, round } = Math

// Terminus 0. The iron ribs radiate from the zero over the ticket hall.
export function terminus(b, c, p, ground) {
  const { line, d, disk } = b
  wall(b, c, ground, -69, 99, -108, c.shade, true)
  wall(b, c, ground, 8, 94, -214, c.iron)
  for (const x of [3, 96]) post(b, c, x, -206, ground(x))
  bay(b, c, 59, -161, 26, 37, 2, 0, c.steel, c.iron)
  tiles(b, c, -7, 108, -236, -210, 23, c.pine)
  for (let i = -112; i <= 112; i++) {
    const h = round(55 * sqrt(1 - (i / 112) ** 2))
    d(c.ink, i, -73 - h, 1, h + 9)
    d(c.steel, i, -71 - h, 1, h + 3)
    d(c.dark, i, -67 - h, 1, h + 1)
    if (h > 13) d(c.iron, i, -63 - h, 1, h - 13)
    if (h > 16) d(c.steel, i, -61 - h, 1, h - 16)
  }
  for (let i = 0; i < 11; i++) {
    const a = (PI * i) / 10
    line(c.dark, 0, -72, 104 * cos(a), -72 - 46 * sin(a), 3)
  }
  for (const x of [-61, 92]) post(b, c, x, -71, ground(x))
  bay(b, c, 34, -19, 42, 40, 3, 7)
  d(c.ink, -114, -77, 230, 9)
  d(c.iron, -113, -75, 227, 5)
  disk(c.ink, 1, -88, 20)
  disk(c.grain, 1, -88, 18)
  disk(c.dark, 1, -88, 16)
  disk(c.cloth, 1, -88, 9, 13)
  disk(c.dark, 1, -88, 5, 10)
  // Signal mast on the outer corner of the platform.
  brace(b, c, 124, ground(124), 124, -172, c.iron, 6)
  brace(b, c, 97, -77, 124, -50, c.iron, 4)
  d(c.ink, 114, -193, 22, 43)
  d(c.iron, 116, -191, 18, 39)
  for (const v of [-182, -162]) disk(c.ink, 124, v, 8)
}

// Airmail. Riveted mail chutes and a folded envelope set into the hangar.
export function exchange(b, c, p, ground) {
  const { d, disk, line } = b
  wall(b, c, ground, -104, 102, -124, c.iron)
  wall(b, c, () => -130, -57, 85, -214, c.red)
  tiles(b, c, -69, 96, -232, -211, 35, c.shade)
  for (const u of [-45, 55]) bay(b, c, u, -161, 24, 38, 2, 9)
  for (const q of [-1, 1]) {
    const x = q * 98
    post(b, c, x, -126, ground(x))
    bay(b, c, q * 60 - 18, -32, 36, 30, 2, 3, c.ice)
    for (let i = 0; i < 3; i++) {
      const u = q * (88 - i * 16)
      d(c.ink, u - 6, -96, 14, 21 - i * 3)
      d(c.grain, u - 4, -95, 10, 13 - i * 3)
      d(c.dark, u - 4, -94, 10, 6)
    }
  }
  for (let i = -120; i <= 120; i++) {
    const y = round(-76 - 49 * Math.abs(i / 120))
    d(c.ink, i, -136, 1, y + 139)
    d(c.shade, i, -133, 1, y + 133)
    d(Math.floor(i / 12) % 2 ? c.red : c.cloth, i, y - 9, 1, 8)
  }
  for (const q of [-1, 1]) line(c.grain, 0, -88, q * 113, -134, 2)
  disk(c.ink, 0, -99, 19)
  disk(c.grain, 0, -99, 17)
  disk(c.red, 0, -99, 14)
  note(b, c, 0, -99)
  brace(b, c, -99, -121, -99, -207, c.iron, 3)
  disk(c.rope, -99, -212, 4)
}

export function horologist(b, c, p, ground) {
  const { d, disk } = b
  wall(b, c, ground, -73, 66, -143, c.wood)
  for (const ledge of p.stoop ?? []) {
    const x = ledge.left - p.x + 4,
      y = round(ledge.top - p.y)
    wall(b, c, ground, x, x + 46, y, c.shade)
    for (let j = y + 12; j < ground(x) - 11; j += 16) {
      d(c.ink, x + 4, j, 39, 16)
      d(c.wood, x + 5, j + 1, 37, 13)
      d(c.grain, x + 19, j + 4, 10, 4)
    }
  }
  for (const x of [-65, 61]) {
    brace(b, c, x, -135, x, ground(x), c.shade, 9)
    for (const v of [-131, -124, -76, -71]) d(c.grain, x - 7, v, 16, 3)
  }
  for (const x of [-49, 41]) bay(b, c, x - 8, -34, 19, 85, 1, 9, c.dark, c.grain)
  for (const [r, tone] of [
    [51, c.ink],
    [48, c.shade],
    [44, c.grain],
    [42, c.dark],
    [37, c.rope],
    [34, c.cloth],
  ])
    disk(tone, 31, -94, r - 5)
  for (let i = 0; i < 60; i++) {
    const a = (PI * i) / 30
    disk(i % 5 ? c.wood : c.dark, 31 + 26 * sin(a), -94 + 26 * cos(a), i % 5 ? 1 : 2)
  }
  d(c.ink, -35, -124, 14, 45)
  d(c.iron, -33, -122, 10, 39)
  port(b, c, -91, -57, 16, c.steel)
}

export function stationLife(b, c, p, t, lit, finds) {
  const { d, disk, line } = b
  if (p.plan === 'loft') {
    for (const [r, a] of [
      [20, 3.96 + t * 0.005],
      [23, 5.9 + t * 0.063],
      [24, lit ? t * 1.28 : t * 0.23],
    ]) {
      line(r === 24 ? c.red : c.ink, 30, -95, 30 + sin(a) * r, -95 + cos(a) * r, r === 24 ? 1 : 3)
    }
    disk(c.ink, 31, -94, 5)
    disk(c.grain, 31, -94, 3)
    const s = sin(t * 3.3),
      x = -46 + 8 * s,
      y = -46 - 2 * s * s
    line(c.ink, -47, -90, x - 1, y, 4)
    line(c.rope, -46, -90, x, y, 2)
    wheel(b, c, -45, -111, 17, -t * 0.31)
    disk(c.ink, x, y, 10)
    disk(c.grain, x, y, 8)
    disk(c.cloth, x - 2, y - 3, 3)
  } else if (p.plan === 'gantry') {
    const y = lit ? -162 : -182,
      col = lit ? '#b1fac0' : '#ff9060'
    disk(col, 124, y, 6)
    halo(b.ctx, 124, y, 28 + round(sin(t * 2) * 3), col)
    const x = lit ? 145 : 160,
      v = lit ? -145 : -175
    brace(b, c, 128, -175, x, v, c.red, 7)
    d(c.cloth, x - 4, v - 4, 4, 9)
  } else if (p.plan === 'sorting') {
    for (let i = 0; i < 48; i++) {
      const y = -199 + 4 * sin(t * 2 - i * 0.067) + i * 0.19,
        h = 9 - i * 0.11
      d(c.ink, -100 - i, y - h - 2, 1, 2 * h + 4)
      d(i % 18 < 9 ? c.red : c.cloth, -100 - i, y - h, 1, 2 * h)
      d(c.ink + '46', -100 - i, y + h * 0.34, 1, h * 0.66)
    }
    if (lit) for (const x of [-71, 70]) halo(b.ctx, x, -46, 41, '#ffcf85')
    if (lit || finds.has('nightpost')) note(b, c, 56, -81)
  }
}
