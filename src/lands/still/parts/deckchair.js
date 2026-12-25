import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'

// The best seat in the house. Whoever has sat in it once finds the lantern beside it lit, and sees it from the
// whole valley.
const R = Math.round
const [ink, dark, wood, light] = ['#2a2440', '#8f4d49', '#c57351', '#ffcc87']

const seat = still(34, 28, (b) => {
  const { d, line } = b
  // Two frames that cross, and a cloth that has hung through.
  const bar = (x0, y0, x1, y1) => {
    line(ink, x0, y0, x1, y1, 4)
    line(wood, x0 + 1, y0 + 1, x1 + 1, y1 + 1, 2)
  }
  bar(4, 1, 27, 24)
  bar(4, 24, 24, 12)
  bar(22, 11, 30, 11)
  const cloth = (tone, more) => {
    for (let v = 0; v < 20; v++) {
      const u = v / 19
      d(
        tone ?? (v % 6 < 3 ? '#e0795c' : '#fff3d6'),
        6 + 18 * u ** 1.25 - more,
        2 + 14 * u + 5 * Math.sin(u * Math.PI) - more,
        5 + 2 * more,
        2 + 2 * more,
      )
    }
  }
  cloth(ink, 1)
  cloth(null, 0)
  d(light, 4, 1, 3, 1)
})

const kind = {
  layer: -1,
  step(it, w) {
    const h = w.hero
    if (w.kept(it) || !(h.sit > 0.9)) return
    if (Math.abs(h.x - it.x) > 26 || Math.abs(h.y - it.y) > 4) return
    done(w, it, { x: it.x + it.arm, y: it.y - 18 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    seat(b.ctx, x, y)
    // On an arm of the clock's stick.
    const u = x + it.arm
    const lit = w.kept(it)
    b.d(ink, u - 10, y - 23, 13, 3)
    b.d(dark, u - 9, y - 22, 11, 1)
    b.d(ink, u, y - 21, 1, 3)
    b.d(ink, u - 4, y - 18, 9, 12)
    b.d(lit ? '#ffb45e' : '#4b3a5c', u - 3, y - 16, 7, 8)
    if (lit) b.d('#fff3bb', u - 1, y - 14, 3, 5)
    b.d(light, u - 4, y - 18, 9, 1)
    b.d(wood, u - 3, y - 7, 7, 1)
    if (lit) emit(b.ctx, u, y - 12, 84, warm, 1)
  },
}

/** Stands on the ground; the lantern hangs `arm` pixels to its right. */
export const deckchair = ({ arm }) => ({ kind, id: 'deckchair', sets: 'needle', arm, w: 34, h: 28 })
