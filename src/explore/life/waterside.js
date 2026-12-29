import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { lineOf, wheel } from './craft.js'
import { hangingLight, boards, curtain } from './hearths.js'
import { folded, jar, tuft } from './fittings.js'

const { sin, cos, PI, abs, round } = Math
function buoy(b, c, x, y, r) {
  for (const [w, col] of [
    [r + 2, c.ink],
    [r, c.rope],
    [r - 6, c.red],
    [r - 9, c.ink],
    [r - 11, c.dark],
  ])
    b.disk(col, x, y, w)
  for (const a of [0, PI / 2, PI, PI * 1.5])
    b.line(
      c.red,
      x + cos(a) * (r - 8) - 2,
      y + sin(a) * (r - 8) - 2,
      x + cos(a) * (r - 1) - 2,
      y + sin(a) * (r - 1) - 2,
      5,
    )
}
function catchNet(b, c, x, y, w, sag) {
  const { line, disk } = b
  for (let j = 0; j <= 4; j++) lineOf(b, c.steel + 'ac', x, y + j * 8, x + w, y + j * 8, sag)
  for (let i = 0; i <= 16; i++) {
    const u = x + (i * w) / 16,
      v = y + (sag * i * (16 - i)) / 64
    line(c.steel + 'bc', u, v, u, v + 32)
    if (i % 2 === 0) disk(i % 4 ? c.rope : c.red, u, v, 3, 4)
  }
}
const portholes = {
  keel: [
    [-209, -217, 39],
    [-85, -256, 36],
    [60, -216, 36],
    [211, -163, 35],
  ],
  pond: [
    [-255, -84, 35],
    [-128, -83, 34],
    [84, -115, 32],
    [187, -128, 24],
  ],
}
function hullRoom(b, c, p) {
  const { d, disk, line } = b
  const wreck = p.plan === 'keel'
  boards(b, c, -398, -493, 796, 499, wreck ? c.iron : c.shade)
  // Ribs follow the turn of the hull instead of a square stud wall.
  for (let i = -3; i <= 3; i++) {
    const x = 114 * i
    for (const [u, w, col] of [
      [-10, 19, c.ink],
      [-7, 13, wreck ? c.iron : c.shade],
      [-6, 2, wreck ? c.steel : c.wood],
    ]) {
      for (let j = 0; j < 484; j++) {
        const dx = x * (0.67 + 0.33 * Math.min(1, j / 253) ** 0.45)
        d(col, dx + u, -j, w)
      }
    }
  }
  for (const [x, y, r] of portholes[p.plan]) {
    for (const [k, col] of [
      [r + 4, c.ink],
      [r + 1, c.wood],
      [r - 2, c.grain],
      [r - 5, c.ink],
      [r - 8, c.pine],
    ])
      disk(col, x, y, k)
    for (let i = 0; i < 10; i++)
      disk(c.ink, x + (r - 2) * cos((i * PI) / 5), y + (r - 2) * sin((i * PI) / 5), 1)
    for (let j = 1; j < r - 9; j++)
      d(
        c.ink + '66',
        x - round(Math.sqrt((r - 9) ** 2 - j ** 2)),
        y + j,
        2 * round(Math.sqrt((r - 9) ** 2 - j ** 2)),
      )
    halo(b.ctx, x, y, r + 32, '#53d6dd')
  }
  if (wreck) {
    const x = 70
    d(c.ink, x - 12, -470, 26, 470)
    d(c.shade, x - 10, -468, 18, 468)
    d(c.wood, x - 9, -468, 4, 468)
    for (let y = -447; y < 0; y += 73) d(c.grain, x - 13, y, 27, 4)
    for (let i = -3; i <= 3; i++) lineOf(b, c.shade, x, -421 + i * 8, -244, -182 + i * 2, 42, 2)
    wheel(b, c, -104, -62, 38)
    for (let j = 0; j < 10; j++) {
      const a = (j * PI) / 5
      line(c.grain, -104 + 36 * cos(a), -62 + 36 * sin(a), -104 + 47 * cos(a), -62 + 47 * sin(a), 3)
    }
    // The diver sleeps in a hammock slung aft.
    for (const x of [-241, -147]) {
      d(c.shade, x - 4, -144, 9, 144)
      d(c.wood, x - 3, -144, 2, 144)
      d(c.rope, x - 5, x === -241 ? -84 : -76, 11, 4)
    }
    for (let i = 0; i < 11; i++) lineOf(b, i < 3 ? c.grain : c.rope, -241, -83, -147, -75, 27 + i, 2)
    disk(c.cloth, -217, -61, 12, 5)
    hangingLight(b, c, -35, -146, -69, '#58ddd8')
    buoy(b, c, 311, -315, 29)
    catchNet(b, c, 145, -395, 158, 36)
  } else {
    buoy(b, c, -39, -153, 23)
    catchNet(b, c, -206, -152, 151, 23)
    hangingLight(b, c, 38, -205, -83)
    // The small family dinghy on a pair of trestles.
    for (const x of [194, 248]) {
      for (const s of [-1, 1]) {
        line(c.ink, x + s * 17, 0, x - s * 12, -63, 8)
        line(c.wood, x + s * 17, 0, x - s * 12, -63, 4)
      }
      disk(c.grain, x, -37, 3)
    }
    d(c.ink, 177, -62, 94, 8)
    d(c.wood, 179, -61, 90, 4)
    hull(b, c.ink, [
      [159, -85],
      [294, -85],
      [276, -60],
      [183, -60],
    ])
    hull(b, c.red, [
      [166, -82],
      [289, -82],
      [274, -64],
      [184, -64],
    ])
    d(c.rope, 168, -80, 118, 3)
    line(c.wood, 192, -75, 266, -100, 3)
    line(c.grain, 252, -98, 274, -105, 6)
  }
}
function weaver(b, c) {
  const { d, line, disk } = b
  boards(b, c, -362, -411, 745, 417, c.pine)
  for (let i = 0; i < 6; i++) {
    const x = -316 + i * 109
    d(c.ink, x, -282, 85, 209)
    d(c.pine, x + 3, -279, 79, 202)
    for (let u = 6; u < 75; u += 7) {
      const top = -123 - 82 * b.rnd()
      line(c.dark, x + u, -77, x + u - 3, top, 3)
      disk(c.shade, x + u - 3, top, 2, 9)
    }
    d(c.dark, x, -202, 85, 5)
    d(c.wood, x, -74, 83, 4)
  }
  catchNet(b, c, -308, -141, 204, 24)
  for (let i = -1; i <= 1; i++) {
    const x = 94 + i * 31
    for (let j = -3; j <= 3; j++)
      line(j % 2 ? c.wood : c.sage, x + 2 * j, -5, x + 4 * j, -72 + 8 * sin(j + i), 2)
    d(c.ink, x - 14, -38, 29, 37)
    for (let j = -36; j < 0; j += 4) d(j % 3 ? c.wood : c.grain, x - 13, j, 27, 3)
  }
  hangingLight(b, c, -172, -206, -114)
  hangingLight(b, c, 209, -210, -96, '#90dada')
  lineOf(b, c.ink, 4, -179, 238, -150, 29, 2)
  for (let i = 0; i < 8; i++) {
    const u = 24 + i * 25,
      f = (u - 4) / 234,
      v = -179 + 29 * f + 116 * f * (1 - f)
    d(c.rope, u, v, 1, 15)
    disk(i % 2 ? c.red : c.grain, u, v + 16, 4, 8)
  }
}
function spring(b, c) {
  const { d, line, disk } = b
  // Deep stone alcoves with a turquoise water line behind the step wall.
  for (let i = -3; i <= 3; i++) {
    const x = 103 * i,
      y = -127 - round(94 * cos(i * 0.5))
    for (let q = -50; q <= 50; q++) {
      const top = round(y - Math.sqrt(2500 - q * q))
      d(c.iron, x + q, top, 1, -top)
      if (abs(q) < 41) d(c.dark, x + q, top + 16, 1, -top - 16)
    }
    for (let j = y; j < 0; j += 11) d(c.steel + '6e', x - 49, j, 9, 9)
    d(c.pine, x - 41, -37, 82, 37)
    for (let j = 0; j < 8; j++)
      d(c.ice + '64', x - 36 + b.rnd() * 52, -36 + b.rnd() * 22, 10 + b.rnd() * 10)
    if (i === -2 || i === 0) curtain(b, c, x - 42, y + 7, 83, 86, c.pine)
  }
  for (const x of [274, 320]) {
    d(c.iron, x - 11, -194, 22, 165)
    d(c.steel, x - 6, -194, 7, 165)
    disk(c.ink, x, -111, 12)
    disk(c.wood, x, -111, 9)
    line(c.wood, x, -108, x - 23, -92, 6)
  }
  folded(b, c, -227, -39, 35, c.ice)
  folded(b, c, 150, 0, 34, c.pine)
  hangingLight(b, c, -109, -185, -117, '#48f6e6')
  hangingLight(b, c, 214, -164, -85, '#ffca7a')
  jar(b, c, -64, 0, c.pine, 22)
  tuft(b, c, -64, -20, 26)
}
function pump(b, c) {
  const { d, disk, line } = b
  for (let i = 0; i < 3; i++) {
    const x = -203 + i * 178
    d(c.ink, x - 37, -373, 74, 374)
    d(c.iron, x - 32, -373, 64, 373)
    d(c.pine, x - 26, -328, 52, 317)
    for (let j = -313; j < 0; j += 16) d(c.steel, x - 25, j, j % 3 === 0 ? 12 : 5, 2)
    d(c.steel, x + 12, -336, 7, 328)
    for (let y = -346; y < 0; y += 103) {
      d(c.ink, x - 39, y, 78, 15)
      d(c.iron, x - 36, y + 2, 72, 7)
      for (const q of [-28, 28]) disk(c.steel, x + q, y + 6, 2)
    }
  }
  for (const y of [-130, -105]) {
    d(c.ink, -305, y, 676, 13)
    d(c.wood, -305, y + 3, 676, 7)
    d(c.grain, -305, y + 4, 676, 2)
  }
  for (const u of [-264, -105, 322]) {
    d(c.ink, u - 7, -179, 15, 54)
    d(c.wood, u - 4, -171, 9, 45)
    d(c.grain, u - 3, -171, 2, 45)
    disk(c.ink, u, -195, 32)
    disk(c.wood, u, -195, 29)
    disk(c.rope, u, -195, 25)
    for (let i = 0; i < 9; i++)
      disk(i > 6 ? c.red : c.shade, u - 20 * cos((i * PI) / 8), -195 - 20 * sin((i * PI) / 8), 2)
    line(c.ink, u, -195, u + 13 * cos(u), -211, 3)
    disk(c.iron, u, -195, 4)
  }
  hangingLight(b, c, 72, -144, -68, '#75fded')
}
export function waterside(b, c, p) {
  if (p.plan === 'well') pump(b, c)
  else if (p.plan === 'steam') spring(b, c)
  else if (p.plan === 'fishtrap') weaver(b, c)
  else hullRoom(b, c, p)
}

export function currents(b, c, p, t, open) {
  const { disk, d } = b
  if (p.plan === 'well') {
    for (let i = 0; i < 20; i++) {
      const x = -208 + (i % 3) * 178 + 10 * cos(t + i)
      const y = -23 - ((t * (open ? 37 : 8) + i * 66) % 277)
      disk('#8af8ee53', x, y, 4 + (i % 4))
      disk(c.ice, x - 1, y - 1, 1)
    }
    wheel(b, c, 307, -42, 39, open ? t * 0.4 : 0)
  }
  if (p.plan === 'steam') {
    for (const x of [251, 297]) {
      for (let q = 0; q < 3; q++) d('#94fee573', x + q * 2, -91, 2, 60)
      for (let i = 0; i < 6; i++) {
        const r = (t * 0.29 + i / 6) % 1
        disk('#a8efee35', x + 13 * cos(r * 5 + i), -34 - r * 103, 5 + 11 * r, 4 + 4 * r)
      }
    }
  }
  for (const [x, y] of portholes[p.plan] ?? []) {
    const u = x + cos(t * 0.69 + x) * 11,
      v = y + sin(t * 1.8 + y) * 6
    const q = sin(t * 0.69 + x) > 0 ? 1 : -1
    disk(c.grain, u, v, 8, 4)
    hull(b, c.wood, [
      [u + 5 * q, v],
      [u + 12 * q, v - 5],
      [u + 12 * q, v + 5],
    ])
    disk(c.ink, u - 4 * q, v - 1, 1)
  }
  if (p.plan === 'fishtrap') {
    for (let j = 0; j < 13; j++) {
      const x = 85 + 158 * sin(j * 1.3 + t * 0.21),
        y = -131 + 64 * sin(t * 0.5 + j)
      disk(c.sage, x, y, 1)
      halo(b.ctx, x, y, 14, c.sage)
    }
  }
}
