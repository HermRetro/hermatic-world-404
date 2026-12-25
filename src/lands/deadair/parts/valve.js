import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'
import { belongs } from './belongs.js'

// A valve of the mast, as large as a jar: a glass bulb on a brass foot, warm by itself wherever it is.
function glass({ d, disk }) {
  disk(ink, 6, 6, 6, 6)
  d(ink, 0, 6, 13, 6)
  disk('#7f3f46', 6, 6, 5, 5)
  d('#7f3f46', 1, 6, 11, 5)
  // What glows in it: a cage of wire with a bright thread.
  d('#d9734f', 3, 4, 7, 7)
  d('#ffb765', 4, 4, 5, 7)
  d('#fff3bb', 6, 3, 1, 8)
  for (const x of [4, 8]) d('#a5585a', x, 5, 1, 6)
  d('#fff8e0', 2, 3, 1, 5)
  d('#ffcc87', 3, 2)
  d(ink, 0, 11, 13, 5)
  d('#c98462', 1, 12, 11, 3)
  d('#ffdc92', 1, 12, 11, 1)
  for (const x of [2, 6, 10]) d(ink, x, 16, 1, 2)
}

export const warmth = 60

/**
 * One of the four valves of the mast. `from` is the channel of its first place, `fixed` as for `belongs`. Its
 * light opens a circle in the snow, on her head as well.
 *
 * @param {{ id: string, from: number, fixed?: any, [more: string]: any }} options
 */
export const valve = ({ from, fixed, ...more }) =>
  belongs(
    {
      ...load({
        name: 'valve',
        w: 12,
        h: 18,
        weight: 0.5,
        paint: glass,
        light: (it) => ({ x: it.x, y: it.y - 10, radius: warmth }),
        live(it, b, w, t, x, y) {
          const breath = w.reduced ? 0.85 : 0.85 + 0.15 * Math.sin(t * 1.3 + it.homeX)
          emit(b.ctx, x, y - 10, warmth, '#ffcc87', 0.8 * breath)
        },
        ...more,
      }),
      clears: 44,
    },
    { from, fixed },
  )
