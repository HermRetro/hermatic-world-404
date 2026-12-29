import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'

// What makes the room without a door ready: a slot in its wall with a board behind it, a candle, and a bed.
const R = Math.round
const [ink, light, pale] = ['#2b2b48', '#a67a78', '#ead0b4']
const pace = 92

// A print rubbed through the slot lands where the chalk would. It still
// weighs one and dries just as it would under her own boots.
function rub(it, w, h) {
  const floor = it.land.things.find((one) => one.name === 'guest')
  if (floor.mode !== 'home') return 'locked'
  w.call('scrape', it.x, it.y, it, 160)
  return w.gear.tools.pocket.printOn(h, floor, floor.x, floor.y - floor.h)
}

const sillKind = {
  touchedBy: { ink: rub },
  layer: -1,
  // Whatever comes to lie in it slides down the board and into the room.
  step(it, w) {
    for (const one of w.awake) {
      if (one.what === undefined || one === w.carried || one.gone || one.stuck) continue
      if (one.x > it.x + 17 || one.x < it.x - it.reaches || one.y < it.y - 18 || one.y > it.y + 34)
        continue
      one.vx = Math.min(one.vx, -pace)
      if (!it.sliding) w.call('scrape', it.x, it.y, it, 160)
      it.sliding = w.time
    }
    if (it.sliding && w.time - it.sliding > 0.4) it.sliding = 0
  },
  paint(it, { d, line }) {
    const [x, y] = [R(it.x), R(it.y)]
    // A frame, worn bright below by whatever was pushed through.
    d(ink, x - 9, y - 19, 19, 4)
    d(light, x - 8, y - 18, 17, 2)
    d(pale, x - 8, y - 18, 17, 1)
    d(ink, x - 9, y - 1, 19, 4)
    d(light, x - 8, y, 17, 2)
    d(pale, x - 8, y, 17, 1)
    // The board behind it, on two pegs.
    line(ink, x - 8, y + 1, x - 27, y + 17, 5)
    line(light, x - 8, y + 1, x - 26, y + 16, 3)
    line(pale, x - 8, y, x - 26, y + 15)
    d(ink, x - 12, y + 6, 3, 6)
    // Travelling down the same board, the heel and toe of a little print.
    d('#52699d', x - 19, y + 6, 3, 2)
    d('#94a6d0', x - 16, y + 3, 3, 3)
  },
}
/** A slot one square high whose floor slopes to the left. A load in it slides through, `reaches` px far. */
export const sill = (more) => ({ kind: sillKind, reaches: 38, w: 16, h: 16, ...more })

const set = still(26, 22, ({ d }) => {
  // A shelf with a cup and a stick of brass.
  d(ink, 0, 17, 26, 4)
  d(light, 1, 18, 24, 2)
  d(pale, 1, 18, 24, 1)
  d(ink, 3, 20, 3, 2)
  d(ink, 20, 20, 3, 2)
  d(ink, 3, 11, 8, 7)
  d('#cfbcc2', 4, 12, 6, 5)
  d('#fff3e2', 4, 12, 6, 1)
  d(ink, 11, 13, 2, 3)
  d(ink, 14, 14, 9, 4)
  d('#c9a08f', 15, 15, 7, 2)
  d(ink, 16, 4, 5, 11)
  d('#fff3e2', 17, 5, 3, 9)
  d('#cfbcc2', 19, 6, 1, 8)
  d(ink, 18, 2, 1, 3)
})

const candleKind = {
  layer: -3,
  step(it, w) {
    const h = w.hero
    const { left, top } = it.land
    const [from, to, floor] = it.inside
    const col = (h.x - left) / 16
    const inside = h.ground && col > from && col < to + 1 && Math.abs(h.y - top - floor * 16) < 20
    if (inside) done(w, it, { x: it.x + 5, y: it.y - 20 })
  },
  light: (it, w) => (w.kept(it) ? { x: it.x + 5, y: it.y - 20, radius: 74, hot: false } : null),
  paint(it, b, w, t) {
    set(b.ctx, it.x, it.y)
    if (!w.kept(it)) return
    const [x, y] = [R(it.x) + 5, R(it.y) - 21]
    const sway = w.reduced ? 0 : R(Math.sin(t * 2.1) * 0.7)
    b.d('#c57351', x - 1, y - 3, 3, 5)
    b.d('#ffcc87', x, y - 4 - (sway > 0 ? 1 : 0), 1, 5)
    b.d('#fff3bb', x, y - 1, 1, 2)
    emit(b.ctx, x, y, 74, 0xffcc87, 1)
  },
}
/**
 * Somebody was expected. It lights itself when she stands in the room at last, and burns from then on. The room
 * is `inside`: its first and last column and the row of its floor.
 */
export const candle = (more) => ({ kind: candleKind, free: true, w: 26, h: 22, ...more })

const bedKind = {
  layer: 1,
  // Sitting on the edge of it with Up held lets the evening go on, as beside a fire.
  rests: () => true,
  paint(it, { d }, w, t) {
    if (!it.pillow(w)) return
    // It has not been slept in, and yet the pillow breathes: it lies on what somebody has hidden there.
    const up = w.reduced ? 0 : R(Math.sin(t * 1.4))
    const [x, y] = [R(it.x) - 20, R(it.y) - 36 - up]
    d('#7c7290', x - 12, y, 24, 8)
    d('#fff6ea', x - 11, y, 22, 6)
    d('#fff6ea', x - 9, y - 1, 18, 1)
    d('#ead9d3', x - 11, y + 5, 22, 2)
    for (const side of [-1, 1]) {
      d('#7c7290', x + side * 11 - 1, y + 5, 3, 5 + up)
      d('#ead9d3', x + side * 10 - 1, y + 5, 3, 4 + up)
    }
  },
}
/** The bed on its chains, for resting; `pillow(w)` while something lies under the pillow. */
export const bed = (more) => ({ kind: bedKind, free: true, w: 64, h: 40, ...more })
