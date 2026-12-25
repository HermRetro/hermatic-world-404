import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { curio } from './curios.js'
import { inHerHand, keep } from './moment.js'

const R = Math.round

// She sees it from about here. The light swings once in 0.9 s, so it never flickers.
const sight = { x: 210, y: 120 }
const swing = 0.9

const curiosity = {
  layer: 1,
  start(it, w) {
    it.taken = w.kept(it) ? -9 : null
    it.seen = null
  },
  touch: (it, w) => it.taken === null && w.meets(it) && keep(it, w, 'curio-pop'),
  step(it, w) {
    if (it.taken !== null || it.seen !== null || !w.meets(it)) return
    const { hero } = w
    if (Math.abs(hero.x - it.x) > sight.x || Math.abs(hero.y - it.y) > sight.y) return
    if (!w.here(it) || w.covered(it)) return
    it.seen = w.time
    w.noise('gleam-light', it.x, it.y - it.h)
  },
  paint(it, b, w) {
    if (it.taken !== null || !w.meets(it)) return
    const x = R(it.x)
    const y = R(it.y)
    curio(it.art).draw(b, x, y, 1)
    glass(it, b, w, x, y - it.h - 5)
    emit(b.ctx, x, y - it.h / 2, 20, gold, 0.4)
  },
  near(it, b, w) {
    if (it.taken !== null) inHerHand(it, b, w, curio(it.art).draw, it.h)
  },
}

// A drop of light over it, six pixels across. The first time she sees it, it swings there and back twice.
function glass(it, b, w, x, y) {
  const age = it.seen === null ? 0 : w.time - it.seen
  const u = age < 2 * swing && !w.reduced ? age / swing : 0
  const far = 7 * (1 - u / 2.4) * Math.sin(u * 2 * Math.PI)
  const at = x + R(far)
  const high = y - 3 + R(Math.abs(far) * -0.3)
  b.d(ink, at - 3, high - 1, 6, 8)
  b.d(ink, at - 4, high, 8, 6)
  b.d(peach, at - 2, high, 4, 6)
  b.d(peach, at - 3, high + 1, 6, 4)
  b.d(cream, at - 2, high + 1, 3, 2)
  b.d(cream, at - 2, high + 1, 1, 3)
  emit(b.ctx, at, high + 3, 12, gold, 0.5)
}

/**
 * A little thing that nobody here can name. It lies on the ground under a drop of light, which swings
 * twice when she first sees it, and is hers when she touches it, also with full hands.
 *
 *   o: odd(odds.marsh)
 *
 * - `id` 'odd:<land>', `art` one of the drawings in `curios.js`
 * - `wrong` and `right: { text, when }` are what a `plinth` writes under it; here they are only passed on
 * - `sets` a signal kept for good, `when` it is only there while that holds
 */
export function odd({ id, art, ...own }) {
  const { w, h } = curio(art)
  return { kind: curiosity, w, h, ...own, id, art }
}
