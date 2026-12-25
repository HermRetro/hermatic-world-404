import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { decor } from '../../kit/paint/decor.js'

// What carries the boards one can climb by in the open: nothing of them hangs in the air.
const iron = ({ d }, x, y, h) => {
  d(ink, x - 3, y, 7, h)
  d('#4d5a86', x - 2, y, 5, h)
  d('#a9b4c4', x - 2, y, 1, h)
}
const arm = (b, x, y, X) => {
  b.line(ink, x, y + 18, X, y + 3, 4)
  b.line('#4d5a86', x, y + 18, X, y + 3, 2)
}

// The tail signal: a mast on the veranda, with its steps to both sides.
const mast = decor({
  w: 176,
  h: 160,
  layer: -3,
  paint(b, w, h) {
    iron(b, 92, 6, h - 6)
    b.d(ink, 82, h - 7, 21, 7)
    b.d('#8993ae', 83, h - 6, 19, 2)
    // Steps at rows 25, 28 and 31 begin 144, 96 and 48 px over the floor.
    arm(b, 90, h - 144, 30)
    arm(b, 94, h - 96, 130)
    arm(b, 90, h - 48, 20)
    b.disk(ink, 92, 8, 7)
    b.disk('#ed965b', 92, 8, 5)
  },
})

// The apple tree: a leaning trunk behind the boughs, and a crown over them.
const tree = decor({
  w: 210,
  h: 240,
  layer: -3,
  paint(b, w, h) {
    const { d } = b
    const lean = (y) => Math.round(104 + 13 * Math.sin((h - y) / 62) - 4)
    for (let y = 34; y < h; y++) {
      const half = Math.round(7 + 5 * (y / h) + (y > h - 22 ? (y - h + 22) * 0.4 : 0))
      const x = lean(y)
      d(ink, x - half - 1, y, 2 * half + 2, 1)
      d('#4b2a3d', x - half, y, 2 * half, 1)
      d('#7c4650', x - half, y, half, 1)
      d('#c57351', x - half, y, 2, 1)
      if (y % 11 < 2) d(ink, x - 3 + (y % 7), y, 5, 1)
    }
    for (let n = 0; n < 46; n++) {
      const a = n * 2.39996
      const far = 7.6 * Math.sqrt(n)
      const [x, y] = [104 + far * Math.cos(a) * 1.65, 44 + far * Math.sin(a) * 0.72]
      b.disk(n % 3 ? '#16343c' : '#1f4648', x, y, 14, 10)
      if (n % 2) b.d('#2f6b5f', x - 8, y - 8, 11, 2)
      if (n % 5 === 0) b.d('#6fa08a', x - 5, y - 9, 6, 1)
    }
    for (const [x, y] of [
      [48, 52],
      [84, 66],
      [139, 58],
      [160, 38],
    ]) {
      b.disk(ink, x, y, 5)
      b.disk('#c75b55', x, y, 4)
      d('#ffcc87', x - 2, y - 2, 2, 1)
    }
  },
})

// Brackets on the front of the boiler, under the two platforms.
const front = decor({
  w: 96,
  h: 120,
  layer: -1,
  paint(b, w, h) {
    // Between the two platforms is a step, short enough to jump past.
    for (const [y, long] of [
      [h - 96, 60],
      [h - 64, 62],
      [h - 32, 76],
    ]) {
      b.line(ink, 1, y + 26, long, y + 4, 5)
      b.line('#7c4650', 1, y + 26, long, y + 4, 3)
      b.line('#ed965b', 1, y + 25, long, y + 3, 1)
    }
  },
})

// The head of the letterbox pole, which carries its platform.
const poleHead = decor({
  w: 72,
  h: 40,
  layer: -1,
  paint(b, w, h) {
    const x = 36
    b.d(ink, x - 5, 0, 10, h)
    b.d('#7c4650', x - 4, 0, 8, h)
    b.d('#d4825f', x - 4, 0, 2, h)
    for (const u of [2, 56]) {
      b.line(ink, x, 34, u, 5, 5)
      b.line('#a85c50', x, 34, u, 5, 3)
    }
  },
})

export const holds = [
  at(194, 24, { kind: poleHead, id: 'pole-head', free: true }),
  at(5, 33, { kind: mast, id: 'mast' }),
  at(164, 32, { kind: tree, id: 'tree' }),
  at(394, 33, { kind: front, id: 'front', dx: 8 }),
]
