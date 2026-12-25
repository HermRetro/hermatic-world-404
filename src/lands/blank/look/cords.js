// What holds it all, above and below the squares she can walk on: the cords of the sheet go up out of the
// picture, and the poles of the scaffolding down into the evening.
import { across, down } from './places.js'

const cords = [34, 66, 99, 133, 165]
const poles = [3, 12, 21, 28, 172, 180, 189, 197]
const far = 420

export function paintCords(b, { ox, oy, W, H }) {
  const top = down(0)
  if (oy < top)
    for (const col of cords) {
      const x = across(col)
      if (x < ox - 12 || x > ox + W + 12) continue
      b.d('#1b1430', x - 1, oy, 3, top - oy)
      b.d('#8a4a50', x, oy, 1, top - oy)
      b.d('#1b1430', x - 4, top - 5, 9, 7)
      b.d('#d48a59', x - 3, top - 4, 7, 2)
    }
  const foot = down(58)
  if (oy + H > foot)
    for (const col of poles) {
      const x = across(col)
      if (x < ox - 8 || x > ox + W + 8) continue
      b.d('#1b1430', x - 3, foot, 7, Math.min(far, oy + H - foot))
      b.d('#472a3c', x - 2, foot, 5, Math.min(far, oy + H - foot))
      b.d('#6d3945', x - 2, foot, 1, Math.min(far, oy + H - foot))
    }
}
