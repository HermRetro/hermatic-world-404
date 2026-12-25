import { still } from '../../kit/paint/decor.js'

// The Window: a small room with a bar along its top, and the only place down here where every colour is still
// in the wallpaper.
const ink = '#0e1530'
const [wide, high] = [112, 96]
const R = Math.round

const shell = still(wide, high, (b) => {
  const { d } = b
  d(ink, 0, 0, wide, high)
  // Wallpaper with a lamp's light on it, and a skirting board.
  d('#8a4a45', 16, 16, 96, 64)
  d('#9f5a4a', 30, 16, 58, 64)
  d('#b56f52', 40, 16, 38, 48)
  for (let x = 20; x < wide - 1; x += 8) {
    d('#7a3f42', x, 16, 1, 58)
    for (let y = 21 + (x % 16 ? 0 : 6); y < 70; y += 12) d('#e8a06a', x + 3, y, 2, 2)
  }
  d('#6d3945', 16, 72, 96, 8)
  d('#c57351', 16, 72, 96, 1)
  // The floor, boards laid lengthwise.
  d('#9f514b', 1, 80, wide - 2, 15)
  d('#ffcc87', 1, 80, wide - 2, 2)
  for (const [x, y] of [
    [22, 82],
    [58, 82],
    [90, 82],
    [38, 88],
    [76, 88],
  ])
    d('#6d3945', x, y, 1, 6)
  d('#6d3945', 1, 88, wide - 2, 1)
  d('#4c2c40', 1, 93, wide - 2, 2)
  // The bar with its three buttons, the last of them a little worn.
  d('#4f7fd0', 1, 1, wide - 2, 13)
  d('#9cc0f2', 1, 1, wide - 2, 1)
  d('#345ba6', 1, 12, wide - 2, 2)
  for (let n = 0; n < 3; n++) {
    const x = wide - 14 - n * 13
    d(ink, x, 3, 10, 9)
    d(n ? '#c9c8dc' : '#ff8a66', x + 1, 4, 8, 7)
    d('#ffffff', x + 1, 4, 8, 1)
  }
  const last = wide - 14
  for (let n = 0; n < 4; n++) {
    d(ink, last + 3 + n, 6 + n, 1, 1)
    d(ink, last + 6 - n, 6 + n, 1, 1)
  }
  d(ink, last - 10, 6, 5, 4)
  d('#c9c8dc', last - 9, 7, 3, 2)
  d(ink, last - 23, 9, 5, 1)
  // Something was once written on it. It is worn off but for a line of dust.
  d('#7ea6e6', 7, 6, 30, 1)
  d('#7ea6e6', 7, 9, 21, 1)
})

const furniture = still(80, 64, (b) => {
  const { d, disk } = b
  // A bench as long as she is.
  d(ink, 16, 48, 34, 5)
  d('#c57351', 17, 49, 32, 3)
  d('#ffcc87', 17, 49, 32, 1)
  for (const x of [19, 44]) d(ink, x, 53, 4, 11)
  for (const x of [20, 45]) d('#9f514b', x, 53, 2, 10)
  d('#9f3f55', 18, 46, 13, 3)
  d('#d58f7a', 18, 46, 13, 1)
  // A little stove, and the kettle on it.
  d(ink, 56, 46, 19, 18)
  d('#3a3656', 57, 47, 17, 14)
  d('#605878', 57, 47, 17, 2)
  d('#ff8051', 61, 53, 8, 4)
  d('#ffdd87', 62, 55, 6, 2)
  d(ink, 58, 62, 3, 2)
  d(ink, 70, 62, 3, 2)
  disk(ink, 65, 41, 6, 5)
  disk('#5fb7c6', 65, 41, 5, 4)
  d('#a5f3ee', 62, 38, 4, 1)
  d(ink, 71, 38, 3, 2)
  d(ink, 63, 34, 5, 2)
})

/** The room as it stands or hangs, its middle at x and its floor on y. `sway` is how far its lamp swings. */
export function little(b, x, y, { sway = 0, t = 0 }) {
  shell(b.ctx, x, y)
  furniture(b.ctx, x + 8, y - 16)
  const [u, v] = [R(x) + 2, R(y) - high + 16]
  b.line(ink, u, v, u + sway, v + 11, 1)
  b.d(ink, u + sway - 6, v + 11, 13, 5)
  b.d('#ffcc87', u + sway - 5, v + 12, 11, 3)
  b.d('#fff3bb', u + sway - 3, v + 15, 7, 3)
  if (!t) return
  for (let n = 0; n < 3; n++) {
    const s = (t * 0.5 + n / 3) % 1
    b.ctx.globalAlpha = 0.5 * (1 - s)
    b.d('#f7f7ea', x + 34 + R(2 * Math.sin(s * 6 + n)), y - 58 - s * 14, 2, 2)
  }
  b.ctx.globalAlpha = 1
}

/** The pane at its left side, shut or drawn up into the bar. */
export function sash(b, x, y, open) {
  const long = R(64 * (1 - open)) + 4
  const top = y - 64
  b.d(ink, x - 7, top, 14, long)
  b.d('#c57351', x - 6, top, 12, long - 1)
  b.d('#ffcc87', x - 6, top, 2, long - 1)
  if (long > 12) {
    b.d('#8fd3d8', x - 3, top + 3, 6, long - 8)
    b.d('#dff7f4', x - 2, top + 4, 2, Math.min(18, long - 9))
    if (long > 40) b.d('#c57351', x - 3, top + (long >> 1), 6, 2)
  }
}
