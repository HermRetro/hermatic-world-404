import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { wall, brace, twinkle } from './masonry.js'
const { sin, cos, PI, round, abs } = Math

// One room per volume. Exposed page edges alternate with gilt spines.
function volume(b, c, x, y, w, h, dye, pages) {
  const { d, disk, rnd, line } = b
  const u = x + w
  d(c.ink, x, y, w, h)
  d(dye, x + 2, y + 2, w - 4, h - 4)
  d(c.rope + '88', x + 5, y + 3, w - 10, 2)
  d(c.dark, x + 4, y + h - 6, w - 8, 4)
  if (pages) {
    d(c.ink, x + 7, y + 7, w - 7, h - 14)
    d(c.rope, x + 13, y + 9, w - 19, h - 18)
    for (let i = y + 10; i < y + h - 10; i += 3) {
      d(c.wood + 'a8', x + 14, i, w - 20)
      d(c.cloth, x + 17, i + 1, (w - 25) * rnd())
    }
    return
  }
  for (const edge of [x + 11, x + 22, u - 28, u - 17]) {
    d(c.dark, edge, y + 2, 8, h - 5)
    d(c.grain, edge + 2, y + 3, 4, h - 8)
    d(c.cloth, edge + 2, y + 6, 2, 7)
  }
  for (const a of [x + 34, u - 33]) {
    disk(c.ink, a, y + h / 2, 6)
    line(c.rope, a, y + h / 2 - 4, a, y + h / 2 + 4)
    line(c.rope, a - 4, y + h / 2, a + 4, y + h / 2)
  }
}
export function library(b, c, p, ground) {
  const { d, disk } = b
  wall(b, c, ground, -97, 93, -35, c.shade)
  volume(b, c, -105, -46, 205, 46, c.pine, false)
  volume(b, c, -95, -81, 203, 37, c.red, true)
  volume(b, c, -113, -119, 200, 40, c.iron, false)
  volume(b, c, -85, -143, 184, 27, c.shade, true)
  volume(b, c, -18, -220, 104, 79, c.red, false)
  // Headband and ribbon between the pages.
  for (let i = 0; i < 12; i++) d(i % 2 ? c.wood : c.rope, -13 + i * 8, -217, 7, 5)
  hull(b, c.red, [
    [57, -67],
    [69, -67],
    [74, -12],
    [66, -20],
    [61, -11],
  ])
  d(c.grain, 59, -67, 2, 35)
  for (const q of [-1, 1]) {
    disk(c.ink, q * 48, -99, 12)
    disk(c.grain, q * 48, -99, 10)
    disk(c.iron, q * 48, -99, 8)
  }
}

// The last sheet has torn off its binding and is still being drawn.
export function sketchbook(b, c, p, ground) {
  const { d, line, disk, rnd } = b
  const paper = blend(c.iron, '#2c64a2', 0.61)
  wall(b, c, ground, -91, 94, -141, c.iron)
  for (let i = -99; i <= 98; i++) {
    const v = -136 + round(9 * sin(i * 0.022) - Math.max(0, -i - 17) * 0.72)
    const h = ground(i) - v + 3
    d(c.ink, i, v - 2, 1, h + 3)
    d(paper, i, v, 1, h)
    if (i % 12 === 0) d('#bbe2ff38', i, v, 1, h)
    for (let y = -180; y < ground(i); y += 12) if (y > v) d('#bbe2ff38', i, y)
    d(c.ice, i, v, 1, 2)
  }
  // The curling corner reveals the unprinted reverse.
  hull(b, c.iron, [
    [-98, -196],
    [-64, -133],
    [-98, -90],
  ])
  hull(b, c.cloth, [
    [-98, -196],
    [-57, -158],
    [-74, -138],
    [-99, -118],
  ])
  hull(b, c.rope, [
    [-98, -196],
    [-76, -154],
    [-99, -118],
  ])
  for (let i = 0; i < 8; i++) {
    const y = -120 + i * 14
    disk(c.ink, 90, y, 4)
    d(c.ink, 89, y - 2, 19, 6)
    d(c.ice, 90, y - 1, 16, 2)
    d(c.steel, 105, y + 1, 3, 5)
  }
  for (const q of [-1, 1]) {
    const x = q * 69
    line(c.steel, -x, -22, x, -22)
    line(c.steel, x, -103, x, -7)
    for (let i = 0; i < 26; i++) line(c.steel, x - 5, -25 - i * 3, x - 1, -27 - i * 3)
    line(c.ice, 0, -121, x + q * 8, -71)
    line(c.ice, 0, -117, x + q * 8, -67)
    disk(c.ice, x, -76, 3)
    d(c.ice, x - 6, -76, 13)
    d(c.ice, x, -82, 1, 13)
  }
  for (let i = 0; i < 32; i++) d(c.cloth, -88 + rnd() * 35, -119 + round(rnd() * 54), 2)
  // A carpenter's pencil clipped to the free edge.
  brace(b, c, -120, -191, -85, -61, c.grain, 12)
  line(c.rope, -122, -188, -88, -63, 3)
  hull(b, c.dark, [
    [-93, -65],
    [-75, -32],
    [-77, -70],
  ])
  hull(b, c.cloth, [
    [-92, -65],
    [-78, -43],
    [-79, -68],
  ])
  for (let j = 0; j < 4; j++) d(j % 2 ? c.grain : c.ink, -129, -192 + j * 3, 17, 3)
}

export function cinema(b, c, p, ground) {
  const { d, disk, line } = b
  wall(b, c, ground, -109, 109, -104, c.shade, true)
  for (const q of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = q * (102 - i * 16),
        v = -104 - i * 13
      d(c.ink, x - 10, v, 21, ground(x) - v + 2)
      d(c.wood, x - 8, v + 3, 17, ground(x) - v)
      d(c.grain, x - 4, v + 4, 3, ground(x) - v - 4)
      d(c.rope, x - 3, v + 6, 1, 35)
    }
    // Twin poster boxes, a launch on one side, the landing on the other.
    const x = q * 62
    d(c.ink, x - 22, -65, 45, 58)
    d(c.grain, x - 20, -63, 41, 54)
    d(c.iron, x - 18, -61, 37, 50)
    disk(q < 0 ? c.red : c.rope, x, -41, 14)
    for (let j = -18; j <= 18; j++) {
      const h = round(9 + sin(j * 0.16 + q) * 4 + j * q * 0.31)
      d(c.dark, x + j, -11 - h, 1, h)
    }
    line(c.cloth, x - 8, -30, x + 9, -49, 2)
    disk(c.cloth, x + (q < 0 ? 6 : -7), q < 0 ? -46 : -31, 3)
  }
  d(c.ink, -52, -144, 105, 57)
  d(c.shade, -49, -142, 99, 54)
  d(c.ink, -123, -104, 247, 30)
  d(c.red, -120, -101, 241, 24)
  d(c.dark, -119, -95, 239, 12)
  for (let i = 0; i < 3; i++) {
    d(c.ink, -110 + i * 7, -77 + i * 4, 220 - i * 14, 6)
    d(c.grain, -107 + i * 7, -76 + i * 4, 214 - i * 14, 2)
  }
  for (const q of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = (36 + i * 18) * q
      line(c.rope, x, -95, x - q * 6, -89, 2)
      line(c.rope, x - q * 6, -89, x, -84, 2)
    }
  disk(c.ink, 0, -103, 38)
  disk(c.grain, 0, -103, 35)
  disk(c.dark, 0, -103, 33)
}
const strokes = [
  [
    [-55, -31],
    [-55, -58],
    [-36, -58],
    [-36, -31],
    [-55, -31],
  ],
  [
    [-46, -31],
    [-46, -58],
  ],
  [
    [-55, -46],
    [-36, -46],
  ],
  [
    [-61, -23],
    [-61, -79],
    [0, -117],
    [61, -79],
    [61, -23],
  ],
  [
    [37, -59],
    [55, -59],
    [55, -32],
    [37, -32],
    [37, -59],
  ],
  [
    [37, -45],
    [55, -45],
  ],
  [
    [46, -59],
    [46, -32],
  ],
]

export function oddityLife(b, c, p, t, lit) {
  const { disk, line } = b
  if (p.plan === 'stacks') {
    // Loose leaves pull themselves up into the binding.
    for (let i = 0; i < (lit ? 6 : 3); i++) {
      const f = (i * 0.47 + t * 0.085) % 1
      const x = -53 - 32 * sin(f * PI) + 11 * sin(13 * f),
        y = -147 - 84 * f
      const w = 9 * sin(12 * f)
      hull(b, c.cloth, [
        [x - w, y + 2],
        [x + w, y - 4],
        [x + w + 3, y - 12],
        [x - w + 3, y - 7],
      ])
      line(c.grain, x - w, y, x + w, y - 6)
    }
    for (const q of [-1, 1]) twinkle(b, 48 * q, -99, t, c.cloth)
  } else if (p.plan === 'rubber') {
    // A quick reverse pass erases the last line first.
    const n = strokes.length
    const cycle = (t * 0.78) % (n + 4)
    const phase = lit || !t ? n : Math.min(cycle, n, ((n + 4 - cycle) * n) / 2)
    for (let i = 0; i < phase && i < strokes.length; i++) {
      const path = strokes[i],
        end = (phase - i) * (path.length - 1)
      for (let j = 0; j < end && j < path.length - 1; j++) {
        const [x, y] = path[j],
          [u, v] = path[j + 1],
          f = Math.min(1, end - j)
        line('#b2e5ff', x, y, x + (u - x) * f, y + (v - y) * f, 2)
        if (f < 1) twinkle(b, x + (u - x) * f, y + (v - y) * f, t, c.light)
      }
    }
    if (lit) for (const x of [-46, 46]) halo(b.ctx, x, -44, 32, '#92f1ff')
  } else if (p.plan === 'negative') {
    for (let i = 0; i < 7; i++) {
      const a = (i * PI * 2) / 7 + 0.18 * t
      disk(c.iron, 23 * sin(a), -103 + 23 * cos(a), 7)
      disk(c.ink, 23 * sin(a), -103 + 23 * cos(a), 6)
    }
    disk(c.light, 0, -103, 14)
    disk(c.dark, 6 + 10 * sin(0.37 * t), -108, 13)
    for (let j = -11; j <= 11; j++) {
      if (abs(j) < 4) continue
      const on = (j + Math.floor(t * (lit ? 4 : 2))) % 4 === 0
      for (const y of [-99, -80]) disk(on ? c.light : c.grain, j * 10, y, 2)
      if (on) halo(b.ctx, j * 10, -89, 20, c.light)
    }
  }
}
