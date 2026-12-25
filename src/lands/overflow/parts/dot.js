import { brush } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'

const ink = '#0e1530'
/** So wide and high is the dot of an i. */
export const wide = 16

/** The dot itself: a ball of the same blue as the letter it came from. `x`, `y` is its foot. */
export function drawDot(b, x, y) {
  const [u, v] = [Math.round(x), Math.round(y) - 8]
  b.disk(ink, u, v, 8)
  b.disk('#4f7fd0', u, v, 7)
  b.disk('#7ea6e6', u - 1, v - 1, 5)
  b.d('#e4f0f5', u - 4, v - 5, 3, 2)
}

/**
 * The dot of an i, loose. She carries it on her head like anything else. It rolls a little when it is let go,
 * and what has notches takes it by its name `dot`.
 */
export const dot = (options = {}) =>
  load({
    name: 'dot',
    w: wide,
    h: wide,
    weight: 0.5,
    floats: true,
    solid: true,
    paint: ({ ctx }, w, h) => drawDot(brush(ctx), w / 2, h),
    ...options,
  })
