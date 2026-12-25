import { ink } from '../../../art/brush.js'
import { decor, still } from '../../kit/paint/decor.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { boards, faded, lying, standing } from './wood.js'

// A dry mill. It grinds nothing, and on its walls hang people as Osa sees them.
const R = Math.round
const S = Math.sin
const paper = ['#8d7f78', '#c9b9a0', '#e8dcbc']
const pen = '#3a3656'

// ---- the stones

const bed = still(92, 40, (b, w, h) => {
  const x = w / 2
  for (const u of [10, w - 16]) standing(b, u, h - 12, 12, 7)
  lying(b, 4, h - 15, w - 8, 5)
  for (let v = 0; v < 9; v++) {
    const half = 34 - (v === 0 || v === 8 ? 2 : 0)
    b.d(ink, x - half - 1, h - 25 + v, 2 * half + 2, 1)
    b.d('#4d5866', x - half, h - 25 + v, 2 * half, 1)
    b.d('#74808a', x - half, h - 25 + v, half * 0.9, 1)
  }
  b.d('#a3aaa8', x - 32, h - 25, 50, 1)
  for (let n = 0; n < 9; n++) b.d('#333e4d', x - 30 + n * 7, h - 21, 3, 4)
})
const runner = (b, x, y, turn) => {
  for (let v = 0; v < 11; v++) {
    const half = 30 - (v < 2 ? 2 - v : v > 8 ? v - 8 : 0)
    b.d(ink, x - half - 1, y - 11 + v, 2 * half + 2, 1)
    b.d('#5d6874', x - half, y - 11 + v, 2 * half, 1)
    b.d('#8b949a', x - half, y - 11 + v, half * 0.8, 1)
  }
  b.d('#c3c6bd', x - 27, y - 11, 42, 1)
  // Its furrows run past the edge while it turns.
  for (let n = 0; n < 7; n++) {
    const a = ((n + turn) / 7) * Math.PI
    b.d('#333e4d', x - R(Math.cos(a) * 28), y - 8, Math.max(1, R(3 * S(a))), 6)
  }
  b.d(ink, x - 4, y - 24, 9, 14)
  b.d(boards.body, x - 3, y - 24, 7, 14)
  b.d(boards.light, x - 3, y - 24, 1, 14)
}
const millstones = toy({
  id: 'millstones',
  w: 76,
  h: 40,
  word: prompts.push,
  lasts: 2.6,
  does(it, w) {
    w.call('stone', it.x, it.y - 20, it, 200, { duration: 1.4 })
    w.puff({ x: it.x, y: it.y - 24, count: 14, spread: 34, wide: 60, vy: -14, life: 1.6, colors: [paper[2], paper[1], '#74808a'] }) // prettier-ignore
  },
  paint(b, x, y, u, it) {
    const gone = it.times + (u ? u * u * (3 - 2 * u) - 1 : 0)
    bed(b.ctx, x, y)
    runner(b, x, y - 25, Math.max(0, gone * 2.4) % 1)
  },
})

// ---- people, each drawn as a boat

const folk = {
  /** A narrow one with a bow in her hair and headphones. */
  her(b) {
    b.line(pen, 6, 18, 11, 23)
    b.line(pen, 11, 23, 26, 23)
    b.line(pen, 26, 23, 31, 18)
    b.line(pen, 5, 18, 32, 18)
    b.line(pen, 18, 18, 18, 7)
    b.disk(pen, 18, 8, 5, 5)
    b.disk(paper[2], 19, 9, 3, 3)
    b.d(pen, 18, 9)
    b.d(pen, 21, 9)
  },
  /** Broad, with a hat for a sail. */
  broad(b) {
    b.d(pen, 4, 17, 29, 1)
    for (let v = 0; v < 6; v++) for (const side of [-1, 1]) b.d(pen, 18 + side * (14 - v), 18 + v, 1, 1)
    b.d(pen, 9, 24, 19, 1)
    b.d(pen, 18, 5, 1, 12)
    b.line(pen, 19, 6, 28, 14)
    b.d(pen, 19, 14, 10, 1)
    b.disk(faded[2], 12, 13, 3, 3)
  },
  /** Two that share one hull and look past each other. */
  pair(b) {
    b.d(pen, 5, 19, 27, 1)
    b.line(pen, 5, 19, 9, 24)
    b.line(pen, 9, 24, 28, 24)
    b.line(pen, 28, 24, 32, 19)
    for (const [x, way] of [
      [12, -1],
      [25, 1],
    ]) {
      b.disk(pen, x, 13, 4, 4)
      b.disk(paper[2], x, 13, 3, 3)
      b.d(pen, x + way * 2, 13)
    }
  },
  /** A mole: mostly keel. */
  mole(b) {
    b.d(pen, 8, 15, 21, 1)
    for (let v = 0; v < 9; v++)
      for (const side of [-1, 1]) b.d(pen, 18 + side * R(10 - (v * v) / 9), 16 + v, 1, 1)
    b.d(pen, 14, 11, 4, 2)
    b.d(pen, 20, 11, 4, 2)
    b.d(faded[2], 18, 13, 2, 2)
  },
  /** A round one that has gone down by the bow, with bubbles. */
  sunk(b) {
    b.line(pen, 9, 9, 28, 19)
    b.line(pen, 9, 9, 11, 18)
    b.line(pen, 11, 18, 23, 25)
    b.line(pen, 23, 25, 28, 19)
    for (const [x, y] of [
      [30, 13],
      [32, 9],
      [29, 5],
    ])
      b.d('#3a6a70', x, y, 2, 2)
    b.d('#3a6a70', 3, 15, 31, 1)
  },
}
/** Paper on a nail. It lifts when somebody touches it, and hangs straight again. */
function sketch(name, { dx = 0, dy = 0, tilt = 0 } = {}) {
  const sheet = still(38, 32, (b, w, h) => {
    b.d(ink, 0, 1, w, h - 1)
    b.d(paper[1], 1, 2, w - 2, h - 3)
    b.d(paper[2], 1, 2, w - 6, h - 8)
    b.d(paper[0], 1, h - 2, w - 2, 1)
    folk[name](b)
    // Always measured, always in pencil, always along the bottom.
    b.d(paper[0], 5, 27, 28, 1)
    b.d(paper[0], 5, 26, 1, 3)
    b.d(paper[0], 32, 26, 1, 3)
  })
  return toy({
    id: 'sketch-' + name,
    w: 36,
    h: 30,
    dx,
    dy,
    free: true,
    layer: -3,
    word: prompts.touch,
    does: (it, w) => void w.noise('paper', it.x, it.y - 14),
    paint(b, x, y, u) {
      sheet(b.ctx, x + tilt, y - (u ? R(3 * S(u * Math.PI)) : 0))
      b.d(ink, x + tilt - 1, y - 32, 3, 3)
      b.d(faded[4], x + tilt, y - 32, 1, 1)
    },
  })
}

// ---- what else stands there

const sacks = decor({
  w: 58,
  h: 40,
  paint(b, w, h) {
    for (const [x, y, half, tall] of [
      [15, 0, 13, 22],
      [41, 0, 14, 20],
      [28, 18, 13, 19],
    ])
      for (let v = 0; v < tall; v++) {
        const wide = R(half * (0.78 + 0.22 * S((v / tall) * Math.PI)))
        b.d(ink, x - wide - 1, h - y - tall + v, 2 * wide + 2, 1)
        b.d('#5d5160', x - wide, h - y - tall + v, 2 * wide, 1)
        b.d('#8d7f78', x - wide, h - y - tall + v, wide, 1)
        if (v === 0) b.d('#c9b9a0', x - 5, h - y - tall - 3, 9, 4)
        if (v === 3) b.d(faded[2], x - wide, h - y - tall + v, 2 * wide, 1)
      }
  },
})
// Chalk marks for how high the water was, with years beside them. The last one is above her head.
const marks = decor({
  w: 26,
  h: 60,
  layer: -4,
  paint(b, w, h) {
    for (const [v, long] of [
      [8, 9],
      [15, 13],
      [21, 8],
      [34, 12],
      [55, 18],
    ]) {
      b.d('#a3aaa8', 3, h - v, long, 1)
      for (let n = 0; n < 4; n++) b.d('#74808a', 5 + long + n * 2, h - v - 2 + (n % 2), 1, 3)
    }
  },
})

// The wall to the channel ends at a post, as every wall of boards should.
const corner = decor({
  w: 12,
  h: 146,
  layer: -6,
  paint: (b, w, h) => standing(b, 3, 0, h, 6),
})

export const mill = [
  at(265, 13, { ...millstones, dx: 4 }),
  at(267, 13, sketch('her', { dy: -42, dx: 4 })),
  at(271, 14, sketch('broad', { dy: -16, dx: 2 })),
  at(264, 20, sketch('pair', { dy: -48, dx: -8 })),
  at(266, 20, sketch('mole', { dy: -40, dx: 4, tilt: 1 })),
  at(273, 17, sketch('sunk', { dy: -14 })),
  at(276, 20, { kind: corner, w: 10, h: 144, dx: 6 }),
  at(264, 20, { kind: sacks, w: 56, h: 38 }),
  at(270, 27, { kind: marks, w: 26, h: 58, dx: -14 }),
  at(266, 15, lamp({ id: 'mill-lamp', look: 'lantern', hang: true, cord: 10, radius: 96 })),
  at(268, 7, lamp({ id: 'loft-lamp', look: 'jar', hang: true, cord: 8, radius: 88 })),
]
