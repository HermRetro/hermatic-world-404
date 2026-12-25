import { cream, ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'

// Under the Curtain lives somebody who is somebody else on every visit: a caterpillar, a cocoon, and one who flies.
const R = Math.round
const S = Math.sin
const stages = 3
const long = 7

function crawling(b, x, y, t, startled) {
  for (let n = 0; n < long; n++) {
    const hump = startled ? 0 : R(2 * Math.max(0, S(t * 3 - n * 0.9)))
    b.d(ink, x - 13 + n * 4, y - 7 - hump, 6, 7)
    b.d(n % 2 ? '#8fae62' : '#ffcc87', x - 12 + n * 4, y - 6 - hump, 4, 5)
  }
  b.d(ink, x + 13, y - 11, 8, 9)
  b.d('#ee8a5e', x + 14, y - 10, 6, 7)
  b.d(ink, x + 17, y - 8, 1, startled ? 3 : 2)
  b.d(ink, x + 15, y - 14, 1, 4)
  b.d(ink, x + 19, y - 14, 1, 4)
}
function cocoon(b, x, y, t, startled) {
  // Hung on a bent straw that sticks out of the boards.
  const sways = R((startled ? 3 : 1) * S(t * (startled ? 14 : 1.2)))
  b.line(ink, x - 9, y, x - 5, y - 30, 3)
  b.line('#d48a59', x - 9, y, x - 5, y - 30)
  b.line(ink, x - 5, y - 30, x + 3, y - 32, 3)
  b.d(ink, x + 2 + sways, y - 32, 1, 5)
  b.disk(ink, x + 2 + sways, y - 19, 6, 10)
  b.disk('#c5b6b1', x + 2 + sways, y - 19, 5, 9)
  for (let v = -24; v < -11; v += 3) b.d('#8e79b8', x - 2 + sways, y + v, 8, 1)
  b.d(cream, x - 1 + sways, y - 26, 2, 6)
}
function flying(b, x, y, t) {
  const open = t ? Math.abs(S(t * 9)) : 0.8
  const wide = R(2 + 8 * open)
  for (const { side, tone } of [
    { side: -1, tone: '#e17c50' },
    { side: 1, tone: '#ffbe74' },
  ]) {
    const from = side < 0 ? x - wide : x + 1
    b.d(ink, from - 1, y - 9, wide + 2, 9)
    b.d(tone, from, y - 8, wide, 7)
    b.d(cream, from + (side < 0 ? 1 : wide - 3), y - 7, 2, 2)
    b.d(ink, from, y - 1, wide - 1, 4)
    b.d('#8e79b8', from, y - 1, wide - 1, 3)
  }
  b.d(ink, x - 1, y - 10, 2, 13)
}

export const caterpillar = at(
  25,
  36,
  toy({
    id: 'somebody-else',
    w: 26,
    h: 16,
    layer: 1,
    lasts: 1.6,
    does: (it, w) => void w.noise(it.stage === 2 ? 'moth' : 'rustle', it.x, it.y, { volume: 0.5 }),
    lives(it, w, dt) {
      it.stage ??= Math.max(0, w.visits(it.land.id) - 1) % stages
      if (it.stage !== 2) return
      // It comes to whoever sits there.
      const { hero } = w
      const calm = w.quiet >= 1 && Math.hypot(hero.x - it.homeX, hero.y - it.homeY) < 220
      const [x, y] = calm ? [hero.x + 16, hero.y - 34] : [it.homeX, it.homeY - 16]
      const pace = Math.min(1, dt * 1.4)
      it.flyX = (it.flyX ?? it.homeX) + (x - (it.flyX ?? it.homeX)) * pace
      it.flyY = (it.flyY ?? y) + (y - (it.flyY ?? y)) * pace
    },
    paint(b, x, y, u, it, t) {
      if (it.stage === 0) crawling(b, x + (t && !u ? R(8 * S(t * 0.16)) : 0), y, t, u > 0)
      else if (it.stage === 1) cocoon(b, x, y, t, u > 0)
      else flying(b, R((it.flyX ?? x) + 9 * S(t * 1.1)), R((it.flyY ?? y - 16) + 5 * S(t * 1.9) - 14 * S(u * 3.14)), t) // prettier-ignore
    },
  }),
)
