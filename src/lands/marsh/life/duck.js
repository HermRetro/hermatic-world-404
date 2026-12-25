import { boards, lying, standing } from '../furniture/wood.js'
import { keep } from '../../kit/parts/finds/moment.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { odds } from '../../odds.js'
import { prompts } from '../../words.js'

// Below the shelf with the shooting gallery its last row still runs: a tin duck goes past on a rail, out from the
// rock and back round behind it. It has done so for as long as there has been water here, and nobody has ever hit it.
const plain = odd(odds.marsh)
/** @type {any} */
const curiosity = plain.kind
const [long, along, behind] = [104, 5.6, 2.4]
const near = 20

const kind = {
  ...curiosity,
  touch: undefined,
  reach: 14,
  start(it, w) {
    curiosity.start(it, w)
    it.rail = it.x
    it.shown = false
  },
  step(it, w, dt) {
    const u = (w.time % (along + behind)) / along
    it.shown = u < 1
    it.x = it.rail + long * Math.min(1, u)
    if (it.shown) curiosity.step(it, w, dt)
  },
  prompt: (it, w) => (it.taken === null && it.shown && passes(it, w.hero) ? prompts.grab : null),
  use(it, w, h) {
    if (it.taken !== null || !it.shown || !passes(it, h)) return
    keep(it, w, 'curio-pop')
    w.noise('clank', it.x, it.y - 6)
    return 'found'
  },
  paint(it, b, w, t) {
    // Its rail stays there, on a post at the far end, and the hook it sat on goes on without it.
    standing(b, it.rail + long + 2, it.y, 48, 4)
    lying(b, it.rail - 12, it.y - 1, long + 22, 3)
    if (!it.shown) return
    b.d(boards.light, Math.round(it.x) - 1, it.y - 4, 3, 3)
    curiosity.paint(it, b, w, t)
  },
}
const passes = (it, h) => Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 56

/** From column 161 to the east. E while it goes past. */
export const tinDuck = { ...plain, kind }
