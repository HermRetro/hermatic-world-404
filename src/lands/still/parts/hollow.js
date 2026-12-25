import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'

// Where the man in the rain goes. Six hooks for six guests, one of them lower than the others, and on that one a small
// coat that would fit her. Everybody else has taken theirs.
const R = Math.round
const [ink, dark, wood, face, light, rim] = [
  '#2a2440',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#fff3bb',
]
const hooks = [-20, -13, -6, 1, 8, 17]
const rack = still(48, 58, ({ d }) => {
  d(ink, 0, 6, 48, 8)
  d(wood, 1, 7, 46, 6)
  d(face, 1, 7, 46, 2)
  for (const u of hooks.slice(0, 5)) {
    d(ink, u + 22, 10, 4, 7)
    d(light, u + 23, 11, 2, 5)
    d(rim, u + 25, 14, 2, 2)
    // Rain has run down the wall here for as long as coats have hung.
    d('#3b2f4c', u + 23, 20, 1, 20 + (u & 7))
  }
  // The umbrella in the corner, still wet. Under it a puddle that does not dry.
  d(ink, 1, 24, 6, 32)
  d('#47506e', 2, 27, 4, 24)
  d('#7f8ba8', 2, 27, 1, 24)
  d(light, 3, 21, 2, 5)
  d(light, 1, 20, 3, 2)
  d('#7f8ba8', 0, 56, 13, 1)
})
const coat = still(20, 34, ({ d }) => {
  d(ink, 9, 0, 3, 5)
  for (let v = 0; v < 26; v++) {
    const half = 4 + R(v * 0.17) + (v > 23 ? 1 : 0)
    d(ink, 10 - half - 1, v + 4, 2 * half + 3, 1)
    d(v % 9 === 8 ? '#e6a24f' : '#f0b95c', 10 - half, v + 4, 2 * half + 1, 1)
    d('#ffdf8f', 10 - half, v + 4, 2, 1)
  }
  d(ink, 10, 7, 1, 23)
  for (const v of [10, 16, 22]) d(rim, 12, v, 2, 2)
  d(dark, 4, 19, 4, 1)
  d(ink, 5, 30, 12, 1)
})

const kind = {
  layer: -2,
  touch: (it, w) => void done(w, it, { y: it.y - 30 }),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    rack(b.ctx, x, y)
    // It moves a little, as if it had only just been hung up.
    const sway = w.reduced ? 0 : R(1.2 * Math.sin(t * 1.3))
    b.d(light, x + 17, y - 42, 2, 5)
    coat(b.ctx, x + 18 + (sway > 0 ? 1 : 0), y - 8)
  },
}
export const cloakroom = () => ({ kind, id: 'cloakroom', w: 48, h: 40 })
