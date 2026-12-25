import { ink, peach } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { sling } from '../../paint/fittings.js'
import { prompts } from '../../../words.js'
import { done } from '../finds/done.js'

const R = Math.round
const speed = 400
const shown = 2 * size

const headOf = (it) => R(it.homeY) - (it.beside ? 8 : 0)

const kind = {
  always: true,
  reach: 14,
  mark: (it, w) => (w.kept(it) ? null : 'left'),
  start(it, w) {
    it.out = w.kept(it) ? it.long : 0
  },
  prompt: (it, w) => (it.hook || w.kept(it) ? null : prompts.kick),
  use(it, w) {
    done(w, it)
    w.call('rope', it.x, it.y, it, 160)
    return 'operate'
  },
  step(it, w, dt) {
    if (it.when !== undefined && !w.kept(it) && w.meets(it)) {
      w.keep(it)
      if (it.sets) w.set(it.land, it.sets, true, true)
      w.call('rope', it.x, it.y, it, 160)
    }
    if (w.kept(it)) it.out = w.reduced ? it.long : Math.min(it.long, it.out + speed * dt)
  },
  rope: (it) => (it.out < shown ? null : [ropeOf(it), headOf(it), R(it.homeY + it.out)]),
  paint(it, b) {
    const [x, y] = [R(it.homeX), R(it.homeY)]
    if (it.hook) hook(b, x, y)
    else if (it.beside) peg(b, x, y, it.beside)
    else post(b, x, y)
    if (!it.out) return it.hook ? roll(b, x, y + 9, it.tone) : heap(b, x, y, it)
    const from = it.hook ? y + 3 : it.beside ? y - 5 : y - 35
    if (it.beside) b.d(it.tone, x + (it.beside > 0 ? 4 : -size), y - 5, size - 4, 2)
    const [u, end] = [ropeOf(it), R(it.homeY + it.out)]
    for (let v = from; v < end; v += size) sling(b, u, v, Math.min(end, v + size), it.tone)
    b.d(ink, u - 3, end - 5, 7, 6)
    b.d(it.tone, u - 2, end - 4, 5, 4)
  },
}
const ropeOf = (it) => R(it.homeX) + it.beside * size

// What it is tied to.
function post(b, x, y) {
  b.d(ink, x + 7, y - 40, 7, 40)
  b.d('#6d3945', x + 8, y - 39, 5, 39)
  b.d('#c57351', x + 8, y - 39, 1, 39)
  b.d(peach, x + 7, y - 40, 7, 1)
  b.d(ink, x - 1, y - 36, 10, 3)
  b.d('#d48a59', x, y - 35, 9, 1)
}
function peg(b, x, y, side) {
  b.d(ink, x - 4, y - 7, 8, 8)
  b.d('#6f6680', x - 3, y - 6, 6, 6)
  b.d('#e4d8dc', x - 3, y - 6, 6, 1)
  // Over the edge it lies on a worn piece of wood.
  const to = side > 0 ? x + 4 : x - 17
  b.d(ink, to, y - 6, 13, 4)
}
function hook(b, x, y) {
  b.d(ink, x - 7, y - 1, 14, 5)
  b.d('#6f6680', x - 6, y, 12, 3)
  b.d('#e4d8dc', x - 6, y, 12, 1)
  b.d(ink, x - 2, y + 3, 5, 4)
}

// Turn upon turn, with the light on the upper edge of each.
function heap(b, x, y, { beside, tone }) {
  const middle = x - beside * 8
  for (const [n, r] of [10, 9, 7].entries()) {
    const v = y - 4 * (n + 1)
    b.d(ink, middle - r - 1, v - 1, 2 * r + 2, 5)
    b.d('#6d3945', middle - r, v, 2 * r, 3)
    b.d(tone, middle - r, v, 2 * r - 1, 2)
    for (let u = 2 - r; u < r - 2; u += 5) b.d(peach, middle + u, v, 2, 1)
  }
  if (!beside) return
  b.d(tone, beside > 0 ? x + 4 : x - 13, y - 5, 9, 2)
}
function roll(b, x, y, tone) {
  b.disk(ink, x, y + 3, 8, 9)
  b.disk(tone, x, y + 3, 7, 8)
  b.disk('#6d3945', x, y + 3, 5, 6)
  b.disk(tone, x, y + 3, 4, 5)
  b.disk(ink, x, y + 3, 2, 3)
}

/**
 * A rope that is still rolled up. Let down it hangs there for good, and is a way up as well as down.
 *
 *     at(12, 9, coil({ id: 'cellar-rope', long: 8, beside: 1 }))
 *
 * - `long` squares it reaches down below the floor of its square, with `hook` below the roof over it
 * - `beside` 1 or -1: it hangs down one square to the right or left, over the edge of the ground she stands on.
 *   0 needs boards under it, and goes down through them
 * - `hook: true` it hangs rolled up under the roof, out of reach, and waits for `when`
 * - `when` it comes down by itself once these hold; without `hook` E does it before that
 * - `sets` a signal, kept
 * - `tone` the colour of the rope
 * @param {{ id: string, long: number, beside?: -1 | 0 | 1, hook?: boolean, when?: any, sets?: string, tone?: string, [more: string]: any }} options
 */
export function coil({ long, beside = 0, hook = false, tone = '#d48a59', ...more }) {
  if (!more.id) throw Error('A coil stays down for good and needs an id')
  if (hook && more.when === undefined) throw Error(more.id + ' hangs on a hook and waits for nothing')
  return {
    kind,
    w: 20,
    h: 16,
    hang: hook,
    ...more,
    long: long * size,
    beside: hook ? 0 : beside,
    hook,
    tone,
  }
}
