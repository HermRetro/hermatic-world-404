import { cream, ink } from '../../../art/brush.js'

// Small things of paper that lie about. They weigh nothing: whoever walks by takes them along for a moment.
const shade = '#a9cdf0'
const R = Math.round
const S = Math.sin

const looks = {
  // Crumpled up and thrown away. It rolls on in front of her foot.
  ball({ d }, x, y, it) {
    const turn = Math.floor(it.x / 5) % 4
    d(ink, x - 5, y - 7, 11, 5)
    d(ink, x - 4, y - 8, 9, 7)
    d(ink, x - 2, y - 9, 5, 9)
    d(cream, x - 4, y - 6, 9, 3)
    d(cream, x - 3, y - 7, 7, 5)
    d(cream, x - 1, y - 8, 4, 7)
    d(shade, x - 3 + (turn % 2) * 3, y - 6 + (turn > 1 ? 3 : 0), 3, 1)
    d(shade, x + 1 - (turn % 2) * 3, y - 2 - (turn > 1 ? 3 : 0), 2, 1)
    d(shade, x - 2, y - 1, 5, 1)
  },
  // A slip with a line on it. It is lifted, sways and comes down.
  slip({ d }, x, y, it, w) {
    const high = R(it.high)
    const tilt = high && !w.reduced ? R(2 * S(it.age * 6)) : 0
    for (const [u, v] of [
      [-6, tilt],
      [-2, 0],
      [2, -tilt],
    ]) {
      d(ink, x + u - 1, y - high - 4 + v, 6, 4)
      d(cream, x + u, y - high - 3 + v, 4, 2)
      d(shade, x + u + 1, y - high - 2 + v, 2, 1)
    }
  },
  // A folded boat. It only rocks, and looks after her.
  boat({ d }, x, y, it, w) {
    const tip = w.reduced ? 0 : R(2 * S(it.age * 9) * Math.max(0, 1 - it.age))
    for (let n = 0; n < 5; n++) {
      d(ink, x - 10 + n + tip, y - 6 + n, 21 - 2 * n, 1)
      if (n) d(n < 3 ? cream : shade, x - 9 + n + tip, y - 6 + n, 19 - 2 * n, 1)
    }
    for (let n = 0; n < 7; n++) {
      d(ink, x - n + tip, y - 13 + n, 2 * n + 1, 1)
      if (n > 1) d(n % 3 ? cream : shade, x - n + 1 + tip, y - 13 + n, 2 * n - 1, 1)
    }
  },
}

const kind = {
  layer: 1,
  start(it) {
    it.age = 9
    it.vx = it.high = 0
  },
  step(it, w, dt) {
    it.age += dt
    const h = w.hero
    const past = Math.abs(h.x - it.x) < 11 && Math.abs(h.y - it.y) < 12 && Math.abs(h.vx) > 40
    if (past && it.age > 0.9) {
      it.age = 0
      it.vx = Math.sign(h.vx) * (it.look === 'ball' ? 190 : it.look === 'slip' ? 34 : 0)
      w.noise('rustle', it.x, it.y)
    }
    if (it.look === 'slip') {
      it.high = it.age < 1.4 ? 26 * S((it.age / 1.4) * Math.PI) : 0
      if (!it.high) it.vx = 0
    } else it.vx *= 1 - Math.min(1, 1.6 * dt)
    if (Math.abs(it.vx) < 3) return
    const x = it.x + it.vx * dt
    // It stays on its own stretch of floor and turns round at the end of it.
    if (Math.abs(x - it.homeX) > it.range || !w.plane.filled(x, it.y, it.y + 2)) it.vx *= -1
    else it.x = x
  },
  paint(it, b, w) {
    looks[it.look](b, R(it.x), R(it.y), it, w)
  },
}

/** `look` 'ball', 'slip' or 'boat', `range` pixels it may go to either side. */
export const scrap = ({ look, range = 110, ...more }) => ({
  ...more,
  look,
  range,
  kind,
  w: 14,
  h: 8,
})
