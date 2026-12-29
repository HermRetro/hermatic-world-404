import { cream, ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'

// A family on the warm heap, all asleep and all of them pointing at the middle of it. The smallest looks who it is.
const R = Math.round
/** @type {[number,number,number,number,string][]} */
const family = [
  [-34, 0, 9, 1, '#a45658'],
  [-20, -3, 6, 1, '#d48a59'],
  [20, -3, 7, -1, '#8e79b8'],
  [35, 0, 10, -1, '#4a9392'],
  [48, 1, 4, -1, '#efa855'],
]
function snail(b, x, y, size, dir, tone, out) {
  b.d(ink, dir > 0 ? x - size : x - size - out * 4, y - 4, size * 2 + 1 + out * 4, 4)
  b.d('#d8a583', dir > 0 ? x - size + 1 : x - size + 1 - out * 4, y - 3, size * 2 - 1 + out * 4, 2)
  b.disk(ink, x, y - size - 1, size)
  b.disk(tone, x, y - size - 1, size - 1)
  if (size > 5) (b.disk(ink, x, y - size - 1, size - 4), b.disk(tone, x, y - size - 1, size - 5))
  b.d(cream, x - (size >> 1), y - size * 2 + 1, Math.max(1, size >> 1), 1)
  if (!out) return
  const front = x + dir * (size + 3)
  b.d(ink, front, y - 9, 1, 6)
  b.d(ink, front - dir * 3, y - 8, 1, 5)
  b.d(cream, front, y - 10, 1, 2)
}
export const snails = at(
  74,
  69,
  toy({
    id: 'snail-family',
    w: 36,
    h: 18,
    layer: 1,
    reach: 4,
    lives(it,w) {
      // Their feet follow the curve of the heap, including the two on
      // the far side. Only the shells move when the sleepers breathe.
      it.feet ??= family.map(([dx])=>{
        const x=it.x+dx
        let y=it.y-12
        while(y<it.y+36 && !w.plane.filled(x,y,y+1)) y++
        return y
      })
    },
    lasts: 3,
    does: (it, w) => void w.noise('snail', it.x, it.y),
    paint(b, x, y, u, it, t) {
      for (const [n, [p, q, size, dir, tone]] of family.entries()) {
        const breath = t && Math.sin(t * 1.1 + n) > 0.6 ? 1 : 0
        snail(
          b,
          x + p,
          it.feet?.[n] ?? y+q,
          size - breath*0.5,
          dir,
          tone,
          n === 4 && u ? R(2 * Math.sin(u * Math.PI)) : 0,
        )
      }
    },
  }),
)
