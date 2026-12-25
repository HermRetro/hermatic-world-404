import { size } from '../../tiles.js'
import { bob } from './bob.js'

const degree = Math.PI / 180
// How fast it falls, in pixels a second squared, as if there were no air.
const pull = 330

/**
 * A platform hanging from the roof that swings to and fro: a `bob` that a clock drives, and takes everything
 * that takes. She jumps up through it. While its signal is off it comes to rest. Its letter is the square
 * under the roof. Returns a list of things.
 *
 * - `long` squares from the roof to the deck; the longer, the slower
 * - `wide` squares
 * - `swing` how far to each side, in squares
 * - `phase` where it begins, in swings from 0 to 1
 * - `when` the signals it waits for
 * - `calls` the name of a sound it calls each time it turns round, like the tick of a clock
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function pendulum({ long = 7, swing: far = 4, style = 'brass', ...more } = {}) {
  const most = Math.asin(Math.min(0.9, far / long)) / degree
  const period = 2 * Math.PI * Math.sqrt((long * size) / pull)
  return bob({ long, most, period, style, by: 'clock', boards: true, ...more })
}
