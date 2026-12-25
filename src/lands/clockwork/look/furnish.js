import { decor } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'

// What people have put down here and forgotten to take away again.
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = ['#3a2030', '#6d3a40', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb'] // prettier-ignore
const [slate, steel, shine] = ['#2f2a3c', '#605878', '#a9a2c0']

/** @param {number} w @param {number} h */
const piece = (w, h, paint, more = {}) => {
  const { live = null, light: lamp = null, layer = -4, ...rest } = more
  return (/** @type {any} */ own = {}) => ({
    kind: decor({ w, h, paint, live, light: lamp, layer }),
    w,
    h,
    ...rest,
    ...own,
  })
}

const box = (b, x, y, w, h, tones = [dark, face, light]) => {
  b.d(ink, x, y, w, h)
  b.d(tones[0], x + 1, y + 1, w - 2, h - 2)
  b.d(tones[1], x + 1, y + 1, (w - 2) * 0.6, h - 2)
  b.d(tones[2], x + 1, y + 1, w - 2, 1)
}

/** A small wheel lying or hanging somewhere. */
const small = ({ d, disk }, x, y, r, tone = face, edge = light) => {
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 4 + 0.2
    d(ink, x + (r + 1) * Math.cos(a) - 1, y + (r + 1) * Math.sin(a) - 1, 4, 4)
    d(tone, x + (r + 1) * Math.cos(a), y + (r + 1) * Math.sin(a), 2, 2)
  }
  disk(ink, x, y, r + 1)
  disk(tone, x, y, r)
  disk(edge, x - 1, y - 1, r * 0.6)
  disk(tone, x, y, r * 0.5)
  d(ink, x - 1, y - 1, 3, 3)
}

// Mott's board: everything has its place, and its outline is painted where it hangs. Three things are away.
export const toolBoard = piece(88, 50, (b, w, h) => {
  const { d, disk, line } = b
  d(ink, 0, 0, w, h)
  d('#4a2f36', 1, 1, w - 2, h - 2)
  for (let x = 1; x < w - 2; x += 14) d('#3d2630', x, 1, 1, h - 2)
  for (const y of [0, h - 4]) {
    d(ink, 0, y, w, 4)
    d('#8a4d45', 0, y, w, 3)
    d('#c57351', 0, y, w, 1)
  }
  const pale = '#7c5a50'
  // Wheels by size, and one ring where the next should be.
  for (const [n, r] of [9, 7, 5].entries()) small(b, 13 + n * 20 - n * n, 15, r)
  for (let a = 0; a < 40; a++) d(pale, 68 + 6 * Math.cos(a / 6.4), 15 + 6 * Math.sin(a / 6.4))
  // A file, a hammer, tongs.
  d(ink, 6, 30, 26, 5)
  d(shine, 14, 31, 17, 2)
  d(face, 7, 31, 7, 3)
  d(ink, 37, 28, 4, 16)
  d(light, 38, 29, 2, 15)
  d(ink, 33, 27, 12, 6)
  d(steel, 34, 28, 10, 4)
  d(shine, 34, 28, 10, 1)
  // The outline of a spoon, and that of a teacup.
  line(pale, 52, 30, 52, 43, 1)
  for (let a = 0; a < 20; a++) d(pale, 52 + 3 * Math.cos(a / 3.2), 29 + 3 * Math.sin(a / 3.2))
  for (const [x, y, u, v] of [[62, 32, 62, 40], [62, 40, 72, 40], [72, 40, 72, 32], [62, 32, 72, 32], [72, 34, 76, 34], [76, 34, 76, 38], [72, 38, 76, 38]]) // prettier-ignore
    line(pale, x, y, u, v, 1)
  disk(ink, 82, 24, 1)
  d(steel, 81, 24, 3, 12)
}, { free: true }) // prettier-ignore

// A bench of planks on two blocks with whatever is just being mended.
export const mending = piece(66, 40, (b, w, h) => {
  const { d, disk } = b
  for (const x of [6, w - 16]) box(b, x, h - 20, 10, 20)
  d(ink, 0, h - 25, w, 7)
  d(face, 1, h - 24, w - 2, 5)
  d(rim, 1, h - 24, w - 2, 1)
  // A clock with its back open and its spring out over the edge.
  disk(ink, 19, h - 35, 10)
  disk(light, 19, h - 35, 9)
  disk(deep, 19, h - 35, 7)
  small(b, 17, h - 36, 3)
  small(b, 23, h - 33, 2)
  for (let n = 0; n < 40; n++)
    d(shine, 28 + n * 0.45 + 3 * Math.cos(n * 0.5), h - 28 + 3 * Math.sin(n * 0.5) - n * 0.05)
  d(ink, 50, h - 33, 9, 8)
  d('#2f6d63', 51, h - 32, 7, 7)
  d('#4fa088', 51, h - 32, 2, 7)
  for (const [x, y] of [[52, -38], [55, -40], [57, -37]]) d(shine, x, h + y, 1, 6) // prettier-ignore
})

// The kettle on the hot pipe. One can hear it far down the shaft.
export const kettle = piece(
  44,
  58,
  (b, w, h) => {
    const { d, disk } = b
    // The pipe comes out of the floor, bends, and ends in a plate.
    d(ink, 6, 30, 9, h - 30)
    d(steel, 7, 31, 7, h - 31)
    d(shine, 7, 31, 2, h - 31)
    d(ink, 3, h - 6, 15, 6)
    d(face, 4, h - 5, 13, 4)
    d(ink, 6, 24, 34, 9)
    d(steel, 7, 25, 32, 6)
    d(shine, 7, 25, 32, 2)
    d('#c5553f', 22, 26, 16, 3)
    d('#ff994c', 25, 26, 10, 1)
    for (const x of [16, 38]) {
      d(ink, x, 22, 4, 12)
      d(face, x + 1, 23, 2, 10)
    }
    disk(ink, 29, 16, 10, 8)
    disk(face, 29, 16, 9, 7)
    disk(light, 27, 14, 6, 4)
    d(cream, 23, 13, 3, 2)
    d(ink, 24, 6, 10, 3)
    d(light, 25, 7, 8, 1)
    d(ink, 28, 4, 3, 3)
    // Its spout, and a handle somebody has wound with string.
    for (let n = 0; n < 8; n++) d(ink, 18 - n, 16 - n, 5, 4)
    for (let n = 0; n < 7; n++) d(light, 18 - n, 17 - n, 3, 2)
    d(ink, 38, 9, 5, 2)
    d(ink, 41, 9, 2, 10)
    d('#d48a59', 41, 11, 2, 5)
  },
  {
    live(it, b, w, t) {
      const time = w.reduced ? 0.4 : t
      for (let n = 0; n < 6; n++) {
        const age = (time * 0.5 + n / 6) % 1
        const s = 2 + Math.round(age * 4)
        b.ctx.globalAlpha = 0.45 * (1 - age)
        b.d('#d9cfc6', it.x - 13 - age * 9 + 2 * Math.sin(age * 8 + n), it.y - 52 - age * 26, s, s)
      }
      b.ctx.globalAlpha = 1
      emit(b.ctx, it.x + 7, it.y - 31, 30, 0xff8a4c, 0.7)
    },
  },
)

// Up in the attic.
export const trunks = piece(74, 48, (b, w, h) => {
  const { d } = b
  const trunk = (x, y, wide, high, tones) => {
    box(b, x, y, wide, high, tones)
    d(ink, x, y + 6, wide, 1)
    for (const u of [5, wide - 9]) {
      d(ink, x + u, y, 5, high)
      d('#8a6440', x + u + 1, y + 1, 3, high - 2)
    }
    d(rim, x + wide / 2 - 2, y + 5, 4, 4)
  }
  trunk(0, h - 22, 48, 22, ['#263a4a', '#33525e', '#6fa0a0'])
  trunk(7, h - 38, 36, 16, ['#4a2a3c', '#6d3a4a', '#b06a68'])
  // A hat box, and what does not fit under its lid.
  d(ink, 50, h - 17, 22, 17)
  d('#4a4668', 51, h - 16, 20, 15)
  d('#6e6a92', 51, h - 16, 8, 15)
  d(ink, 49, h - 20, 24, 5)
  d('#8a84a6', 50, h - 19, 22, 3)
  d('#c5553f', 62, h - 24, 3, 5)
  d('#ed965b', 63, h - 27, 2, 5)
  d(cream, 14, h - 43, 12, 5)
  d('#c3b8a0', 14, h - 41, 12, 1)
})
// Something under a sheet, about as tall as she is. It ticks.
export const sheeted = piece(34, 58, ({ d }, w, h) => {
  for (let v = 0; v < h; v++) {
    const wide = v < 8 ? 4 + v : v < 22 ? 11 : 9 + (v - 22) * 0.17
    const wave = Math.round(1.2 * Math.sin(v * 0.4))
    d(ink, w / 2 - wide - 1 + wave, v, 2 * wide + 2, 1)
    d('#6e7a98', w / 2 - wide + wave, v, 2 * wide, 1)
    d('#98a6bd', w / 2 - wide + wave, v, wide * 0.9, 1)
    d('#cfdbe4', w / 2 - wide + 1 + wave, v, 2, 1)
    if (v > 24) for (const u of [-3, 4]) d('#52607e', w / 2 + u + wave, v, 1, 1)
  }
  for (let u = 4; u < w - 3; u += 5) d('#cfdbe4', u, h - 2, 2, 2)
}, {
  live(it, b, w) {
    // Something round swings behind the cloth.
    const u = w.reduced ? 0 : Math.round(4 * Math.sin(w.time * Math.PI))
    b.ctx.globalAlpha = 0.35
    b.disk('#3c4a6b', it.x + u, it.y - 22, 4)
    b.ctx.globalAlpha = 1
  },
}) // prettier-ignore

// Two crates and a sack on the line that nobody has sent on.
export const freight = piece(52, 38, (b, w, h) => {
  const { d } = b
  box(b, 0, h - 20, 26, 20)
  d(ink, 1, h - 11, 24, 1)
  for (const x of [4, 20]) d(rim, x, h - 17, 1, 1)
  // It says this side up, and it is not.
  for (let n = 0; n < 5; n++) d(cream, 13 - n, h - 5 - n, 2 * n + 1, 1)
  box(b, 5, h - 34, 18, 14, ['#3d2630', '#6b4238', '#b8754a'])
  for (let v = 0; v < 22; v++) {
    const wide = v < 5 ? 3 + v * 0.4 : 5 + 5 * Math.min(1, (v - 5) / 7)
    d(ink, 39 - wide - 1, h - 22 + v, 2 * wide + 2, 1)
    d('#8a6a58', 39 - wide, h - 22 + v, 2 * wide, 1)
    d('#b99272', 39 - wide + 1, h - 22 + v, wide * 0.7, 1)
  }
  d('#c5553f', 35, h - 18, 9, 2)
})

// Clock hands, leaning in a corner like brooms.
export const spareHands = piece(46, 78, ({ d, line, disk }, w, h) => {
  const hand = (x, y, u, tone, edge) => {
    line(ink, x, y, u, h - 1, 6)
    line(tone, x + 1, y + 1, u + 1, h - 1, 3)
    line(edge, x + 1, y + 1, u + 1, h - 1, 1)
  }
  hand(10, 8, 26, steel, shine)
  hand(38, 26, 14, face, rim)
  disk(ink, 11, 20, 7)
  disk(steel, 11, 20, 5)
  disk(ink, 11, 20, 3)
  for (let n = 0; n < 12; n++) {
    d(ink, 11 - n / 2 - 1, n - 1, n + 2, 1)
    d(shine, 11 - n / 2, n, n * 0.7, 1)
  }
  disk(ink, 37, 34, 5)
  disk(face, 37, 34, 3)
  d(slate, 6, h - 3, 34, 3)
})

// A shelf in the rock with bottles of oil, each a little emptier than the last.
export const oils = piece(48, 24, ({ d }, w, h) => {
  for (const x of [5, w - 9]) for (let n = 0; n < 7; n++) d(ink, x, h - 7 + n, 5 - (n >> 1), 1)
  d(ink, 0, h - 9, w, 4)
  d(face, 0, h - 9, w, 2)
  d(rim, 0, h - 9, w, 1)
  for (let n = 0; n < 5; n++) {
    const x = 3 + n * 9
    d(ink, x, h - 20, 7, 11)
    d('#3a4a52', x + 1, h - 19, 5, 10)
    d('#d98a52', x + 1, h - 17 + n * 2, 5, 8 - n * 2)
    d('#a9d3d8', x + 1, h - 19, 1, 6)
    d(ink, x + 2, h - 23, 3, 4)
    d('#8a6440', x + 2, h - 23, 3, 2)
  }
}, { free: true }) // prettier-ignore
