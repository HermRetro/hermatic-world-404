import { ink, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { load } from '../../kit/parts/loads/load.js'

// Luz's kettle, and the iron stand beside her kiln on which it belongs.
const R = Math.round
const enamel = ['#173a5c', '#2f7f97', '#6fb6bd', '#d6f0e0']

function draw({ d }) {
  // Handle over the top, spout to the right, a lid with a knob.
  d(ink, 3, -6, 9, 2)
  d(ink, 2, -5, 2, 6)
  d(ink, 11, -5, 2, 6)
  d('#b0805a', 4, -5, 7, 1)
  d(ink, 5, -2, 5, 3)
  d(peach, 6, -1, 3, 1)
  d(ink, 0, 2, 13, 10)
  d(ink, 1, 1, 11, 11)
  d(ink, 12, 3, 4, 4)
  d(ink, 14, 1, 4, 4)
  d(enamel[1], 1, 3, 11, 8)
  d(enamel[1], 2, 2, 9, 9)
  d(enamel[1], 12, 4, 3, 2)
  d(enamel[1], 15, 2, 2, 2)
  d(enamel[2], 2, 2, 7, 2)
  d(enamel[3], 3, 3, 2, 3)
  d(enamel[0], 2, 9, 10, 2)
  // Chipped where it was knocked against the stove.
  d(ink, 8, 7, 2, 1)
  d(cream, 5, 6, 1, 1)
}

/** The kettle as something to carry. `id` is what the stand knows it by. */
export const kettle = (more = {}) =>
  load({
    name: 'kettle',
    w: 14,
    h: 12,
    weight: 0.5,
    paint: draw,
    // One whistle answers another. A few seconds of living light will
    // take her back through the cliff even if the lantern has gone home.
    hear(it, w, { name, by }) {
      if (name !== 'whistle' || by !== w.hero || it !== w.carried) return
      it.until = w.time + 5
      w.noise('kettle', it.x, it.y)
    },
    light: (it, w) => (it.until > w.time ? { x: it.x, y: it.y - 6, radius: 78, hot: false } : null),
    live(it, b, w, t, x, y) {
      if (!(it.until > w.time)) return
      emit(b.ctx, x, y - 6, 78)
      b.d(cream, x - 3, y - 8, 6, 4)
      for (let n = 0; n < 3; n++) {
        const rise = w.reduced ? 4 * n : Math.floor((t * 16 + n * 5) % 15)
        b.d(n === 1 ? cream : enamel[2], x + 9 + Math.floor(rise / 3), y - 12 - rise, 3, 2)
      }
    },
    ...more,
  })

const pot = still(24, 20, (b) => {
  b.ctx.translate(4, 8)
  draw(b)
})
const stand = still(30, 22, ({ d, line }) => {
  d(ink, 3, 4, 24, 4)
  d('#4f5a72', 4, 5, 22, 2)
  d('#8da0c0', 4, 5, 16, 1)
  for (const [u, to] of [
    [6, 3],
    [14, 14],
    [23, 26],
  ]) {
    line(ink, u, 8, to, 20, 3)
    line('#4f5a72', u + 1, 8, to + 1, 20, 1)
  }
  // A pan of embers under it.
  d(ink, 8, 17, 14, 4)
  d('#6b3440', 9, 18, 12, 2)
  for (const u of [10, 13, 17]) d('#ed965b', u, 17, 2, 1)
})
const top = 17
const boils = 2.6

const kind = {
  layer: -1,
  reach: 18,
  sign: { x: 0, y: -14 },
  start(it) {
    it.set = -9
    it.sung = true
  },
  prompt: () => null,
  wants: (it, w, one) => (one.what === 'kettle' && !w.kept(it) ? 'Place' : null),
  use(it, w) {
    w.remove(w.carried)
    it.set = w.time
    it.sung = false
    w.noise('iron', it.x, it.y - top)
    done(w, it)
    return 'operate'
  },
  step(it, w) {
    if (it.sung || w.time - it.set < boils) return
    it.sung = true
    w.call('whistle', it.x, it.y - 30, it, 300, { sound: 'kettle' })
    it.then?.(w, it)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    stand(b.ctx, x, y)
    if (!w.kept(it)) return worn(b, x, y - top)
    // The lid jumps while it boils, and now and then ever after.
    const u = w.time - it.set
    const jumps = !w.reduced && (u > 1.2 && u < 6 ? Math.floor(u * 6) % 2 : (t * 0.5) % 5 < 0.12)
    pot(b.ctx, x, y - top)
    if (jumps) {
      b.d(ink, x - 4, y - top - 15, 6, 2)
      b.d(peach, x - 3, y - top - 15, 4, 1)
    }
    if (u < boils && u > 0) return
    for (let n = 0; n < 4; n++) {
      const v = w.reduced ? (n + 0.5) / 4 : (t * 0.45 + n / 4) % 1
      const side = R(Math.sin(v * 5 + n) * 2)
      const wide = 2 + R(v * 3)
      b.ctx.globalAlpha = 0.5 * (1 - v)
      b.d('#d6f0e0', x + 8 + side + R(v * 5), y - top - 11 - R(v * 26), wide, wide)
    }
    b.ctx.globalAlpha = 1
  },
}

// Where it always stood there is a ring, and over it a pale shape on the wall.
function worn(b, x, y) {
  b.d('#c5b6b1', x - 6, y, 12, 1)
  b.d('#58354c', x - 7, y - 11, 13, 10)
  b.d('#58354c', x + 6, y - 11, 5, 4)
  b.d('#58354c', x - 5, y - 17, 9, 2)
  b.d('#58354c', x - 6, y - 16, 2, 5)
  b.d('#58354c', x + 3, y - 16, 2, 5)
}

/** `then(w, it)` is called when it whistles for the first time. */
export const stove = (options) => ({ kind, w: 26, h: 20, ...options })
