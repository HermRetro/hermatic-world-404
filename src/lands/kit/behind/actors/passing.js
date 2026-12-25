import { smooth } from '../marks.js'
import { toward } from '../../numbers.js'
import { alongOf, groundAt, seen, sound } from '../stage.js'
import { seldom, wings } from './usual.js'

const R = Math.round

/**
 * Something of a land's own that passes from side to side: carts, a flank, a bulge under the leaves.
 *
 *   passing({ paint: ({ d }, s, it) => d('#1b264a', -60, -30, 120, 30), wide: 120, pace: 24, sits: 'stops' })
 *
 * - `paint(b, s, it)` works around its foot at (0, 0) and looks right; it is turned round for `way` -1.
 *   `it.gone` is how far it has come and `it.speed` 0 to 1, for legs and wheels
 * - without a `y` it goes along the ground of its layer
 * - `path: (u) => dy` with u from 0 to 1 across the picture, for something that rises or bobs
 * - `sits` what it does while she sits: `stops`, `slows`, `sinks`, `hurries` or nothing
 * - `flees: ['bell', 'thud']` sounds that make it hurry away
 * - `calls: 'cart'` a sound of its own every `calling` pixels
 * With reduced motion it is seen at three places one after another, each held and faded.
 */
export function passing({
  paint,
  wide = 100,
  way = 1,
  pace = 24,
  path = (_) => 0,
  sits = null,
  flees = [],
  calls = null,
  calling = 120,
  large = true,
  ...rest
}) {
  const edge = wings + wide / 2
  const answers = { stops: 0, slows: 0.4, hurries: 2.2, sinks: 1 }
  return {
    act: {
      name: 'passing',
      large,
      passes: true,
      fade: 1.4,
      lasts: 12,
      begin(it, w) {
        it.middle = alongOf(it, w) * it.layer.rate
        it.x = it.middle - way * edge
        it.gone = it.sunk = it.scared = 0
        it.speed = 1
      },
      hear(it, name) {
        if (flees.includes(name)) it.scared = 1
      },
      hold(it) {
        const third = Math.min(2, Math.floor(it.age / 4))
        it.x = it.middle + way * (third - 1) * 150
        it.gone = it.x * way - it.middle * way + edge
        it.speed = 0
        it.clear = Math.min(1, smooth((it.age % 4) / 0.8), smooth((4 - (it.age % 4)) / 0.8))
      },
      step(it, w, dt) {
        it.clear = 1
        const goal = it.scared ? 2.6 : w.quiet >= 1 && sits ? answers[sits] : 1
        it.speed = toward(it.speed, goal, dt * 0.8)
        it.sunk = toward(it.sunk, sits === 'sinks' && w.quiet >= 1 ? 1 : 0, dt * 0.35)
        const before = it.gone
        it.gone += pace * it.speed * dt
        it.x += way * pace * it.speed * dt
        if (calls && Math.floor(before / calling) !== Math.floor(it.gone / calling)) sound(it, w, calls)
        const place = seen(it, w).x * way
        if (place > edge + 20 || place < -3 * wings - wide) it.over = true
      },
      paint(it, b, s) {
        const { ctx } = b
        ctx.save()
        ctx.globalAlpha *= it.clear ?? 1
        const u = it.gone / (2 * edge)
        ctx.translate(
          R(it.x),
          R((rest.y === undefined ? groundAt(it, it.x) : it.y) + path(u) + 70 * smooth(it.sunk)),
        )
        ctx.scale(way, 1)
        paint(b, s, it)
        ctx.restore()
      },
    },
    comes: seldom,
    ...rest,
  }
}
