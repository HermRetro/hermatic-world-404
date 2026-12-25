import { airs } from '../tones.js'
import { halo } from '../marks.js'
import { behindOf, groundAt, seen } from '../stage.js'

const R = Math.round

/**
 * Lit windows far away, `at: [[dx, dy], ...]` from the place of the actor. They are those of one long house
 * that stands on the ground of its layer; with `house: false` its layer has to have a wall there. While she
 * runs they go dark one after another, the nearest first, and when she sits they light up again. The one
 * nearest to the `hint` is the last to go and the first to come back.
 * With `lit: (w) => how many` the first so many are lit instead, whatever she does, or `(w, n) => true`
 * for each of them with `each: true`. `size` is `[wide, high]`.
 *
 * @param {{ at?: number[][], size?: number[], lamp?: string, air?: any, each?: boolean, house?: boolean,
 *   lit?: ((w: any, n?: number) => number | boolean) | null, [more: string]: any }} [options]
 */
export function windows({
  at = [[0, 0]],
  size = [5, 7],
  lamp = '#ffcc87',
  air = airs.deep.mid,
  lit = null,
  each = false,
  house = true,
  ...rest
} = {}) {
  const [wide, high] = size
  // One goes at a time, and none sooner than this after the last.
  const pause = 0.4
  return {
    act: {
      name: 'windows',
      start(it) {
        it.on = at.map(() => true)
        it.next = 0
      },
      hold(it, w) {
        this.step(it, w)
      },
      step(it, w) {
        if (lit) {
          const many = each ? 0 : Number(lit(w))
          it.on = at.map((_, n) => (each ? !!lit(w, n) : n < many))
          return
        }
        if (w.time < it.next) return
        const running = Math.abs(w.hero.vx) > 60
        if (!running && w.quiet < 0.5) return
        const goal = it.hint && behindOf(it, w, it.hint)
        const own = seen(it, w).x
        const worth = (/** @type {number[]} */ [dx, dy]) =>
          goal ? Math.hypot(it.x + dx - goal.x, it.y + dy - goal.y) : Math.abs(own + dx)
        const ready = at.map((_, n) => n).filter((n) => it.on[n] === running)
        // With a hint the last one stays: it is the one worth looking at.
        if (!ready.length || (running && goal && ready.length === 1)) return
        const far = running && !!goal
        ready.sort((a, b) => (far ? worth(at[b]) - worth(at[a]) : worth(at[a]) - worth(at[b])))
        it.on[ready[0]] = !running
        it.next = w.time + pause
      },
      paint(it, { ctx, d }, s) {
        if (house) {
          const left = Math.min(...at.map(([dx]) => dx)) - 12
          const across = Math.max(...at.map(([dx]) => dx)) + 12 - left
          const roof = R(it.y + Math.min(...at.map(([, dy]) => dy))) - high - 8
          const foot = R(Math.max(groundAt(it, it.x + left), groundAt(it, it.x + left + across))) + 3
          d(air.shade, it.x + left, roof, across, foot - roof)
          d(air.body, it.x + left + 1, roof + 3, across - 2, foot - roof - 3)
          for (let n = 0; n < 6; n++)
            d(air.shade, it.x + left - 4 + n * 2, roof - n, across + 8 - n * 4, 1)
          d(air.rim, it.x + left + 6, roof - 6, across - 12, 1)
        }
        for (const [n, [dx, dy]] of at.entries()) {
          const x = R(it.x + dx) - (wide >> 1)
          const y = R(it.y + dy) - high
          d(air.shade, x - 1, y - 1, wide + 2, high + 2)
          if (!it.on[n]) {
            d(air.rim, x, y, wide, 1)
            continue
          }
          halo(ctx, x + (wide >> 1), y + (high >> 1), 9, lamp)
          d(lamp, x, y, wide, high)
          d('#fff3bb', x, y, wide, 2)
          d(air.shade, x + (wide >> 1), y, 1, high)
          s.shine(x + wide / 2, y + high / 2, 14, lamp, 0.35)
        }
      },
    },
    ...rest,
  }
}
