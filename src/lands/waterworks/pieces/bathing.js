import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// What the upper rooms have been furnished with: cubicles, mirrors, curtains, the gate to the east.
const brass = { dark: '#54303f', body: '#7a4348', light: '#a85c50', rim: '#ed965b', bright: '#ffcc87' }
const wood = { dark: '#0f3a41', body: '#1f5c5f', light: '#2f7f7a', rim: '#cfeadb' }

const [cell, high] = [40, 66]
const signs = [
  // A towel, a hat, a comb: each door has its own.
  (d, x, y) => (d('#e8c59a', x, y, 8, 5), d('#c57351', x, y + 3, 8, 1)),
  (d, x, y) => (d('#e8c59a', x + 2, y, 5, 4), d('#e8c59a', x, y + 4, 9, 1)),
  (d, x, y) => {
    d('#e8c59a', x, y, 9, 2)
    for (let u = 0; u < 9; u += 2) d('#e8c59a', x + u, y + 2, 1, 3)
  },
]
/** `n` cubicles in a row, with half doors one can look under. */
const cubicles = (n) =>
  decor({
    w: n * cell + 6,
    h: high,
    layer: -4,
    paint({ d }, w, h) {
      d(ink, 0, 4, w, h - 4)
      for (let i = 0; i < n; i++) {
        const x = 3 + i * cell
        // Dark inside, a hook on the wall and a bench.
        d('#0a1f2a', x + 3, 8, cell - 6, h - 8)
        d('#0d2833', x + 3, 8, cell - 6, 12)
        d(brass.light, x + cell / 2 - 1, 15, 2, 4)
        d('#143a44', x + 3, h - 15, cell - 6, 3)
        d('#0d2833', x + 3, h - 12, cell - 6, 2)
        // The door hangs clear of the floor.
        d(ink, x + 3, 22, cell - 6, 31)
        d(wood.body, x + 4, 23, cell - 8, 29)
        d(wood.rim, x + 4, 23, cell - 8, 1)
        d(wood.light, x + 4, 24, cell - 8, 2)
        for (let v = 29; v < 50; v += 4) d(wood.dark, x + 8, v, cell - 16, 2)
        d('#143a44', x + cell / 2 - 7, 30, 14, 11)
        signs[i % 3](d, x + cell / 2 - 4, 33)
        d(brass.bright, x + cell - 9, 45, 2, 3)
      }
      for (let i = 0; i <= n; i++) {
        const x = i * cell
        d(ink, x, 0, 7, h)
        d(wood.light, x + 1, 1, 5, h - 1)
        d(wood.rim, x + 1, 1, 1, h - 1)
        d(wood.dark, x + 4, 1, 2, h - 1)
        d(brass.bright, x + 1, 0, 5, 2)
      }
      d(ink, 0, 3, w, 6)
      d(wood.light, 1, 4, w - 2, 4)
      d(wood.rim, 1, 4, w - 2, 1)
      d(wood.dark, 1, 7, w - 2, 1)
    },
  })
const three = cubicles(3)
export const cabins = (more = {}) => ({ kind: three, w: 3 * cell + 6, h: high, ...more })

const [broad, deep] = [188, 48]
const glass = decor({
  w: broad,
  h: deep,
  layer: -4,
  paint({ d, line }, w, h) {
    d(ink, 0, 0, w, h)
    d(brass.body, 1, 1, w - 2, h - 2)
    d(brass.rim, 1, 1, w - 2, 1)
    d(brass.dark, 1, h - 4, w - 2, 3)
    d(ink, 5, 5, w - 10, h - 10)
    d('#1f5c5f', 6, 6, w - 12, h - 12)
    d('#2c7472', 6, 6, w - 12, 9)
    // The room across from it, dim and a little too long.
    for (let x = 12; x < w - 12; x += 22) d('#19464f', x, 15, 14, h - 24)
    for (const [x, wide] of [
      [30, 7],
      [44, 2],
      [120, 11],
      [138, 3],
    ])
      // prettier-ignore
      for (let v = 0; v < h - 12; v++) d('#4a9a94', x + 14 - Math.round(v * 0.45), 6 + v, wide)
    // Blind spots along the lower edge, as in all old mirrors.
    for (let x = 8; x < w - 10; x += 5) d('#143a44', x, h - 7 - ((x * 7) % 5 > 2 ? 2 : 0), 4, 3)
    for (const x of [12, w / 2 - 2, w - 16]) {
      line(ink, x + 1, 0, x + 1, 3, 3)
      d(brass.bright, x, 1, 4, 2)
      d(brass.bright, x, h - 3, 4, 2)
    }
  },
})
/** The long mirror, too high for anybody who comes to bathe. */
export const mirror = (more = {}) => ({ kind: glass, w: broad, h: deep, free: true, ...more })

const small = decor({
  w: 52,
  h: 52,
  layer: -4,
  paint({ d, disk, line }, w) {
    const c = w / 2
    disk('#0b2430', c, c, 25)
    disk('#ed965b', c, c, 24)
    disk('#7a4348', c, c, 22)
    disk('#cfeadb', c, c, 21)
    disk('#5fb7a2', c, c, 19)
    disk('#93cbb9', c, c + 1, 17)
    // A very small newt, curled up, with its frill.
    for (let n = 0; n < 34; n++) {
      const a = -1.9 + n * 0.128
      const r = 11 - n * 0.06
      disk(
        '#173a42',
        c + Math.cos(a) * r,
        c + Math.sin(a) * r,
        n < 5 ? 3 : n < 20 ? 2.4 : n < 29 ? 1.4 : 0.6,
      )
    }
    const [x, y] = [c + Math.cos(-2.05) * 11, c + Math.sin(-2.05) * 11]
    disk('#173a42', x, y + 1, 4, 3)
    for (const [u, v] of [[4, -3], [6, 0], [2, -5]]) d('#c57351', x + u, y + v, 2, 2) // prettier-ignore
    d('#ffcc87', x - 1, y, 2, 1)
    // Short legs, on the outer side of the bend.
    for (const a of [-1.15, -0.75, 0.35, 0.75])
      line(
        '#173a42',
        c + Math.cos(a) * 10,
        c + Math.sin(a) * 10,
        c + Math.cos(a) * 15,
        c + Math.sin(a + 0.1) * 15,
        2,
      )
    // Laid from little stones.
    for (let n = 1; n < w; n += 4) {
      const half = Math.sqrt(Math.max(0, 289 - (n - c) ** 2))
      for (let v = Math.ceil((c - half) / 4) * 4; v < c + half; v += 4) d('#5fb7a2', n, v)
    }
  },
})
/** Somebody has been here for a long time, and was no larger than a hand. */
export const newtling = (more = {}) => ({ kind: small, w: 52, h: 52, free: true, ...more })

const drapes = (side) =>
  decor({
    w: 40,
    h: 118,
    layer: -4,
    paint({ d }, w, h) {
      const x = (u) => (side < 0 ? u : w - 1 - u)
      // Drawn to one side and held by a cord in the lower third.
      for (let v = 6; v < h; v++) {
        const pinch = Math.max(0, 1 - Math.abs(v - 78) / 40)
        const wide = Math.round(36 - 20 * pinch * pinch - (v > 78 ? 6 : 0))
        for (let u = 0; u < wide; u++) {
          const fold = (u / wide) * 5
          const at = fold - Math.floor(fold)
          d(u === wide - 1 ? ink : at < 0.18 ? '#a5596b' : at < 0.6 ? '#74405f' : '#4a2b4d', x(u), v)
        }
      }
      d(ink, 0, 0, w, 7)
      d('#a85c50', 0, 1, w, 5)
      d(brass.bright, 0, 1, w, 1)
      d(brass.bright, x(0) - (side < 0 ? 0 : 17), 77, 18, 3)
      for (let u = 0; u < 28; u += 3) d(brass.rim, x(u), h - 2, 2, 2)
    },
  })
const curtained = { left: drapes(-1), right: drapes(1) }
/** One curtain of a pair, `left` or `right` of the window. */
export const curtain = (side, more = {}) => ({
  kind: curtained[side],
  w: 40,
  h: 118,
  free: true,
  ...more,
})

const leaf = decor({
  w: 74,
  h: 80,
  layer: -4,
  paint({ d, line, disk }, w, h) {
    // A gatepost with a lamp's foot on it, and one leaf that has not been shut for years.
    d(ink, 0, 8, 14, h - 8)
    d('#4f6677', 1, 9, 12, h - 9)
    d('#9db4b8', 1, 9, 2, h - 9)
    d('#34475a', 9, 9, 4, h - 9)
    d(ink, 0, 4, 16, 6)
    d('#9db4b8', 1, 5, 13, 4)
    disk(ink, 7, 1, 4, 4)
    disk(brass.rim, 7, 1, 3, 3)
    for (const v of [27, 62]) {
      d(ink, 13, v, w - 14, 5)
      d(brass.body, 14, v + 1, w - 16, 3)
      d(brass.rim, 14, v + 1, w - 16, 1)
    }
    for (let u = 16; u < w; u += 9) {
      const top = 18 - Math.round(12 * Math.sin(((u - 14) / (w - 14)) * Math.PI))
      d(ink, u - 1, top, 4, h - top - 2)
      d(brass.body, u, top + 1, 2, h - top - 4)
      d(brass.light, u, top + 1, 1, h - top - 4)
      disk(brass.rim, u + 0.5, top, 2)
    }
    // Waves run through it from bar to bar.
    for (let u = 16; u < w - 9; u += 9) {
      line(brass.light, u + 2, 46, u + 5, 40, 2)
      line(brass.light, u + 5, 40, u + 9, 46, 2)
    }
  },
})
/** The gate that gave the last tidy room its name. */
export const gate = (more = {}) => ({ kind: leaf, w: 74, h: 80, ...more })

const seat = decor({
  w: 18,
  h: 30,
  layer: -2,
  paint({ d }) {
    for (const [x, y, w, h] of [[2, 0, 4, 29], [2, 15, 14, 5], [12, 18, 4, 11]]) d(ink, x, y, w, h) // prettier-ignore
    d('#c57351', 3, 1, 2, 27)
    d('#ed965b', 3, 1, 1, 27)
    d('#ed965b', 3, 16, 12, 1)
    d('#a85c50', 3, 17, 12, 2)
    d('#a85c50', 13, 20, 2, 8)
    d('#c57351', 4, 5, 3, 2)
  },
})
export const chair = (more = {}) => ({ kind: seat, w: 18, h: 30, ...more })
