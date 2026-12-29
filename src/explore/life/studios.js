import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { lineOf, note } from './craft.js'
import { curtain, boards, hangingLight } from './hearths.js'
import { jar } from './fittings.js'

const { sin, cos, PI, round } = Math
function folios(b, c, x, y, n) {
  for (let i = 0; i < n; i++) {
    const u = x + round(4 * cos(i * 16)),
      v = y - 6 - 6 * i
    b.d(c.ink, u - 12, v, 25, 7)
    b.d(i % 2 ? c.red : c.pine, u - 11, v, 24, 6)
    b.d(c.rope, u - 8, v + 1, 21, 4)
    b.d(c.grain, u - 7, v + 1, 16)
  }
}
function globe(b, c, x, y, r) {
  const { disk, line, d } = b
  const v = y - r - 16
  d(c.wood, x - 4, y - 24, 9, 24)
  d(c.grain, x - 17, y - 5, 34, 4)
  disk(c.ink, x, v, r + 8)
  disk(c.grain, x, v, r + 6)
  disk(c.dark, x, v, r + 4)
  disk(c.pine, x, v, r)
  for (let j = -r + 2; j < r - 1; j++) {
    const w = round(Math.sqrt(r * r - j * j)) - 2
    for (let i = -w; i <= w; i++) {
      if (sin(i * 0.19 + j * 0.15) + cos(j * 0.27 - i * 0.08) + sin(i * 0.32 - j * 0.12) > 0.73)
        d(c.sage, x + i, v + j)
    }
  }
  for (let j = -2; j <= 2; j++)
    lineOf(b, c.steel + 'aa', x - r * 0.83, v + j * r * 0.29, x + r * 0.83, v + j * r * 0.29, 4)
  line(c.wood, x - r * 0.52, v + r + 5, x + r * 0.52, v - r - 8, 2)
  disk(c.rope, x + r * 0.52, v - r - 8, 3)
}
function manuscripts(b, c, p) {
  const { d, line, disk } = b
  if (p.plan === 'archive') {
    boards(b, c, -377, -87, 721, 92)
    // The big paper chart is spooled, pegged and marked up by hand.
    for (const x of [-274, 268]) {
      d(c.ink, x - 9, -389, 18, 322)
      d(c.wood, x - 6, -388, 12, 323)
      d(c.grain, x - 4, -379, 3, 309)
      disk(c.grain, x, -67, 8)
    }
    for (const [x, y] of [
      [-90, -93],
      [81, -155],
      [174, -83],
      [69, -282],
    ]) {
      d(c.wood, x - 1, y - 13, 3, 13)
      disk(c.red, x, y - 13, 5)
      disk(c.rope, x - 1, y - 14, 2)
    }
    globe(b, c, 87, -144, 43)
    hangingLight(b, c, 55, -144, -78)
    for (let i = 0; i < 6; i++) {
      const x = 257 + i * 8,
        y = -67 + 15 * cos(i)
      line(c.wood, x - 7, -8, x, y, 7)
      line(c.rope, x - 6, -8, x + 1, y, 4)
      disk(c.wood, x + 3, y, 4)
    }
    d(c.shade, 243, -32, 58, 32)
    d(c.wood, 243, -32, 58, 6)
    folios(b, c, -65, 0, 4)
  } else {
    // A shaded reading bay, held open by the gallery above. A second,
    // much smaller chair faces the keeper's.
    for (const x of [-153, -70, 148]) {
      const y = x < 0 ? -104 : -103
      d(c.ink, x - 28, y, 54, -y)
      d(c.shade, x - 25, y + 3, 48, -y - 3)
      disk(c.red, x, y + 15, 19, 14)
      d(c.wood, x - 18, y + 15, 36, 50)
      d(c.dark, x - 15, y + 23, 30, 42)
    }
    for (const [x, r] of [
      [-166, 24],
      [128, 17],
    ]) {
      disk(c.ink, x, -30, r, r + 5)
      disk(c.pine, x, -29, r - 4, r)
      d(c.ink, x - r, -14, 2 * r, 8)
      d(c.wood, x - r, -14, 2 * r, 4)
      for (const s of [-1, 1]) d(c.wood, x + (r - 5) * s, -23, 4, 23)
    }
    hangingLight(b, c, -91, -137, -82, '#ff9c3b')
    hangingLight(b, c, 202, -273, -84, '#ffa743')
    folios(b, c, -45, 0, 7)
    folios(b, c, 190, -42, 4)
    folios(b, c, 222, -42, 2)
    curtain(b, c, -135, -406, 210, 81, c.red)
    disk(c.wood, -48, -370, 22)
    disk(c.ink, -48, -370, 18)
    for (let s = -1; s <= 1; s += 2)
      hull(b, c.rope, [
        [-48, -376],
        [-48 + 13 * s, -380],
        [-48 + 13 * s, -368],
        [-48, -364],
      ])
  }
}
function film(b, c) {
  const { d, disk, line } = b
  // The throw runs from the real counter projector to the far wall.
  boards(b, c, -376, -101, 700, 101)
  d(c.ink, 222, -100, 90, 52)
  d(c.iron, 227, -97, 81, 47)
  d(c.steel, 229, -97, 77, 2)
  curtain(b, c, 222, -99, 90, 50, c.red)
  for (const x of [-178, -120]) {
    d(c.ink, x - 25, -52, 49, 40)
    disk(c.shade, x, -46, 21, 13)
    d(c.shade, x - 21, -46, 42, 31)
    d(c.wood, x - 19, -46, 38, 4)
    for (const q of [-1, 1]) line(c.wood, x + q * 18, -18, x + q * 18, 0, 4)
    d(c.red, x - 25, -21, 50, 7)
  }
  // Strips pegged to dry, with one exposure missing.
  disk(c.grain, -75, -261, 4)
  disk(c.grain, 199, -213, 4)
  lineOf(b, c.wood, -75, -261, 199, -213, 31, 2)
  for (let i = 0; i < 8; i++) {
    const x = -48 + i * 30,
      f = (x + 75) / 274,
      v = -261 + 48 * f + 124 * f * (1 - f)
    d(c.grain, x, v - 3, 3, 10)
    if (i === 4) continue
    d(c.ink, x - 10, v + 5, 23, 29)
    d(c.shade, x - 8, v + 7, 19, 21)
    disk(c.rope, x + 3, v + 15, 5)
    disk(c.shade, x + 1, v + 13, 4)
  }
  hangingLight(b, c, -48, -144, -75, '#fa5344')
}
function drawing(b, c) {
  const { line, d, disk } = b
  // Tailor's pins and thread hold the unfinished elevation on the board.
  const x = 214,
    y = -184
  d(c.ink, x - 87, y - 53, 174, 122)
  d('#334975', x - 83, y - 49, 166, 114)
  for (let j = 0; j < 5; j++) {
    const u = x - 74 + 29 * j,
      v = y + 48
    const h = 24 + 25 * sin(j * 0.7)
    for (const s of [-1, 1]) {
      line(c.steel, u + 12, v - h - 18, u + 12 + s * 12, v - h)
      line(c.steel, u + 12 + s * 12, v - h, u + 12 + s * 12, v)
      d(c.steel, u + 10 + s * 5, v - h + 6, 4, 7)
    }
    line(c.steel, u, v, u + 24, v)
  }
  for (const s of [-1, 1]) {
    disk(c.red, x + 76 * s, y - 43, 4)
    disk(c.rope, x + 76 * s - 1, y - 44, 1)
  }
  disk(c.grain, 38, -216, 3)
  lineOf(b, c.steel, -355, -200, 38, -216, 16)
  for (let j = 0; j < 5; j++) {
    const u = -300 + j * 74,
      v = -200 - 16 * ((u + 355) / 393) + 64 * ((u + 355) / 393) * (1 - (u + 355) / 393)
    d(c.iron, u, v, 32, 42)
    line(c.ice, u + 3, v + 28, u + 24, v + 6)
    disk(c.ice, u + 11, v + 12, 5)
    d(c.grain, u + 13, v - 4, 4, 10)
  }
  // A splayed compass rests on top of the ink tin.
  for (const s of [-1, 1]) {
    line(c.ink, -90, -113, -90 + s * 15, -52, 6)
    line(c.grain, -89, -112, -89 + s * 15, -50, 3)
  }
  disk(c.wood, -87, -112, 9)
  disk(c.rope, -87, -112, 4)
  for (let j = 0; j < 4; j++) {
    const x = 275 + 3 * j
    line(j % 2 ? c.grain : c.red, x, -18, x + 11 * j - 16, -64 + 12 * cos(j), 4)
  }
  jar(b, c, 280, 0, c.iron, 28)
  hangingLight(b, c, -11, -280, -91, '#85c9ff')
  halo(b.ctx, 211, -178, 108, '#547cf2')
}
function chapel(b, c) {
  const { d, disk, line } = b
  // Stained glass above the organ console. The repeated colours echo
  // the little pipes in the player-facing keyboard.
  for (const [x, y, r] of [
    [-10, -410, 64],
    [-47, -77, 45],
    [254, -237, 55],
  ]) {
    disk(c.ink, x, y, r + 7)
    disk(c.wood, x, y, r + 3)
    disk(c.dark, x, y, r)
    for (let i = 0; i < 10; i++) {
      const a = (PI * i) / 5
      const u = x + r * 0.65 * cos(a),
        v = y + r * 0.65 * sin(a)
      disk(i % 2 ? c.pine : c.red, u, v, r * 0.18)
      line(c.wood, x, y, u, v, 2)
    }
    disk(c.rope, x, y, r * 0.19)
    halo(b.ctx, x, y, 94, '#ec8d49')
  }
  for (const x of [-291, -198, -107]) {
    d(c.ink, x - 31, -27, 62, 27)
    d(c.shade, x - 29, -23, 58, 18)
    d(c.wood, x - 32, -27, 64, 5)
    for (const k of [-25, 21]) d(c.grain, x + k, -28, 4, 21)
  }
  for (const x of [-271, -164, 143, 237]) {
    const y = x < 0 ? -121 : -258
    hangingLight(b, c, x, -544, y, '#ff9a47')
  }
  d(c.wood, -104, -64, 25, 5)
  d(c.ink, -93, -60, 4, 60)
  note(b, c, -92, -70)
}
export function studios(b, c, p) {
  if (p.plan === 'stacks' || p.plan === 'archive') manuscripts(b, c, p)
  if (p.plan === 'negative') film(b, c)
  if (p.plan === 'rubber') drawing(b, c)
  if (p.plan === 'organ') chapel(b, c)
}
export function projection(b, c, t) {
  const k = Math.floor(t * 4) % 6
  const x = 247 + k * 7,
    y = -76 + 4 * cos(t * 2)
  b.d('#ffdeb777', 234, -93, 65, 40)
  b.disk(c.rope, x, y, 12)
  b.disk(c.iron, x - 5, y - 4, 10)
  for (let i = 0; i < 5; i++) b.pine(243 + i * 11, -53, 11 + 8 * sin(i), c.iron)
  halo(b.ctx, 257, -72, 60, '#fcb280')
}
