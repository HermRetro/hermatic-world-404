import { earth } from '../../kit/paint/matter.js'
import { drift, speck } from '../../kit/paint/raster.js'

// The Long Quiet: what the great clock does not reach any more. Its sound goes out over some hundred squares, and
// with it goes the colour of everything.
const [from, to] = [8300, 8860]
const top = 964

/** How far the clock is left behind there: 0 where it still beats, 1 where everything stands. */
export const quiet = (x, y) => (y < top ? 0 : Math.min(1, Math.max(0, (x - from) / (to - from))))

const dust = earth({
  floor: ['#f4f1ea', '#c3c8d8', '#858ca8', '#565d7c', '#363c58'],
  floorDepths: [2, 5, 10, 17, 27],
  roof: ['#8088a6', '#474e6c', '#272c45'],
  roofDepths: [2, 7, 15],
  side: ['#8088a6', '#474e6c', '#272c45'],
  sideDepths: [2, 7, 15],
  deep: '#191420',
  joint: '#363c58',
  fleck: '#ffffff',
})

/** Ground on which more and more dust lies the farther she walks, until there is nothing else. */
export function dusted(ground) {
  return {
    ...ground,
    tone(x, y, up, down, across) {
      const far = quiet(x, y)
      if (far === 0) return ground.tone(x, y, up, down, across)
      const lies = 0.75 * drift(x * 0.04, y * 0.06, 51) + 0.25 * speck(x, y, 52)
      return (lies < far * 1.2 - 0.1 ? dust : ground).tone(x, y, up, down, across)
    },
  }
}
