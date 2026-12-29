import { ink } from '../../../art/brush.js'
import { brass } from '../pieces/metal.js'

// A ship's bell on a bent arm with a rope to pull. It rings for somebody who lives in the water next door, and
// says so with a card on the post.
const R = Math.round

const kind = {
  touchedBy:{ bobbin:true,key:true,fork:true },
  reach: 14,
  layer: -1,
  start: (it) => (it.rung = -9),
  prompt: () => 'Ring',
  use(it, w) {
    it.rung = w.time
    w.play(it, 1, { name: 'bell', sound: 'great-bell', up: it.h, over: 26, range: 420 })
    w.set(it.land, it.sets, true)
    return 'operate'
  },
  step(it, w) {
    if (w.on(it.land, it.sets) && w.time - it.rung > 0.6) w.set(it.land, it.sets, false)
  },
  paint(it, b, w) {
    const { d, disk, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    const age = w.time - it.rung
    const swing = age < 2 && !w.reduced ? R(4 * Math.sin(age * 11) * (1 - age / 2)) : 0
    const top = y - it.h
    // The post with its foot, and an arm that ends in a curl.
    d(ink, x - 15, top, 6, it.h)
    d(brass.body, x - 14, top + 1, 4, it.h - 1)
    d(brass.rim, x - 14, top + 1, 1, it.h - 1)
    d(ink, x - 19, y - 4, 14, 4)
    d(brass.light, x - 18, y - 3, 12, 2)
    disk(ink, x - 12, top - 1, 4)
    disk(brass.rim, x - 12, top - 1, 3)
    d(ink, x - 10, top + 4, 22, 5)
    d(brass.light, x - 10, top + 5, 21, 3)
    d(brass.rim, x - 10, top + 5, 21, 1)
    line(ink, x - 9, top + 18, x, top + 9, 3)
    // Two knots on the pull. A call leaves the two local waterlines
    // side by side, at the same spacing as the windows of the Throat.
    if(age<8){
      const { n,t }=it.land.kept
      for(const [side,marks] of [[-1,t],[1,n]]) {
        const at=x-12+side*3
        d(ink,at-3,y-26,6,19)
        d('#2b5c69',at-2,y-25,4,17)
        d('#5fb7c6',at-2,y-9-marks*5,4,marks*5)
        d('#ffcc87',at-2,y-10-marks*5,4,2)
      }
    }
    // The bell itself.
    const u = x + 5
    d(ink, u - 1, top + 8, 3, 4)
    for (let v = 0; v < 18; v++) {
      const half = R(5 + (v < 4 ? v * 0.8 : 3 + ((v - 4) / 13) ** 2 * 4))
      const c = u + R((swing * v) / 18)
      d(ink, c - half - 1, top + 11 + v, 2 * half + 3)
      d('#c98446', c - half, top + 11 + v, 2 * half + 1)
      d('#ffcc87', c - half + 1, top + 11 + v, Math.max(1, half - 3))
      d('#7a4348', c + half - 3, top + 11 + v, 3)
    }
    d(ink, u + swing - 11, top + 29, 23, 2)
    d('#fff3bb', u + swing - 10, top + 29, 9, 1)
    // Its rope, with a wooden ball for wet hands.
    const [a, e] = [u - R(swing * 0.6), top + 47]
    line('#d9bb8c', u + swing, top + 31, a, e)
    disk(ink, a, e + 2, 3, 4)
    disk('#c57351', a, e + 2, 2, 3)
    if (!it.card) return
    d(ink, x - 22, top + 20, 20, 15)
    d('#f3e0bb', x - 21, top + 21, 18, 13)
    for (const [v, wide] of [[24, 13], [27, 9], [31, 11]]) d('#7a4348', x - 18, top + v, wide, 1) // prettier-ignore
  },
}

/** `sets` is on for a moment when it is rung, `card` hangs a card on its post. */
export const dinnerBell = ({ sets, card = false, ...more }) => ({
  kind,
  sets,
  card,
  w: 34,
  h: 62,
  ...more,
})
