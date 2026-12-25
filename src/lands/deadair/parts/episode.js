import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { talks } from '../texts.js'

// The Serial goes on once the mast sends: that evening the kettle boils at last, and from then on there is one new
// part for every visit. What is different in the kitchen in each of them is painted here.
const parts = ['paint', 'post', 'cat', 'roof']
const R = Math.round

/** Which part is on: null before the mast sends, then 'boiling', and another one every time she comes. */
export function partOf(w, land) {
  const { serial } = land.kept
  if (!serial || !w.on(land, 'carrier')) return null
  const n = w.visits(land.id) - serial
  return n > 0 ? parts[(n - 1) % parts.length] : 'boiling'
}

/** The words of a part, `[who, text]` in turn. */
export const wordsOf = (part) => talks[part]

// A strip of the wall is green already, and the ladder stands where the rest will be.
const paints = still(120, 58, ({ d, line }) => {
  for (let u = 0; u < 62; u += 6) {
    const tall = 44 + ((u * 7) % 9)
    d('#6aa36f', 8 + u, 2, 6, tall)
    d('#8fc48a', 8 + u, 2, 1, tall)
  }
  line(ink, 74, 57, 82, 8, 3)
  line(ink, 98, 57, 90, 8, 3)
  line('#ffdc92', 74, 57, 82, 8, 1)
  line('#ffdc92', 98, 57, 90, 8, 1)
  for (let v = 18; v < 54; v += 9) d('#c98a5b', 82 - ((v - 8) >> 3), v, 9 + ((v - 8) >> 2), 2)
  d(ink, 103, 46, 13, 12)
  d('#a9a2c0', 104, 47, 11, 10)
  d('#6aa36f', 104, 46, 11, 3)
  d('#6aa36f', 107, 49, 2, 5)
})
const letter = still(22, 16, ({ d }) => {
  d(ink, 0, 2, 22, 14)
  d('#fff8e0', 1, 3, 20, 12)
  for (let u = 0; u < 9; u++) d('#d9b98c', 2 + u, 4 + (u >> 1), 1, 1)
  for (let u = 0; u < 9; u++) d('#d9b98c', 19 - u, 4 + (u >> 1), 1, 1)
  d('#cf554a', 9, 8, 4, 4)
})
const parcel = still(32, 26, ({ d }) => {
  d(ink, 1, 10, 30, 16)
  d('#c98a5b', 2, 11, 28, 14)
  d('#ffdc92', 2, 11, 28, 2)
  d('#a45658', 14, 11, 3, 14)
  d(ink, 0, 6, 9, 5)
  d('#ffdc92', 1, 7, 7, 3)
  d(ink, 23, 6, 9, 5)
  d('#ffdc92', 24, 7, 7, 3)
})
const fur = ['#3a3656', '#7d7497']
function cat({ d }, x, y, t, reduced) {
  const looks = reduced ? 1 : Math.sin(t * 0.5)
  const up = looks > -0.6 ? 6 : 2
  d(ink, x - 7, y - 14 - up, 15, 12 + up)
  d(fur[0], x - 6, y - 13 - up, 13, 11 + up)
  for (const u of [-7, 4]) {
    d(ink, x + u, y - 17 - up, 4, 4)
    d(fur[1], x + u + 1, y - 16 - up, 2, 3)
  }
  if (up < 4) return
  for (const u of [-4, 2]) d('#ffcc87', x + u + (looks > 0.3 ? 1 : 0), y - 10 - up, 2, 2)
  d(fur[1], x - 1, y - 7 - up, 3, 1)
}
const paws = [0, 9, 17, 27, 36, 46, 55, 66]

const shown = {
  boiling() {},
  paint: (it, b) => void paints(b.ctx, it.x + 56, it.y),
  post: (it, b) => void letter(b.ctx, it.x + 14, it.y - 24),
  cat(it, b, w, t) {
    cat(b, R(it.x) + 92, R(it.y) - 6, t, w.reduced)
    parcel(b.ctx, it.x + 92, it.y)
  },
  // Green ones, all the way to the door and back.
  roof(it, b) {
    paints(b.ctx, it.x + 56, it.y)
    for (const [n, u] of paws.entries()) {
      const [x, y] = [R(it.x) - 30 + u * 2, R(it.y) + (n % 2 ? 2 : 0)]
      b.d('#8fc48a', x, y, 3, 2)
      b.d('#8fc48a', x - 1, y - 1, 1, 1)
      b.d('#8fc48a', x + 1, y - 1, 1, 1)
      b.d('#8fc48a', x + 3, y - 1, 1, 1)
    }
  },
}

/** What a part has brought into the kitchen. Stands under the middle of the table. */
export const episode = (options) => ({
  kind: {
    layer: -3,
    step(it, w) {
      const { land } = it
      if (land.kept.serial || !w.on(land, 'carrier')) return
      land.kept.serial = w.visits(land.id) || 1
      w.save()
    },
    paint(it, b, w, t) {
      const part = partOf(w, it.land)
      if (part) shown[part](it, b, w, t)
    },
  },
  always: true,
  w: 16,
  h: 40,
  free: true,
  ...options,
})

/** A lantern between two people on a roof. */
export const roofLamp = (options) => ({
  kind: {
    layer: 1,
    light: (it) => ({ x: it.x, y: it.y - 8, radius: 60 }),
    paint(it, b) {
      const [x, y] = [R(it.x), R(it.y)]
      b.d(ink, x - 4, y - 13, 9, 13)
      b.d('#ffcc87', x - 3, y - 11, 7, 8)
      b.d('#fff3bb', x - 1, y - 10, 3, 6)
      b.d(ink, x - 2, y - 17, 5, 1)
      emit(b.ctx, x, y - 8, 64, '#ffcc87', 0.8)
    },
  },
  w: 9,
  h: 40,
  clears: 52,
  ...options,
})
