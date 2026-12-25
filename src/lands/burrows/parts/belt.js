import { ink } from '../../../art/brush.js'

const R = Math.round
const patience = 1.2

const kind = {
  layer: 2,
  start: (it) => (it.at = null),
  step(it, w) {
    const h = w.hero
    if (it.at !== null || Math.abs(h.x - it.x) > 60 || Math.abs(h.y - it.y) > 20 || !(h.sit >= patience))
      return
    it.at = w.time
    it.land.state.belt = true
    w.noise('settle', it.x, it.y)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // Under the boards run three ropes and a line for washing. Where one of the ropes had enough, somebody has
    // put a belt round everything and pulled it tight.
    for (const [n, tone] of ['#d48a59', '#a65d4a', '#d48a59'].entries()) {
      const v = 9 + 3 * n
      b.d(ink, x - 30, y + v - 1, 60, 3)
      for (let u = -30; u < 30; u += 3) b.d(tone, x + u, y + v, 2, 1)
    }
    for (const u of [-24, 22]) b.d('#fff3bb', x + u, y + 8, 2, 9)
    b.d(ink, x - 6, y - 3, 13, 22)
    b.d('#4a6b7c', x - 5, y - 2, 11, 20)
    b.d('#7fb6bd', x - 5, y - 2, 2, 20)
    for (let v = 1; v < 17; v += 4) b.d('#1b2242', x + 2, y + v, 1, 2)
    const open = it.at === null ? 0 : w.reduced ? 1 : Math.min(1, (w.time - it.at) * 2)
    b.d(ink, x - 8, y + 3, 17, 9)
    b.d('#ffcf6d', x - 7, y + 4, 15, 7)
    b.d('#4a6b7c', x - 4, y + 6, 9, 3)
    b.d('#fff3bb', x - 7, y + 4, 15, 1)
    // The prong. It comes loose when she sits down beside it.
    b.line(ink, x - 5, y + 7, x + 4, y + 7 - R(5 * open), 1)
  },
}

/** Nell's belt round the ropes of the bridge. Sit down beside it: it lets go of what is tucked under it. */
export const belt = (more = {}) => ({ kind, w: 60, h: 8, ...more })
