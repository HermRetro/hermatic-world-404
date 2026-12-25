import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'

// Where the man in the rain goes. Six hooks for six guests, one of them lower than the others. Everybody has taken
// theirs, and nobody has hung anything on the low one yet.
const R = Math.round
const [ink, wood, face, light, rim] = ['#2a2440', '#8f4d49', '#c57351', '#ffcc87', '#fff3bb']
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
// Where the false stones were the rock is broken, and the dark goes a little way out over the road.
function mouth({ d }, x, y) {
  for (let v = 0; v < 64; v += 2) {
    const long = R(5 + 2.4 * Math.sin(v * 0.17) + 2 * Math.sin(v * 0.43 + 1))
    d(v % 6 ? '#352d49' : '#423852', x - long, y - 2 - v, long, 2)
    d('#8b7873', x - long, y - 2 - v, 1, 2)
  }
}

const kind = {
  layer: -2,
  touch: (it, w) => void done(w, it, { y: it.y - 30 }),
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    mouth(b, x - 40, y)
    rack(b.ctx, x, y)
    b.d(ink, x + 16, y - 42, 4, 7)
    b.d(light, x + 17, y - 41, 2, 5)
    b.d(rim, x + 19, y - 38, 2, 2)
  },
}
export const cloakroom = () => ({ kind, id: 'cloakroom', w: 48, h: 40 })
