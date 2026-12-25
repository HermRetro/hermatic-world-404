import { load } from '../../kit/parts/loads/load.js'
import { dry, wet } from './line.js'
import { isWet } from './sides.js'
import { gravel, ink } from '../look/tones.js'

// A paperweight of glass, with a little sea in it. In the sea it is one of the pink pebbles, and a pebble taken
// out of the water is a paperweight. Where it lies at first there is one on that side only.
const glass = ({ d, disk }, w, h) => {
  disk(ink, 7, h - 6, 7, 6)
  disk('#5fb3ae', 7, h - 6, 6, 5)
  disk('#2f7f97', 7, h - 5, 5, 3)
  // Gravel, a weed and somebody very small.
  d(gravel[3], 3, h - 4, 9, 2)
  d(gravel[2], 4, h - 3, 7, 1)
  d('#1f6656', 5, h - 8, 1, 4)
  d('#ffcc87', 8, h - 7, 2, 1)
  d('#d5f2dc', 4, h - 10, 4, 1)
  d('#d5f2dc', 3, h - 9, 1, 3)
  d(ink, 1, h - 2, 13, 2)
  d('#73463f', 2, h - 2, 11, 1)
}
const pebble = ({ d, disk }, w, h) => {
  disk(ink, 7, h - 6, 7, 5)
  disk(gravel[2], 7, h - 6, 6, 4)
  disk(gravel[3], 6, h - 7, 5, 3)
  d(gravel[4], 3, h - 10, 6, 1)
  d(gravel[4], 2, h - 9, 3, 1)
  d(gravel[1], 6, h - 2, 5, 1)
}

/**
 * `born` is the side it lies on in the beginning.
 * @param {any} [options]
 */
export const weight = ({ born = dry, ...more } = {}) =>
  load({
    name: 'weight',
    w: 14,
    h: 11,
    paint: [glass, pebble],
    start(it) {
      it.page = born
    },
    step(it, w) {
      // Once it has been in her hands it belongs to both sides.
      if (it === w.carried) it.page = undefined
      const pose = isWet(w, it.x, it.y - 5) ? 1 : 0
      if (pose === it.pose) return
      if (it.pose !== undefined && !it.page) {
        w.noise(pose ? 'stone' : 'glass', it.x, it.y)
        const colors = pose ? [gravel[3], gravel[4]] : ['#d5f2dc', '#5fb3ae']
        w.puff({ x: it.x, y: it.y - 6, vy: -16, spread: 26, count: 6, gravity: 40, colors })
      }
      it.pose = pose
    },
    ...more,
  })

/** One of the pebbles that lie about on the bottom of the sea. */
export const pinkPebble = (options) => weight({ born: wet, ...options })
