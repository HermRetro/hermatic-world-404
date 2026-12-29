import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'

// The lifeguard's chair, high over the shallow end. Its seat is warm. Whoever climbs up and looks through the
// handheld sees who is sitting there already.
const high = 54
const wood = still(38, 88, ({ d, line }, w, h) => {
  for (const [a, z] of [
    [8, 1],
    [w - 9, w - 2],
  ]) {
    line(ink, a, h - high, z, h - 1, 5)
    line('#cfeadb', a, h - high, z, h - 2, 2)
  }
  for (const v of [12, 25]) {
    d(ink, 7 - (v >> 2), h - v - 1, w - 14 + (v >> 1), 4)
    d('#8fbdb4', 7 - (v >> 2), h - v, w - 14 + (v >> 1), 2)
  }
  d(ink, 4, h - high, w - 8, 6)
  d('#ed965b', 5, h - high + 1, w - 10, 3)
  d('#ffcc87', 5, h - high + 1, w - 10, 1)
  // Its back, with a hook for a towel.
  d(ink, 3, 6, 5, h - high - 6)
  d('#cfeadb', 4, 7, 3, h - high - 7)
  for (const v of [9, 17, 25]) (d(ink, 6, v, 9, 5), d('#8fbdb4', 7, v + 1, 7, 3))
  d(ink, 1, 12, 4, 15)
  d('#c57351', 2, 13, 2, 13)
})

const kind = {
  layer: -1,
  start: (it) => (it.looked = 0),
  box: (it) => ({ left: it.x - 15, right: it.x + 15, top: it.y - high, bottom: it.y - high + 6, ledge: true }), // prettier-ignore
  step(it, w, dt) {
    if (w.kept(it)) return
    const h = w.hero
    const seen = w.rests(h.ground, it) && w.gear.tools.handheld.sees(it.x, it.y - high - 14)
    it.looked = seen ? it.looked + dt : 0
    if (it.looked < 1.2) return
    // He looks down at her for a while, and gets up.
    done(w, it, { y: it.y - high - 20 })
    w.say(
      it.says,
      it.land.things.find((one) => one.name === 'lifeguard'),
    )
  },
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    wood(b.ctx, x, y)
    if (!w.kept(it)) {
      // The three teeth of the link socket are the same as on the handheld.
      b.d('#402539',x-13,y-high+2,26,4)
      for(const u of [-4,0,4]) b.d('#ffcc87',x+u-1,y-high+2,2,3)
      // Warm: a little air trembles over the seat.
      for (let n = 0; n < 3; n++) {
        const u = w.reduced ? n / 3 : (t * 0.3 + n / 3) % 1
        b.d('#ffcc87', x - 6 + n * 6 + Math.round(2 * Math.sin(t * 2 + n)), y - high - 3 - Math.round(u * 9), 1, 2) // prettier-ignore
      }
      return
    }
    // Hers now. It has a cushion and a towel.
    b.d(ink, x - 11, y - high - 3, 23, 4)
    b.d('#c4545c', x - 10, y - high - 2, 21, 3)
    b.d('#ffb0a0', x - 10, y - high - 2, 21, 1)
  },
}
export const highChair = (more = {}) => ({ kind, w: 38, h: 88, ...more })
