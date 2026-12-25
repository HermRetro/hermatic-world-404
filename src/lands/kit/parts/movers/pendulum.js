import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { looks, deck, bar, casing, sweep, toward } from '../machinery.js'
import { heldBy, slab, tell } from './shared.js'

const C = Math.cos
const R = Math.round
const S = Math.sin

const pendulumKind = {
  layer: -1,
  start(it, w) {
    it.rise = it.homeY - heldBy(it, w)
    it.rate = Math.sqrt(330 / it.long)
    it.turns = it.phase * 2 * Math.PI
    it.part = w.meets(it) ? 1 : 0
    ;[it.x, it.y] = bobAt(it)
  },
  box: (it) => slab(it, true),
  step(it, w, dt) {
    it.part = toward(it.part, w.meets(it) ? 1 : 0, dt * 0.35)
    const before = Math.sign(C(it.turns))
    it.turns += it.rate * dt
    if (it.part > 0.2 && Math.sign(C(it.turns)) !== before) {
      w.noise('creak', it.homeX, roofOf(it), { soft: true })
      tell(it, w, 'comes')
    }
    sweep(w, it, ...bobAt(it))
  },
  paint(it, b) {
    const { homeX, style, w: wide } = it
    const roof = roofOf(it)
    const [x, top] = [R(it.x), R(it.y) - it.h]
    casing(b, homeX - 13, roof - 5, 27, 12, 'iron')
    for (const side of [-1, 1]) {
      bar(b, ink, homeX - 2 + side * 4, roof + 4, x - 2 + side * (wide / 2 - 5), top, 5)
      bar(b, looks[style].mid, homeX - 1 + side * 4, roof + 4, x - 1 + side * (wide / 2 - 5), top, 3)
      bar(b, looks[style].light, homeX - 1 + side * 4, roof + 4, x - 1 + side * (wide / 2 - 5), top)
    }
    b.disk(ink, homeX, roof + 4, 4)
    b.disk('#ef9954', homeX, roof + 4, 2)
    deck(wide, style)(b.ctx, x - wide / 2, top)
  },
}
// Built into something that moves, its roof moves too.
const roofOf = (it) => it.homeY - it.rise
function bobAt(it) {
  const a = it.wideness * it.part * S(it.turns)
  return [it.homeX + it.long * S(a), roofOf(it) + it.long * C(a) + it.h]
}

/**
 * A platform hanging from the roof that swings to and fro. She jumps up through it. While
 * its signal is off it comes to rest. Its letter is the square under the roof.
 *
 * - `long` squares from the roof to the deck
 * - `wide` squares
 * - `swing` how far to each side, in squares
 * - `phase` where it begins, in swings from 0 to 1
 * - `when` the signals it waits for
 * - `calls` the name of a sound it calls each time it turns round, like the tick of a clock
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function pendulum({
  long = 7,
  wide = 3,
  swing: far = 4,
  phase = 0,
  when,
  style = 'brass',
  ...more
} = {}) {
  const wideness = Math.asin(Math.min(0.9, far / long))
  return {
    kind: pendulumKind,
    long: long * size,
    wideness,
    phase,
    when,
    style,
    h: size,
    hang: true,
    ...more,
    w: wide * size,
  }
}
