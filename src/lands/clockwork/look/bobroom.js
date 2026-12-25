import { still } from '../../kit/paint/decor.js'

// The room in the bob: an armchair, a stove, a kettle, and a clock without a time. Everything in it hangs straight
// down, whatever the house does, and so does the tea.
const ink = '#17101c'
const R = Math.round
/** Half its width, how far under the middle of the bob its floor lies, and where the stove stands. */
export const [roomy, floor, stoveAt] = [50, 40, 32]
const high = 70

const room = still(2 * roomy + 4, high + 6, ({ d, disk }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#4a2f36', 2, 2, w - 4, high)
  // Striped paper, and a wainscot of the same brass as outside.
  for (let u = 4; u < w - 4; u += 8) d('#57363c', u, 2, 3, high)
  d('#6d3945', 2, high - 20, w - 4, 20)
  d('#a8624a', 2, high - 20, w - 4, 2)
  for (let u = 10; u < w - 6; u += 14) d('#4a2836', u, high - 16, 1, 14)
  d('#d98a52', 0, high, w, 6)
  d('#ffcc87', 0, high, w, 1)
  // A rug.
  d('#2f6d63', 14, high - 1, 46, 2)
  for (let u = 16; u < 58; u += 5) d('#ffcc87', u, high - 1, 2, 1)
  // A shelf with three books and a jar of something round.
  d(ink, 36, 25, 26, 3)
  d('#d98a52', 36, 25, 26, 1)
  for (const [n, tone] of ['#9f514b', '#35507c', '#efa855'].entries()) d(tone, 38 + n * 4, 16 + n, 3, 9 - n)
  disk('#8fb0d8', 56, 20, 4)
  d('#ffcc87', 54, 20, 4, 3)
}) // prettier-ignore

const armchair = still(34, 34, ({ d }) => {
  d(ink, 1, 2, 12, 30)
  d('#2f6d63', 2, 3, 10, 27)
  d('#4fa088', 2, 3, 10, 3)
  d(ink, 4, 17, 28, 14)
  d('#2f6d63', 5, 18, 26, 12)
  d('#4fa088', 5, 18, 26, 3)
  d(ink, 27, 12, 7, 18)
  d('#2f6d63', 28, 13, 5, 16)
  d('#4fa088', 28, 13, 5, 2)
  for (const x of [4, 28]) d(ink, x, 30, 3, 4)
  // It has taken the shape of whoever sits in it most.
  d('#255850', 13, 20, 13, 2)
  d('#fff3dc', 3, 4, 8, 6)
})

const stove = still(28, 46, ({ d }) => {
  d(ink, 10, 0, 8, 26)
  d('#3c3548', 11, 0, 6, 26)
  d('#605878', 11, 0, 2, 26)
  d(ink, 2, 22, 24, 23)
  d('#3c3548', 3, 23, 22, 20)
  d('#605878', 3, 23, 22, 2)
  d(ink, 7, 29, 14, 9)
  for (const x of [4, 21]) d(ink, x, 43, 3, 3)
})

/** Its front, drawn over the house: `u` from shut to open. */
export function cosy(b, x, y, u, w, t) {
  const { ctx } = b
  const wide = R((2 * roomy + 4) * u)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - (wide >> 1), y - 40, wide, high + 20)
  ctx.clip()
  room(ctx, x, y + floor + 6)
  // Two windows, and what goes by in them: the Case, to and fro.
  for (const s of [-1, 1]) {
    const left = x + s * 27 - 10 - (s > 0 ? 4 : 0)
    b.d(ink, left, y - 22, 20, 20)
    b.d('#241a2c', left + 1, y - 21, 18, 18)
    for (let n = 0; n < 3; n++) {
      const p = (((n * 9 - R(x * 0.2)) % 24) + 24) % 24
      if (p < 16) b.d('#ffcc87', left + 1 + p, y - 18 + n * 5, 2, 3)
    }
    b.d('#d98a52', left + 9, y - 21, 1, 18)
    b.d('#d98a52', left - 1, y - 2, 22, 2)
  }
  // A clock without hands. It swings, because everybody here does.
  const lean = t ? R(4 * Math.sin(t * Math.PI)) : 0
  b.disk(ink, x - 1, y - 26, 8)
  b.disk('#f2e3c4', x - 1, y - 26, 6)
  b.d(ink, x - 2, y - 27, 2, 2)
  b.line('#ffcc87', x - 1, y - 18, x - 1 + lean, y - 8, 1)
  b.disk('#ffcc87', x - 1 + lean, y - 7, 2)
  armchair(ctx, x - 30, y + floor)
  stove(ctx, x + stoveAt, y + floor)
  const flame = t ? Math.floor(t * 6) % 3 : 0
  b.d('#c4552f', x + stoveAt - 6, y + floor - 14, 12, 6)
  b.d('#ed965b', x + stoveAt - 5 + flame, y + floor - 13, 8, 5)
  b.d('#fff3bb', x + stoveAt - 3 + flame, y + floor - 11, 4, 3)
  // The kettle.
  const [k, v] = [x + stoveAt - 7, y + floor - 24]
  b.disk(ink, k, v - 4, 6, 5)
  b.disk('#9f514b', k, v - 4, 5, 4)
  b.d(ink, k - 8, v - 7, 3, 2)
  b.d(ink, k - 3, v - 11, 7, 2)
  if (t) for (let n = 0; n < 3; n++) b.d('#e4f1ea', k - 9 - n, v - 9 - n * 3 - (Math.floor(t * 4) % 3), 2, 2) // prettier-ignore
  ctx.restore()
}
