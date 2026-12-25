import { cream, ink, peach } from '../../../../art/brush.js'

// Small things in rooms, made as those in `things-outside.js`.

const R = Math.round
const iron = ['#343c58', '#4f5a72', '#8da0c0']
const pale = '#e9dfc4'
const up = (u) => Math.sin(Math.min(1, Math.max(0, u)) * Math.PI)
const wave = (u, n, far) => R(Math.sin(u * n * 2 * Math.PI) * far * (1 - u))
/** @param {any[]} all */
const list = (all) => all
/** @type {Record<string, any>} */
export const inside = {
  // Three drawers no wider than a hand. Something is in the middle one, and it wants it shut.
  drawers: {
    w: 20,
    h: 26,
    word: 'Pull',
    noise: 'wood',
    lasts: 1.8,
    paint(d, u) {
      d(ink, 1, 0, 18, 26)
      d('#9a6c56', 2, 1, 16, 24)
      d(peach, 2, 1, 16, 1)
      for (const [k, y] of [3, 11, 18].entries()) {
        const out = k === 1 && u < 1 ? R(Math.min(1, u * 5, (1 - u) * 9) * 4) : 0
        d(ink, 3, y, 14, 6 + out)
        d('#b0805a', 4, y + out, 12, 5)
        d(peach, 9, y + 2 + out, 2, 2)
        if (out > 2) for (const x of [6, 12]) d(cream, x, y + out - 2, 2, 1)
      }
    },
  },
  // Sounds like the sea, although there is none.
  shell: {
    w: 14,
    h: 10,
    word: 'Look',
    noise: 'sky-wind',
    lasts: 1.6,
    paint(d, u) {
      const t = u < 1 ? up(u) : 0
      for (const [n, tone] of ['#b87f86', '#e9c9b0', '#d9a28f', '#f2dcc2', '#b87f86'].entries()) {
        const high = [5, 8, 9, 8, 5][n]
        d(ink, n * 3 - 0, 10 - high - 1, 4, high + 1)
        d(t > 0.5 && n % 2 ? cream : tone, n * 3, 10 - high, 2, high - 1)
      }
    },
  },
  // It has no hands, but it still knows how to tick.
  dial: {
    w: 22,
    h: 24,
    word: 'Tap',
    noise: 'key-tick',
    lasts: 2,
    paint(d, u) {
      d(ink, 2, 1, 18, 20)
      d(ink, 1, 3, 20, 16)
      d('#c98446', 3, 2, 16, 18)
      d(pale, 5, 4, 12, 14)
      for (const [x, y] of list([
        [10, 5],
        [15, 10],
        [10, 16],
        [6, 10],
      ]))
        d(ink, x, y, 1, 2)
      const lean = u >= 1 ? 0 : wave(u, 4, 4)
      d(ink, 10 + R(lean / 2), 20, 2, 2)
      d(peach, 9 + lean, 21, 4, 3)
      d(ink, 10, 10, 2, 2)
    },
  },
  // Books somebody was going to put away.
  books: {
    w: 24,
    h: 20,
    word: 'Tap',
    noise: 'paper',
    lasts: 1.2,
    paint(d, u) {
      for (const [n, [wide, tone]] of list([
        [22, '#3d6a86'],
        [18, '#a45658'],
        [20, '#5f8a63'],
        [14, '#c98446'],
      ]).entries()) {
        const x = 12 - wide / 2 + (u >= 1 ? 0 : wave(u, 2, n))
        const y = 15 - n * 5
        d(ink, x - 1, y - 1, wide + 2, 6)
        d(tone, x, y, wide, 4)
        d(cream, x + 2, y + 1, wide - 3, 1)
      }
    },
  },
  // A coat on a hook, much too long. Something in its pocket jingles.
  coat: {
    w: 22,
    h: 44,
    word: 'Tap',
    noise: 'coin',
    lasts: 1.2,
    paint(d, u) {
      const s = u >= 1 ? 0 : wave(u, 2, 3)
      d(ink, 8, 0, 6, 4)
      d(iron[2], 9, 1, 4, 1)
      d(ink, 5, 4, 12, 6)
      d('#4b6591', 6, 5, 10, 5)
      for (let v = 10; v < 44; v += 2) {
        const x = 4 - R(v / 16) + R((s * v) / 44)
        d(ink, x - 1, v, 16 + R(v / 8), 2)
        d(v % 6 ? '#4b6591' : '#3d5480', x, v, 14 + R(v / 8), 2)
        d('#8da0c0', x + 1, v, 1, 2)
      }
      d(ink, 11 + R(s / 2), 12, 1, 28)
      d('#c98446', 13 + R(s / 2), 26, 5, 1)
    },
  },
  // It bends down and springs up again.
  mushroom: {
    w: 20,
    h: 18,
    word: 'Tap',
    noise: 'hop',
    lasts: 0.8,
    paint(d, u) {
      const s = u >= 1 ? 0 : R(up(u * 2) * 5)
      d(ink, 7, 8, 6, 10)
      d(pale, 8, 8, 4, 10)
      d(ink, 1, 5 + s, 18, 5)
      d(ink, 3, 2 + s, 14, 4)
      d('#4d9a9d', 2, 6 + s, 16, 3)
      d('#4d9a9d', 4, 3 + s, 12, 4)
      d('#99e3ca', 5, 3 + s, 6, 1)
      for (const [x, y] of list([
        [6, 5],
        [11, 4],
        [14, 7],
      ]))
        d(cream, x, y + s, 2, 2)
    },
  },
  // It shows whoever looks into it as what she is from afar.
  shard: {
    w: 18,
    h: 24,
    word: 'Look',
    noise: 'glass-tap',
    lasts: 2.4,
    paint(d, u) {
      for (let v = 0; v < 24; v++) {
        const half = v < 6 ? 2 + v : v < 18 ? 8 : 8 - R((v - 18) * 0.8)
        d(ink, 9 - half - 1, v, half * 2 + 2, 1)
        d(v < 12 ? '#4a5c86' : '#3d5480', 9 - half, v, half * 2, 1)
      }
      d('#8da0c0', 5, 5, 1, 9)
      if (u >= 1) return
      d('#ffffff', 7, 10, 4, 2)
      d('#05070f', 7, 12, 4, 2)
      if (u > 0.4 && u < 0.6) d('#ffffff', 11, 8, 2, 2)
    },
  },
  // Two marbles in a dish. They go round, and round, and meet.
  dish: {
    w: 24,
    h: 10,
    word: 'Tap',
    noise: 'tumble',
    lasts: 2.2,
    paint(d, u) {
      d(ink, 0, 5, 24, 3)
      d(ink, 3, 7, 18, 3)
      d(iron[2], 1, 5, 22, 1)
      d(iron[1], 4, 7, 16, 2)
      const a = u >= 1 ? 0 : (1 - u) * 14
      d('#97f5e7', 10 + R(Math.sin(a) * 7), 2, 3, 3)
      d('#ffcc87', 13 - R(Math.sin(a) * 7), 2, 3, 3)
    },
  },
}
