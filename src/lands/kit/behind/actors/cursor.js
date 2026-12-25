import { airs } from '../tones.js'
import { smooth } from '../marks.js'
import { behindOf, sound } from '../stage.js'
import { pointer } from './arrow.js'

const R = Math.round
const S = Math.sin
const dash = '#fff3bb'
// It arrives, waits as if it were thinking, and presses once.
const come = 3.2
const click = 4.6

/**
 * The great pale arrow. It glides in, stops with its tip on the `hint` (or on its own `x`, `y`), clicks
 * once and glides on. It changes nothing and gives nothing. `size` 1 is 62 pixels, `twice` clicks twice, `way`
 * is the side it leaves by. Left to itself it comes once in a game, not before her third visit to the land,
 * and never on a day somebody has seen it anywhere else.
 *
 * @param {{ size?: number, way?: number, twice?: boolean, air?: any, hint?: { x: number, y: number },
 *   [more: string]: any }} [options]
 */
export function cursor({ size = 3.4, way = 1, twice = false, air = airs.high.far, ...rest } = {}) {
  const show = pointer(size, air)
  const goal = (it, w) => (it.hint ? behindOf(it, w, it.hint) : { x: it.homeX, y: it.homeY })
  return {
    act: {
      name: 'cursor',
      large: true,
      only: 'arrow',
      lasts: 6,
      fade: 1.4,
      begin(it, w) {
        it.at = goal(it, w)
        it.pressed = 0
      },
      hold(it, w) {
        it.at = goal(it, w)
      },
      step(it, w, dt) {
        const before = it.age - dt
        // While it points it stays on the spot, wherever she goes.
        it.at = goal(it, w)
        for (const at of twice ? [click, click + 0.45] : [click])
          if (before < at && it.age >= at) {
            it.pressed = it.age
            sound(it, w, 'tick', { volume: 1.2 })
          }
        if (it.age > click + 6) it.over = true
      },
      paint(it, { ctx, d }, s) {
        const { age, at } = it
        if (s.w.reduced) return show(ctx, at.x, at.y)
        const u = smooth(age / come)
        const out = Math.max(0, age - click - 1.6)
        const x = at.x - way * (1 - u) * 520 + way * out * out * 30
        const y = at.y + (1 - u) * 90 - 40 * S(u * Math.PI) - out * out * 6
        const since = age - it.pressed
        const press = it.pressed && since < 0.22 ? 3 : 0
        // Two rings of dashes go out from where it pressed.
        if (it.pressed && since < 1.2) {
          const r = R(10 + since * 26)
          for (let n = 0; n < 16; n += 2) {
            const a = (n / 16) * 2 * Math.PI
            d(
              dash + (since < 0.6 ? 'cc' : '66'),
              at.x + r * Math.cos(a) - 1,
              at.y + r * S(a) * 0.7,
              3,
              2,
            )
          }
        }
        show(ctx, x + press, y + press)
      },
    },
    x: rest.hint?.x,
    y: rest.hint?.y,
    id: 'cursor',
    comes: { from: 3, once: true, after: 8, chance: 0.5, rest: 60 },
    ...rest,
  }
}
