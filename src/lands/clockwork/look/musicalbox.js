import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { tunes } from '../../kit/tunes.js'

// The musical box on its stand over the counter, as large as a carriage: its case with a little stage in it, the two
// doors before that, and the two dancers of tin who live there.
const ink = '#17101c'
const [deep, wood, face, light, rim, cream] = ['#33203a', '#6d3945', '#8a4a43', '#b0684c', '#ffcc87', '#fff3bb'] // prettier-ignore
export const [wide, tall, frame] = [156, 72, 9]
const leaf = (wide - 2 * frame) / 2

export const stage = still(wide + 12, tall + 8, ({ d, disk }, w, h) => {
  const [l, r, top] = [6, w - 6, 8]
  d(ink, l - 1, top - 1, wide + 2, tall + 1)
  d(wood, l, top, wide, tall)
  // Velvet with stars, darker at the sides, and a tall mirror in the middle.
  d('#1c2140', l + frame, top + 9, wide - 2 * frame, tall - 14)
  d('#27305a', l + frame + 14, top + 9, wide - 2 * frame - 28, tall - 14)
  for (let n = 0; n < 26; n++)
    d(n % 5 ? '#8fb0d8' : cream, l + 12 + speck(n, 1, 4) * (wide - 26), top + 11 + speck(n, 2, 4) * 40, 1, 1)
  d(rim, w / 2 - 25, top + 12, 50, 44)
  d(ink, w / 2 - 24, top + 13, 48, 43)
  d('#3f5f7a', w / 2 - 23, top + 14, 46, 42)
  for (let v = 0; v < 42; v++) d('#6f9fb0', w / 2 - 18 + (41 - v) * 0.5, top + 14 + v, 6, 1)
  // Curtains, drawn aside.
  for (const side of [-1, 1])
    for (let n = 0; n < 4; n++)
      d(n % 2 ? '#7c2f45' : '#9f514b', w / 2 + side * (wide / 2 - frame - 2 - n * 4) - 2, top + 9, 4, tall - 14 - n * 3)
  // Boards, and shells for the lamps along their edge.
  d(face, l + frame, top + tall - 9, wide - 2 * frame, 9)
  d(rim, l + frame, top + tall - 9, wide - 2 * frame, 1)
  for (let x = l + 20; x < r - 14; x += 14) {
    disk(ink, x, top + tall - 3, 4, 3)
    disk(rim, x, top + tall - 3, 3, 2)
  }
  // The case around it, with a lid that stands over.
  for (const x of [l, r - frame]) {
    d(face, x, top, frame, tall)
    d(light, x, top, 2, tall)
    d(ink, x + (x === l ? frame : -1), top + 8, 1, tall - 8)
  }
  d(ink, 0, 0, w, 15)
  d(light, 1, 1, w - 2, 12)
  d(rim, 1, 1, w - 2, 2)
  d(wood, 1, 9, w - 2, 4)
  for (let x = 8; x < w - 8; x += 10) d(deep, x, 5, 5, 2)
  for (const x of [1, w - 10]) for (const v of [3, h - 11]) {
    d(ink, x - 1, v - 1, 11, 11)
    d('#d98a52', x, v, 9, 9)
    d(cream, x + 1, v + 1, 3, 2)
  }
}) // prettier-ignore

// On the left leaf the two are carved who are inside, back to back.
const carved = ({ d, disk }, x, foot, way) => {
  d('#c57351', x - 1, foot - 22, 5, 12)
  for (let v = 0; v < 12; v++) d('#c57351', x + 1 - 3 - v * 0.5, foot - 12 + v, 6 + v, 1)
  disk('#c57351', x + 1 + way, foot - 26, 3)
  d('#c57351', x + (way > 0 ? 3 : -7), foot - 19, 7, 2)
}

/** The strip: what the barrel has on it, seen from the other end. A comb is drawn over it, to say where it begins. */
function strip({ d }, x, y) {
  d(ink, x - 1, y - 1, 46, 47)
  d('#f3e0bb', x, y, 44, 45)
  d('#cfa982', x, y + 44, 44, 1)
  d('#7a7088', x + 3, y + 2, 38, 2)
  for (let n = 0; n < 10; n++) d('#7a7088', x + 3 + n * 4, y + 4, 2, 5 - (n >> 1))
  for (const [at, degree] of Object.entries(tunes['clockwork/tune'].notes))
    d('#9f514b', x + 3 + degree * 4.6, y + 40 - Number(at) * 4.6, 6, 3)
}

export const leaves = [0, 1].map((n) =>
  still(leaf, tall - 9, (b, w, h) => {
    const { d } = b
    d(ink, 0, 0, w, h)
    d('#2f6d63', 1, 1, w - 2, h - 2)
    d('#4fa088', 1, 1, w - 2, 1)
    d(ink, 5, 5, w - 10, h - 10)
    d('#23514f', 6, 6, w - 12, h - 12)
    for (const x of [2, w - 5]) for (const y of [2, h - 5]) d(rim, x, y, 3, 3)
    if (n) strip(b, 12, 9)
    else {
      carved(b, 26, 50, -1)
      carved(b, 38, 50, 1)
      d('#c57351', 14, 51, 40, 2)
    }
    d(rim, n ? 2 : w - 4, h / 2 - 3, 2, 7)
  }),
)

// Four views of each, from the front round to the left, seen from above: front, right, back, left.
const views = (paint) => [0, 1, 2, 3].map((view) => still(34, 42, (b) => paint(b, view)))
const looks = ({ d }, y, view) => {
  if (view === 2) return
  const xs = view === 0 ? [14, 18] : view === 1 ? [18] : [14]
  for (const x of xs) d(ink, x, y, 2, 2)
}
export const lady = views((b, view) => {
  const { d, disk } = b
  const side = view === 1 ? 1 : view === 3 ? -1 : 0
  for (let v = 0; v < 20; v++) {
    const half = 4 + v * (side ? 0.38 : 0.5)
    d(ink, 17 - half - 1, 20 + v, 2 * half + 2, 1)
    d(v % 6 === 5 ? cream : '#9f514b', 17 - half, 20 + v, 2 * half, 1)
    d('#c57351', 17 - half + 1, 20 + v, half * 0.6, 1)
  }
  d(ink, 13, 12, 9, 9)
  d('#c57351', 14, 13, 7, 8)
  disk(ink, 17, 8, 6)
  disk('#e6d7c0', 17, 8, 5)
  if (view === 2) disk('#7a4a3c', 17, 7, 5)
  else {
    d('#7a4a3c', 13, 3, 9, 3)
    disk('#7a4a3c', 17 - side * 5, 5, 3)
    d(rim, 16 + side * 3, 9, 2, 1)
  }
  looks(b, 8, view)
  // Her arms are out, wherever she looks.
  const arms = side ? [[17, 17 + side * 13]] : [[6, 13], [21, 28]] // prettier-ignore
  for (const [p, q] of arms) {
    d(ink, Math.min(p, q), 13, Math.abs(q - p), 4)
    d('#e6d7c0', Math.min(p, q), 14, Math.abs(q - p), 2)
  }
})
export const gentleman = views((b, view) => {
  const { d, disk } = b
  const side = view === 1 ? 1 : view === 3 ? -1 : 0
  for (const u of side ? [-2, 1] : [-4, 2]) {
    d(ink, 17 + u - 1, 28, 5, 12)
    d('#403c58', 17 + u, 28, 3, 10)
    d(ink, 17 + u - (side < 0 ? 2 : 1), 38, 6, 2)
  }
  d(ink, 12 - (side > 0 ? 2 : 0), 12, 11 + (side ? 2 : 0), 19)
  d('#35507c', 13 - (side > 0 ? 2 : 0), 13, 9 + (side ? 2 : 0), 17)
  d('#5a78a8', 13, 13, 3, 16)
  if (view === 0) d(cream, 16, 14, 3, 6)
  disk(ink, 17, 8, 6)
  disk('#e6d7c0', 17, 8, 5)
  if (view === 2) disk('#4e3a34', 17, 8, 5)
  d(ink, 11, 1, 13, 4)
  d('#35507c', 13, 0, 9, 4)
  d(rim, 13, 3, 9, 1)
  looks(b, 8, view)
  const arms = side ? [[17, 17 + side * 13]] : [[6, 13], [21, 28]] // prettier-ignore
  for (const [p, q] of arms) {
    d(ink, Math.min(p, q), 13, Math.abs(q - p), 4)
    d('#5a78a8', Math.min(p, q), 14, Math.abs(q - p), 2)
  }
})

export const plinth = still(60, 10, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d(face, 1, 1, w - 2, h - 1)
  d(rim, 1, 1, w - 2, 1)
  for (const x of [6, w - 12]) d(deep, x, 4, 6, 3)
})
