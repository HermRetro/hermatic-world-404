import { emit } from '../../../lighting/lights.js'
import { cream, ink, peach, red } from '../../../art/brush.js'
import { aloft, found, glint } from '../../kit/parts/finds/moment.js'
import { done } from '../../kit/parts/finds/done.js'

// Small things of the road that are hers once she touches them. Each is a drawing of its own, nothing else has it.
const R = Math.round
const kind = {
  layer: 1,
  start: (it, w) => (it.taken = w.kept(it) ? -9 : null),
  touch(it, w) {
    if (it.taken !== null || !w.meets(it)) return
    done(w, it)
    found(it, w, 'found')
    if (it.gives) w.found.add(it.gives)
  },
  paint(it, b, w) {
    if (it.taken !== null || !w.meets(it)) return
    it.draw(b, R(it.x), R(it.y))
    glint(b, w, R(it.x), R(it.y), it.w, it.h)
    emit(b.ctx, it.x, it.y - it.h / 2, 18, undefined, 0.4)
  },
  near(it, b, w) {
    if (it.taken !== null) aloft(it, b, w, it.draw, it.h)
  },
}
/**
 * `draw(b, x, y)` with the middle of its foot at x, y. `gives` another name it is known by.
 * @param {Record<string, any>} options
 */
export const trinket = (options) => ({ kind, w: 14, h: 12, ...options })

export const knot = ({ d, line }, x, y) => {
  for (const [tone, wide] of /** @type {[string, number][]} */ ([
    [ink, 4],
    ['#c08a5a', 2],
  ])) {
    line(tone, x - 7, y - 2, x + 5, y - 9, wide)
    line(tone, x - 5, y - 9, x + 6, y - 2, wide)
    d(tone, x - 4, y - 7, 8, wide + 1)
  }
  d(peach, x - 3, y - 6, 5, 1)
}
export const mitten = ({ d }, x, y) => {
  d(ink, x - 5, y - 13, 9, 13)
  d(ink, x + 3, y - 9, 4, 6)
  d('#c4545c', x - 4, y - 12, 7, 8)
  d('#c4545c', x + 3, y - 8, 3, 4)
  d('#e08a7a', x - 4, y - 12, 2, 6)
  d(cream, x - 4, y - 4, 7, 3)
  d(red, x - 4, y - 3, 7, 1)
}
export const crayon = ({ line, d }, x, y) => {
  line(ink, x - 6, y - 4, x + 5, y - 7, 4)
  line('#4f9a72', x - 5, y - 3, x + 4, y - 6, 2)
  d('#8fd0a0', x - 2, y - 5, 2, 1)
  d('#2f6a5a', x + 5, y - 6, 2, 2)
}
