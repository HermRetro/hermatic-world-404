import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'

// Everything that has been left at the baths, on shelves up to the roof.
const wood = { dark: '#472a3c', body: '#6d3945', light: '#9f514b', rim: '#ed965b' }
const R = Math.round

// Each stands on a board at `y`, about ten pixels wide, `x` is its middle.
const things = [
  // A bathing cap, a goggle, a boot, a duck, a hat, a towel, a jar, a radio, a wooden leg, a clock.
  ({ d, disk }, x, y, c) => {
    disk(ink, x, y - 4, 6, 5)
    d(ink, x - 6, y - 3, 13, 3)
    disk(c, x, y - 4, 5, 4)
    d(c, x - 5, y - 3, 11, 2)
    d('#fff3bb', x - 3, y - 7, 3, 1)
    d('#fff3bb', x - 5, y - 2, 11, 1)
  },
  ({ d, disk }, x, y, c) => {
    for (const u of [-4, 4]) {
      disk(ink, x + u, y - 4, 4)
      disk(c, x + u, y - 4, 3)
      disk('#7fd0cf', x + u, y - 4, 2)
      d('#d8f4ff', x + u - 1, y - 5)
    }
  },
  ({ d }, x, y, c) => {
    d(ink, x - 5, y - 13, 7, 13)
    d(ink, x - 5, y - 6, 12, 6)
    d(c, x - 4, y - 12, 5, 11)
    d(c, x - 4, y - 5, 10, 4)
    d('#fff3bb', x - 4, y - 12, 5, 1)
  },
  ({ d, disk }, x, y) => {
    disk(ink, x, y - 4, 6, 4)
    disk('#ffcc87', x, y - 4, 5, 3)
    disk(ink, x + 4, y - 8, 4)
    disk('#ffcc87', x + 4, y - 8, 3)
    d(ink, x + 5, y - 9)
    d('#a45658', x + 7, y - 8, 3, 2)
  },
  ({ d }, x, y, c) => {
    d(ink, x - 7, y - 3, 15, 3)
    d(ink, x - 4, y - 10, 9, 8)
    d(c, x - 6, y - 2, 13, 1)
    d(c, x - 3, y - 9, 7, 7)
    d('#11172f', x - 3, y - 4, 7, 1)
  },
  ({ d }, x, y, c) => {
    for (let n = 0; n < 3; n++) {
      d(ink, x - 6, y - 4 - n * 4, 13, 4)
      d(n % 2 ? '#e8c59a' : c, x - 5, y - 4 - n * 4, 11, 3)
    }
  },
  ({ d }, x, y) => {
    d(ink, x - 4, y - 11, 9, 11)
    d('#23646f', x - 3, y - 8, 7, 7)
    d('#7fd0cf', x - 3, y - 8, 1, 7)
    d('#ed965b', x - 3, y - 10, 7, 2)
  },
  ({ d, disk }, x, y, c) => {
    d(ink, x - 8, y - 10, 17, 10)
    d(c, x - 7, y - 9, 15, 8)
    disk(ink, x - 3, y - 5, 3)
    d('#fff3bb', x + 3, y - 7, 3, 1)
    d(ink, x + 6, y - 15, 1, 5)
  },
  ({ d }, x, y) => {
    d(ink, x - 3, y - 15, 7, 8)
    d(ink, x - 1, y - 8, 3, 8)
    d('#c57351', x - 2, y - 14, 5, 6)
    d('#ed965b', x, y - 8, 1, 7)
  },
  ({ d, disk, line }, x, y, c) => {
    disk(ink, x, y - 6, 6)
    disk(c, x, y - 6, 5)
    disk('#9db4b8', x, y - 6, 4)
    line(ink, x, y - 6, x, y - 9)
    line(ink, x, y - 6, x + 2, y - 5)
  },
]
const cloth = ['#c57351', '#2f7f7a', '#8b5a7d', '#a85c50', '#6f8894', '#e8c59a']

const racked = (w, h, seed, large) =>
  decor({
    w,
    h,
    layer: -4,
    paint(b) {
      const { d, disk } = b
      d('#0c1c2c', 3, 2, w - 6, h - 2)
      const boards = []
      for (let y = 21; y < h; y += 19) boards.push(y)
      for (const [row, y] of boards.entries()) {
        for (let x = 13, n = 0; x < w - 10; n++) {
          const pick = speck(n, row, seed)
          // Here and there somebody has come back for something.
          if (pick < 0.86 && !(large && row === 1 && x > w / 2 - 22 && x < w / 2 + 26)) {
            const c = cloth[Math.floor(speck(n, row, seed + 1) * cloth.length)]
            things[Math.floor((pick / 0.86) * things.length)](b, R(x), y, c)
          }
          x += 14 + speck(n, row, seed + 2) * 6
        }
        if (large && row === 1) {
          // One cap for a head as wide as a door.
          disk(ink, w / 2 + 2, y - 7, 19, 13)
          disk('#a45658', w / 2 + 2, y - 7, 18, 12)
          d(ink, w / 2 - 17, y - 6, 39, 6)
          d('#a45658', w / 2 - 16, y - 6, 37, 5)
          d('#fff3bb', w / 2 - 16, y - 3, 37, 2)
          d('#ed965b', w / 2 - 9, y - 16, 9, 1)
        }
        d(ink, 0, y, w, 4)
        d(wood.light, 1, y, w - 2, 3)
        d(wood.rim, 1, y, w - 2, 1)
      }
      for (const x of [0, w - 6]) {
        d(ink, x, 0, 6, h)
        d(wood.body, x + 1, 1, 4, h - 1)
        d(wood.rim, x + 1, 1, 1, h - 1)
        d(wood.dark, x + 4, 1, 1, h - 1)
      }
      d(ink, 0, 0, w, 4)
      d(wood.light, 1, 1, w - 2, 2)
      d(wood.rim, 1, 1, w - 2, 1)
    },
  })
const first = racked(128, 102, 3, false)
const second = racked(80, 118, 8, true)
/** Shelves of lost things, eight squares wide. Their square is on the floor under their middle. */
export const shelves = (more = {}) => ({ kind: first, w: 128, h: 102, ...more })
/** Narrower ones, on which lies the largest cap. */
export const tallShelves = (more = {}) => ({ kind: second, w: 80, h: 118, ...more })

const kept = decor({
  w: 208,
  h: 40,
  layer: -4,
  light: { x: 0, y: -16, radius: 44, color: 0x9fe8ff, power: 0.5 },
  paint(b, w, h) {
    const { d, disk } = b
    const c = w / 2
    // To the left and the right the smallest stand inside, the largest outside.
    const rows = [1, 6, 0, 3, 5, 2, 8]
    for (const side of [-1, 1])
      for (const [n, which] of rows.entries())
        if (side < 0 || n !== 4)
          things[which](b, c + side * (26 + n * 13), h, cloth[(n + (side < 0 ? 0 : 3)) % cloth.length])
    // In the middle, with room all round, a jam jar. It is empty and very clean.
    d(ink, c - 14, h - 5, 29, 5)
    d('#5fb7a2', c - 13, h - 4, 27, 1)
    d('#2f7f7a', c - 13, h - 3, 27, 3)
    d(ink, c - 9, h - 30, 19, 26)
    d('#1f6068', c - 8, h - 26, 17, 21)
    d('#7fd0cf', c - 7, h - 25, 2, 18)
    d('#d8f4ff', c - 7, h - 23, 1, 10)
    d('#3a8f96', c + 5, h - 24, 2, 18)
    d('#d8f4ff', c - 8, h - 28, 17, 1)
    d('#7fd0cf', c - 8, h - 27, 17, 1)
    disk('#2f7f7a', c, h - 14, 4)
    d('#cfeadb', c - 3, h - 15, 7, 2)
  },
})
/** What somebody in the Tank has collected, and what they once came in. */
export const keepsakes = (more = {}) => ({ kind: kept, w: 208, h: 40, ...more })
