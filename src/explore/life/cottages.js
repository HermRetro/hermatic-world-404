import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { lamp, post, lineOf, flowers } from './craft.js'
import { wall, tiles, peak, bay, brace, flue, plume } from './masonry.js'

const { sin, cos, round, abs, PI } = Math

// The riverside oven, chimney, lean-to and bread sign already live on the
// lake bank. Continue the tile courses up to a short ridge above the oven.
export function bakery(b, c) {
  const { d, disk, line } = b
  tiles(b, c, -33, 109, -143, -106, 17, c.night ? '#633746' : '#ad4945')
  d(c.ink, -17, -145, 89, 5)
  for (let u = 0; u < 3; u++) {
    const x = 61 + 30 * u
    d(c.shade, x - 10, -20, 21, 3)
    disk(c.shade, x, -23, 7, 3)
    disk('#dc8750', x, -24, 6, 3)
    for (let i = -1; i < 2; i++) line(c.cloth, x + i * 3, -26, x + i * 3 - 1, -24)
  }
  // Painted scallops shelter the display, clear of the door and sill.
  for (let j = 0; j < 12; j++) {
    const x = 46 + j * 8
    const col = j % 2 ? c.rope : c.red
    d(c.ink, x - 1, -63, 10, 10)
    disk(c.ink, x + 3, -55, 5)
    disk(col, x + 3, -55, 4)
    d(col, x, -62, 8, 7)
    d(c.ink + '46', x, -55, 8, 2)
  }
  d(c.shade, 46, -64, 95, 3)
  for (let i = 0; i < 5; i++) {
    const x = 9 + i * 11
    d(c.ink, x, -132, 8, 15)
    for (let y = -131; y < -117; y += 4) d(c.wood, x + 1, y, 6, 2)
  }
}
function logEnds(b, c, x, top, foot) {
  for (let y = top; y < foot + 6; y += 12) {
    b.disk(c.ink, x, y, 8)
    b.disk(c.wood, x, y, 6)
    b.disk(c.grain, x + 1, y, 5)
    b.disk(c.shade, x + 1, y, 3)
    b.d(c.rope, x - 1, y - 1, 3)
  }
}
export function lodge(b, c, p, ground) {
  const { d, line, disk } = b
  flue(b, c, 71, -205, -54, 31, c.wood)
  wall(b, c, ground, -126, 119, -103, c.shade)
  tiles(b, c, -141, 136, -131, -93, 32, c.pine)
  wall(b, c, ground, -85, 42, -187, c.wood)
  for (let y = -182; y < 7; y += 12) {
    d(c.dark, -86, y, 130, 11)
    d(c.shade, -86, y + 1, 130, 8)
    d(c.wood, -86, y + 1, 130, 3)
  }
  for (const x of [-84, 41]) logEnds(b, c, x, -172, ground(x))
  peak(b, c, -103, 64, -21, -248, -184, c.shade, c.wood)
  for (const s of [-1, 1]) {
    brace(b, c, -21 + s * 9, -206, -21 + s * 44, -187, c.wood, 4)
    bay(b, c, s < 0 ? -69 : 8, -156, 17, 21, 1, 6)
  }
  // The great lintel carries the same stag as the hearth.
  d(c.ink, -47, -120, 85, 42)
  d(c.dark, -44, -118, 79, 37)
  for (let q of [-1, 1]) {
    for (const [a, y, u, v] of [
      [6, -95, 27, -108],
      [25, -106, 29, -116],
      [14, -100, 14, -111],
      [25, -105, 32, -103],
    ]) {
      line(c.rope, q * a, y, q * u, v, 2)
    }
  }
  for (const q of [-1, 1]) {
    line(c.wood, q * 4, -97, q * 12, -102, 3)
    line(c.wood, q * 5, -96, q * 11, -97, 2)
  }
  disk(c.wood, 0, -94, 8, 11)
  for (const q of [-1, 1]) disk(c.ink, q * 4, -95, 1)
  disk(c.grain, 0, -89, 6, 5)
  disk(c.ink, 0, -87, 3, 2)
  bay(b, c, 62, -29, 44, 47, 3, 5)
  bay(b, c, -70, -25, 29, 41, 2)
  for (const x of [-122, -86, 43, 112]) post(b, c, x, -84, ground(x))
  // Split logs under the projecting woodshed.
  d(c.ink, -185, -45, 47, 48)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const x = -181 + i * 11 + (j % 2) * 4
      disk(c.wood, x, -5 - j * 10, 5)
      disk(c.grain, x, -5 - j * 10, 4)
      disk(c.shade, x + 1, -5 - j * 10, 2)
    }
  for (const x of [-179, -141]) post(b, c, x, -44, ground(x))
  for (const u of [-111, -67]) brace(b, c, u, -90, u + 23, -65, c.wood, 4)
  lamp(b, c, 84, -86)
}
export function chalet(b, c, p, ground) {
  const { d, line, disk } = b
  const frost = blend(c.ice, '#ecf6ff', c.night ? 0.22 : 0.68)
  flue(b, c, -67, -181, -75, 19, c.iron)
  wall(b, c, ground, -106, 111, -71, c.iron, true)
  // The rafters reach almost to the ground. Amber paper fills the gaps.
  hull(b, c.ink, [
    [-124, -36],
    [-9, -258],
    [120, -36],
  ])
  hull(b, c.shade, [
    [-116, -38],
    [-9, -246],
    [114, -38],
  ])
  for (const q of [-1, 1]) {
    const end = q < 0 ? -121 : 118
    for (let j = 0; j < 3; j++) {
      const x = q < 0 ? -71 + j * 16 : 31 + j * 16
      const h = round(157 - 1.62 * abs(x + 12))
      bay(b, c, x, -48, 12, h, 1, 0, j === 1 ? '#f9b168' : '#e8905c', c.shade)
    }
    brace(b, c, -9, -249, end, -38, c.iron, 15)
    line(frost, -13, -256, end - 4, -47, 9)
    for (let j = 1; j < 21; j++) {
      const x = round(-9 + ((end + 9) * j) / 20)
      const y = round(-250 + (210 * j) / 20)
      disk(frost, x, y - 4, 6 + 3 * sin(j * 9), 8)
      if (j > 14 && j % 2) d(c.ice, x, y, 2, 12 + (j % 5))
    }
    disk(frost, end, -38, 11, 7)
    post(b, c, end - q * 14, -43, ground(end - q * 14))
  }
  d(c.ink, -56, -130, 107, 7)
  for (let j = -3; j <= 3; j++) {
    const y = -116 + j * 7
    const r = round(25 * Math.sqrt(1 - (j / 4) ** 2))
    d(c.ink, -r, y, 2 * r, 8)
    d(c.grain, 2 - r, y + 1, 2 * r - 4, 6)
    d('#ffe49d', -r * 0.57, y + 1, 1.13 * r, 6)
  }
  d(c.ink, -12, -144, 24, 7)
  d(c.ink, -11, -89, 22, 8)
  halo(b.ctx, 0, -111, 91, '#ffaa4b')
  tiles(b, c, -41, 41, -82, -67, 11, c.iron)
  for (let x = -41; x < 44; x += 6) disk(frost, x, -71, 5, 4 + (x % 3))
  for (let x = -105; x < 117; x += 17) if (abs(x) > 35) disk(frost, x, ground(x) - 1, 16, 7 + 4 * sin(x))
}

function honeyPane(b, c, x, y, r, col) {
  for (const [n, tint] of [
    [r, c.ink],
    [r - 2, c.wood],
    [r - 3, col],
  ]) {
    hull(
      b,
      tint,
      Array.from({ length: 6 }, (_, i) => [x + cos((i * PI) / 3) * n, y + sin((i * PI) / 3) * n]),
    )
  }
  b.line(c.cloth, x - r * 0.46, y - 2, x - 2, y - r * 0.5, 2)
}

export function apiary(b, c, p, ground) {
  const { d, disk, rnd } = b
  wall(b, c, ground, -94, 99, -89, c.wood)
  // A coiled straw skep, swollen around the comb windows.
  for (let j = 0; j <= 72; j++) {
    const f = j / 72,
      r = round(48 + 65 * Math.sqrt(1 - (1 - f) ** 2)),
      x = round(-31 + 32 * f)
    const y = -144 + j
    const seam = j % 8
    d(c.ink, x - r - 3, y, 2 * r + 6, 6)
    d(seam === 7 ? c.dark : c.wood, x - r, y, 2 * r)
    if (seam < 7) {
      d(c.shade, x - r, y, round(r * 0.32))
      d(seam < 2 ? c.rope : c.grain, x - r * 0.4, y, r * 1.29)
      if (seam === 5) d(c.shade + '95', x - r, y, r * 2)
    }
    if (seam === 3)
      for (let i = 0; i < 25; i++) d(c.rope + '85', x + (rnd() * 2 - 1) * (r - 5), y - 1, 1, 3)
    for (const q of [-0.77, 0.56]) {
      const u = x + round(r * q)
      d(c.shade, u - 3, y, 7)
      d(c.rope, u - 1, y, 3)
      d(c.wood, u - 1 + (j % 4), y)
    }
  }
  for (const s of [-1, 1]) {
    for (const [x, y] of [
      [42, -47],
      [63, -35],
      [63, -59],
      [84, -47],
    ])
      honeyPane(b, c, s * x, y, 14, y === -47 ? c.rope : c.grain)
    post(b, c, 93 * s, -69, ground(93 * s))
    halo(b.ctx, s * 66, -46, 53, '#ffb653')
  }
  lineOf(b, c.pine, -92, -77, -25, -74, 14, 3)
  lineOf(b, c.pine, 26, -74, 99, -80, 15, 3)
  for (let i = 0; i < 36; i++) {
    const x = -94 + i * 5
    if (abs(x) < 31) continue
    const y = -65 - 10 * ((abs(x) - 62) / 35) ** 2
    disk(i % 3 ? c.pine : c.sage, x, y, 5, 4)
    if (i % 4 === 1) disk(c.cloth, x, y + 3, 3)
  }
  disk(c.ink, 15, -96, 15, 14)
  disk(c.wood, 15, -96, 13, 12)
  disk(c.dark, 15, -96, 10)
  d(c.ink, -3, -89, 36, 6)
  d(c.grain, -1, -88, 32, 2)
}

export function cottageLife(b, c, p, t, lit) {
  if (p.plan === 'lodge') {
    plume(b, c, 71, -210, t, 26)
    flowers(b, c, -55, -15, t, lit)
  }
  if (p.plan === 'chimney') {
    plume(b, c, -67, -186, t, -44)
    halo(b.ctx, 0, -110, 62, lit ? '#ffe499' : '#f48841')
  }
  if (p.plan === 'garden') {
    for (let j = 0; j < (lit ? 5 : 2); j++) {
      const x = 15 + (1 - cos(t * 0.88 + 2 * j)) * 43,
        y = -94 + 17 * sin(t * 1.68 + j)
      b.disk(c.ink, x, y, 4, 3)
      b.d(c.rope, x - 1, y - 2, 2, 5)
      b.disk(c.ice, x + 1, y - 3, 2, 1 + abs(sin(t * 14)))
    }
  }
  if (p.plan === 'kiln' && lit) for (const x of [61, 91, 121]) halo(b.ctx, x, -32, 42, '#ffa74f')
}
