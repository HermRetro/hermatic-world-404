import { ink, peach, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { drift } from '../../kit/paint/raster.js'
import { moving } from '../parts/moving.js'
import { sheet } from './sheet.js'

// The parts of the country that are real: the platform, the great tree, the hill over the tunnel, and what
// pours out of the tank. Rows are those of the land; nothing that is fixed to the train stands so high.
const size = 16

// ---- Little Wanting

const deckArt = sheet(384, 72, (b, w) => {
  const { d } = b
  const y = 48
  d(ink, 0, y - 1, w, 15)
  d('#7c4650', 0, y, w, 7)
  d(cream, 0, y, w, 2)
  for (let x = 14; x < w; x += 18) d('#5c344a', x, y + 2, 1, 5)
  d('#5c344a', 2, y + 8, w - 4, 5)
  d('#a85c50', 2, y + 8, w - 4, 1)
  for (let x = 6; x < w; x += 74) d(ink, x, y + 6, 10, 16)
  // A bench one can wait on.
  for (const u of [148, 182]) {
    d(ink, u, y - 22, 4, 22)
    d('#5a3158', u + 1, y - 21, 2, 21)
  }
  for (const [v, h] of [
    [-23, 4],
    [-17, 4],
    [-10, 4],
  ]) {
    d(ink, 142, y + v - 1, 50, h + 2)
    d('#c57351', 143, y + v, 48, h)
    d(peach, 143, y + v, 48, 1)
  }
  // A tub with something in flower.
  d(ink, 320, y - 13, 26, 13)
  d('#a85c50', 321, y - 12, 24, 11)
  d('#3a2233', 321, y - 8, 24, 2)
  for (let n = 0; n < 8; n++) {
    d('#3f7f7a', 322 + n * 3, y - 18 - (n % 3) * 3, 1, 8)
    d(n % 2 ? '#f0a0a8' : peach, 321 + n * 3, y - 20 - (n % 3) * 3, 3, 3)
  }
  // A board with the notice.
  for (const u of [232, 262]) d(ink, u, y - 34, 3, 34)
  d(ink, 228, y - 36, 41, 22)
  d('#41234b', 229, y - 35, 39, 20)
  d(cream, 233, y - 32, 31, 14)
  for (const v of [29, 26, 23]) d('#7a4260', 236, y - v, 24 - (v % 5) * 3, 1)
})

// A lamp that is too tall for the gauge at the tail, and bows to it.
function lampPost(b, x, y, it, w) {
  const gauge = it.land.left + 12 * size
  const near = Math.max(0, 1 - Math.abs(x - gauge) / 34)
  const bow = Math.round((w.reduced ? (near ? 1 : 0) : near) * 26)
  b.d(ink, x - 3, y - 26, 7, 26)
  b.d('#5a3158', x - 2, y - 26, 5, 26)
  b.d('#c57351', x - 2, y - 26, 1, 26)
  const [u, v] = [x - bow, y - 52 + bow]
  b.line(ink, x - 2, y - 26, u - 2, v, 5)
  b.line('#5a3158', x - 1, y - 26, u - 1, v, 3)
  b.d(ink, u - 7, v - 13, 15, 15)
  b.d('#ed965b', u - 6, v - 11, 13, 11)
  b.d(cream, u - 3, v - 9, 7, 8)
  b.d(ink, u - 9, v - 15, 19, 3)
  emit(b.ctx, u, v - 6, 78, 0xff9a51, 0.9)
}

const halt = (land) =>
  moving({
    id: 'halt-deck',
    land,
    of: 'h',
    col: 8,
    row: 17,
    span: 384,
    rise: 48,
    art: deckArt,
    levels: [[0, 24, 0]],
    shines: [40, -56],
    draw: (b, x, y, it, w) => lampPost(b, x + 40, y, it, w),
  })

// ---- The Wood

const bark = (b, x, y, long, thick, way) => {
  for (let u = 0; u < long; u++) {
    const n = u / long
    const h = Math.max(3, Math.round(thick * (1 - 0.65 * n) + 2 * drift(u * 0.09, y, 5)))
    b.d(ink, x + way * u, y - 1, 1, h + 2)
    b.d('#3a2233', x + way * u, y, 1, h)
    b.d('#7c4650', x + way * u, y, 1, 3)
    b.d('#ed965b', x + way * u, y, 1, 1)
    if (u % 7 === 0) b.d(ink, x + way * u, y + 4, 1, h - 5)
  }
}
const limbArt = sheet(512, 40, (b) => {
  bark(b, 256, 8, 256, 22, 1)
  bark(b, 255, 8, 256, 22, -1)
  for (const x of [40, 120, 380, 460])
    for (let n = 0; n < 5; n++) b.disk(n % 2 ? '#1f3a4c' : '#16243c', x + n * 7, 26 + (n % 3) * 3, 9, 5)
})
const crownArt = sheet(224, 92, (b, w) => {
  const { d } = b
  // A room among the leaves: a back wall, a window, a door, and a roof of thatch.
  const y = 64
  d(ink, 30, y - 46, 164, 46)
  d('#5c344a', 32, y - 45, 160, 45)
  for (let x = 32; x < 192; x += 12) d('#41234b', x, y - 45, 1, 45)
  d('#7c4650', 32, y - 12, 160, 1)
  for (const x of [58, 128]) {
    d(ink, x, y - 36, 30, 22)
    d('#ed965b', x + 1, y - 35, 28, 20)
    d(peach, x + 3, y - 33, 24, 15)
    d(ink, x + 14, y - 35, 2, 20)
    d(ink, x + 1, y - 26, 28, 2)
  }
  for (let v = 0; v < 20; v++) {
    d(ink, 14 + v * 1.7, y - 44 - v, w - 28 - v * 3.4, 1)
    d(v % 4 ? '#a85c50' : '#7c4650', 16 + v * 1.7, y - 44 - v, w - 32 - v * 3.4, 1)
  }
  d(peach, 48, y - 64, 126, 1)
  d(ink, 0, y - 1, w, 11)
  d('#7c4650', 0, y, w, 8)
  d(peach, 0, y, w, 1)
  for (let x = 9; x < w; x += 15) d(ink, x, y + 1, 1, 7)
  for (const x of [22, 100, 190]) {
    b.line(ink, x, y + 10, 112, y + 26, 4)
    b.line('#5c344a', x, y + 9, 112, y + 25, 2)
  }
})
const nestArt = sheet(56, 26, (b) => {
  for (let n = 0; n < 60; n++) {
    const x = 2 + 50 * drift(n * 3.1, 1, 80)
    const y = 10 + 12 * drift(n * 5.3, 2, 81)
    b.line(n % 3 ? '#5c344a' : '#a85c50', x, y, x + 6 - 12 * drift(n, 3, 82), y + 3, 1)
  }
  b.d('#d4825f', 3, 10, 50, 1)
})
const swinging = (b, x, y, it) => {
  const long = it.rope * size
  b.d(ink, x + 6, y, 4, long)
  b.d('#d4a27c', x + 7, y, 2, long)
  for (let v = 10; v < long; v += 18) {
    b.d(ink, x + 4, y + v, 8, 5)
    b.d('#e8c99a', x + 5, y + v + 1, 6, 2)
  }
}
const wood = (land) => [
  moving({
    id: 'limb',
    land,
    of: 'w',
    col: 4,
    row: 12,
    span: 512,
    rise: 8,
    art: limbArt,
    levels: [[0, 32, 0]],
  }),
  moving({
    id: 'crown',
    land,
    of: 'w',
    col: 12,
    row: 9,
    span: 224,
    rise: 64,
    art: crownArt,
    levels: [[0, 14, 0]],
    shines: [80, -26],
    draw: (b, x, y) => emit(b.ctx, x + 110, y - 26, 96, 0xffb060, 0.8),
  }),
  moving({
    id: 'nest',
    land,
    of: 'w',
    col: 20,
    row: 6,
    span: 48,
    rise: 10,
    art: nestArt,
    levels: [[0, 3, 0]],
  }),
  ...[8, 30].map((col, n) =>
    moving({ id: 'rope-' + n, land, of: 'w', col, row: 11, span: 16, rope: 7, draw: swinging }),
  ),
]

// ---- The hill over the tunnel

// How far in from its ends each row of the hill begins, from the lowest up.
const steps = [0, 1, 2, 4, 6, 9, 13]
const lowest = 11
const hillArt = sheet(640, 9 * size, (b, w, h) => {
  const { d } = b
  const top = (x) => {
    const near = Math.min(x, w - 1 - x) / size
    const n = steps.filter((one) => near >= one).length - 1
    return h - 16 - (n + 1) * size
  }
  const turf = [
    '#c8c47a',
    '#c8c47a',
    '#6f8a5e',
    '#6f8a5e',
    '#6f8a5e',
    '#6f8a5e',
    '#3d5a58',
    '#3d5a58',
    '#3d5a58',
  ]
  for (let x = 0; x < w; x++) {
    const y = top(x)
    // How far it is to the open side of a step, so that every step has a front.
    const side = [1, 2, 3, 4, 5, 6].find((n) => Math.max(top(x - n), top(x + n)) > y + 8) ?? 9
    for (let v = y; v < h - 16; v++) {
      const n = drift(x * 0.05, v * 0.12, 90)
      const earth =
        side < 3
          ? '#4d6a66'
          : side < 7
            ? '#35486a'
            : n > 0.66
              ? '#36406e'
              : n < 0.3
                ? '#232c52'
                : '#2b3560'
      d(turf[v - y] ?? earth, x, v, 1, 1)
    }
    if (drift(x * 0.7, 3, 91) > 0.62) d('#a9b27a', x, y - 3, 1, 4)
  }
  // The lower edge is the brick of the vault.
  for (let x = 0; x < w; x += 12) {
    d(ink, x, h - 17, 12, 13)
    d('#7c4650', x, h - 16, 11, 11)
    d('#a85c50', x, h - 16, 11, 2)
  }
  for (const x of [0, w - 14]) {
    d(ink, x, h - 16 - 16, 14, 28)
    d('#a85c50', x + 1, h - 31, 12, 26)
    d(peach, x + 1, h - 31, 12, 1)
  }
})
const hill = (land) =>
  moving({
    id: 'hill',
    land,
    of: 't',
    col: 0,
    row: 5,
    span: 640,
    rise: 16,
    art: hillArt,
    levels: steps.map((n, row) => [n, 40 - n, lowest - row - 5, true]),
  })

// ---- The tank

const spout = (land) =>
  moving({
    id: 'spout',
    land,
    of: 'a',
    col: 17,
    row: 14,
    span: 48,
    draw(b, x, y, it, w, t) {
      // Down to whatever is below, and it splashes there.
      const { left, right } = it.land
      // With reduced motion the tank stands still beside the nearest carriage, and the water with it.
      if (w.reduced) x = left + 640 * Math.round((x - 272 - left) / 640) + 272
      const middle = x + 24
      if (middle < left || middle >= right) return
      let foot = y
      const last = it.land.bottom
      while (foot < last && !w.plane.filled(middle, foot, foot + 8)) foot += 8
      b.d(ink, x + 6, y - 8, 36, 10)
      b.d('#8993ae', x + 7, y - 7, 34, 7)
      b.d(cream, x + 7, y - 7, 34, 1)
      const run = Math.floor(t * 90)
      for (let u = 0; u < 26; u += 2) {
        const tone = ['#2f7f97', '#7fb6c6', '#a9d3d8', '#2f7f97'][Math.floor(4 * drift(u * 0.4, 1, 95))]
        b.d(tone, x + 11 + u, y + 2, 2, foot - y - 2)
        for (let v = ((run + u * 23) % 40) - 40; v < foot - y; v += 40)
          if (v > 2 && v < foot - y - 9) b.d('#f0f6ee', x + 11 + u, y, 1, 8)
      }
      for (let n = 0; n < 7; n++) {
        const k = (t * 1.8 + n / 7) % 1
        b.d('#a9d3d8', middle + (n - 3) * 14 * k, foot - Math.sin(k * 3.14) * 12, 2, 2)
      }
    },
  })

export const solids = (land) => [halt(land), wood(land), hill(land), spout(land)].flat()
