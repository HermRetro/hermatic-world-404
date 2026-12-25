import { cream, ink, peach } from '../../../../art/brush.js'
import { scenery } from '../dotted.js'

// Out in the open: on the jetty, on the path and on the terrace.

const [wood, pale, deep] = ['#84614f', '#b0805a', '#5a3d45']
/** @param {{ w: number, h: number, layer?: number, paint: (b: any) => void, live?: any }} plan */
const stands = ({ w, h, layer = -4, ...plan }) => ({ w, h, kind: scenery({ w, h, layer, ...plan }) })

/** One hill lives here, and it has one box for letters. */
export const mailbox = stands({
  w: 26,
  h: 48,
  paint({ d }) {
    d(ink, 10, 18, 6, 30)
    d(wood, 11, 19, 4, 29)
    d(pale, 11, 19, 1, 29)
    d(ink, 6, 45, 14, 3)
    d(ink, 1, 4, 24, 17)
    d(ink, 3, 2, 20, 3)
    d('#b0584c', 2, 5, 22, 15)
    d('#e5875a', 4, 3, 18, 3)
    d('#8a4048', 2, 15, 22, 5)
    d(ink, 6, 9, 11, 3)
    // Something is in it that was too long.
    d(cream, 9, 6, 6, 5)
    d('#b8a888', 9, 10, 6, 1)
    d(ink, 23, 0, 2, 12)
    d(peach, 19, 0, 5, 5)
  },
})

const crate = ({ d }, x, y, w, h, tone, light) => {
  d(ink, x, y, w, h)
  d(tone, x + 1, y + 1, w - 2, h - 2)
  d(light, x + 1, y + 1, w - 2, 1)
  for (let v = 6; v < h - 2; v += 6) d(deep, x + 1, y + v, w - 2, 1)
  for (const u of [3, w - 6]) d(light, x + u, y + 1, 3, h - 2)
}

/** What came down in the basket and nobody has carried up yet, with a rope to do it. */
export const freight = stands({
  w: 76,
  h: 46,
  paint(b) {
    const { d, disk } = b
    crate(b, 2, 18, 32, 28, wood, pale)
    crate(b, 35, 24, 26, 22, '#6b5a4e', '#a08a6a')
    crate(b, 11, 1, 22, 17, '#9a6c56', '#c08a5e')
    // Straw looks out, and a cloth hangs over the edge.
    for (let n = 0; n < 6; n++) d('#e9cf8a', 14 + n * 3, 0 + (n % 2), 1, 3)
    d(ink, 36, 21, 24, 4)
    d('#2f7f97', 37, 20, 22, 4)
    d('#7fc6c4', 37, 20, 22, 1)
    d('#2f7f97', 52, 24, 6, 9)
    for (const [y, r] of [
      [43, 8],
      [40, 7],
      [37, 6],
    ]) {
      // prettier-ignore
      disk(ink, 67, y, r, 3)
      disk('#c9a36a', 67, y, r - 1, 2)
      d('#efd9a0', 67 - r + 2, y - 1, r, 1)
    }
  },
})

/** Three iron pegs for ropes that were never thrown. */
export const pegs = stands({
  w: 60,
  h: 16,
  paint({ d }) {
    for (const x of [4, 26, 48]) {
      d(ink, x, 3, 9, 13)
      d('#4f5a72', x + 1, 4, 7, 12)
      d('#8da0c0', x + 1, 4, 2, 12)
      d(ink, x - 2, 1, 13, 5)
      d('#8da0c0', x - 1, 2, 11, 1)
      d('#4f5a72', x - 1, 3, 11, 2)
    }
    for (let n = 0; n < 16; n++) d('#c9a36a', 12 + n, 9 + Math.round(4 * Math.sin((n / 15) * Math.PI)), 1, 2) // prettier-ignore
  },
})

/** Somebody has begun to paint what one sees from here, and got as far as the squares. */
export const easel = stands({
  w: 46,
  h: 64,
  paint({ d }) {
    for (let y = 8; y < 64; y++) {
      const off = Math.round((y - 8) * 0.28)
      d(ink, 20 - off, y, 4, 1)
      d(ink, 24 + off, y, 4, 1)
      d(pale, 21 - off, y, 1, 1)
      d(pale, 25 + off, y, 1, 1)
    }
    d(ink, 22, 0, 4, 12)
    d(ink, 4, 8, 40, 32)
    d(cream, 5, 9, 38, 30)
    const tones = { r: '#b6624c', o: '#ed965b', y: '#ffcc87', g: '#92954f', d: '#4b5a3a', b: '#46527e' }
    const rows = ['rroorr', 'roy oo', 'oyyy  ', 'ggdd  ', 'gd    ']
    for (const [v, row] of rows.entries())
      for (let u = 0; u < 6; u++) if (tones[row[u]]) d(tones[row[u]], 6 + u * 6, 10 + v * 5, 6, 5)
    d(ink, 2, 39, 44, 5)
    d(pale, 3, 40, 42, 2)
    d('#cf6a5d', 9, 37, 7, 2)
    d('#2f7f97', 33, 37, 6, 2)
  },
})

/** For squares that are thirsty. */
export const trough = stands({
  w: 50,
  h: 18,
  paint({ d }) {
    d(ink, 1, 2, 48, 14)
    d(wood, 2, 3, 46, 12)
    d(pale, 2, 3, 46, 1)
    d(deep, 2, 9, 46, 1)
    d('#2f7f97', 5, 3, 40, 3)
    d('#d6f0e0', 9, 3, 9, 1)
    for (const x of [6, 39]) {
      d(ink, x, 12, 6, 6)
      d(deep, x + 1, 13, 4, 5)
    }
  },
})

/** A pile of flat stones on the path, and each is a little squarer than the one below. */
export const cairn = stands({
  w: 34,
  h: 38,
  paint({ d }) {
    let y = 38
    for (const [w, h, off, tone, light] of /** @type {[number, number, number, string, string][]} */ ([
      [32, 9, 1, '#5d4a55', '#a97a5b'],
      [25, 8, 5, '#6b5866', '#b8937a'],
      [19, 7, 6, '#5d5a72', '#9a9ab0'],
      [12, 7, 11, '#7a6a72', '#c7a78c'],
      [7, 6, 13, '#e9dfc4', '#fffdf2'],
    ])) {
      y -= h
      d(ink, off, y, w, h)
      d(tone, off + 1, y + 1, w - 2, h - 1)
      d(light, off + 1, y + 1, w - 2, 1)
    }
  },
})
