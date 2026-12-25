import { decor } from '../../kit/paint/decor.js'

// Where stones have come down for years the moss has given up standing up again.
const pits = (b, w, h) => {
  for (const [x, wide, deep] of [[14, 15, 4], [37, 17, 6], [60, 13, 3], [79, 15, 5]]) {
    const y = h - 5
    b.disk('#1a2a35', x, y, wide / 2 + 1, deep / 2 + 1)
    b.disk('#2c4a45', x, y + 1, wide / 2, deep / 2)
    b.d('#8fae62', x - wide / 2, y - deep / 2, 2, 2)
    b.d('#8fae62', x + wide / 2 - 1, y - deep / 2, 2, 2)
  }
} // prettier-ignore
const kind = decor({ w: 96, h: 12, paint: pits })
export const dents = (more) => ({ kind, w: 96, h: 12, ...more })
