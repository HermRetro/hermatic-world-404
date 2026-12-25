import { chalk, ink } from '../look/tones.js'

// A swallow's nest like all the others, but that somebody has lined it with blue paper with a white line on it.
const R = Math.round
const kind = {
  layer: -4,
  paint(it, { d, disk }, w) {
    const [x, y] = [R(it.x), R(it.y)]
    disk(ink, x, y - 4, 13, 7)
    disk(chalk[4], x, y - 4, 12, 6)
    for (let n = 0; n < 9; n++)
      d(chalk[n % 2 ? 3 : 5], x - 11 + ((n * 7) % 21), y - 6 + ((n * 3) % 7), 4, 1)
    if (w.found.has('square:edge-3')) return
    d('#94a6d0', x - 9, y - 11, 18, 3)
    d('#b4c4ea', x - 8, y - 11, 7, 1)
    d('#fff6ea', x + 3, y - 11, 1, 3)
  },
}
/** On a sill, behind the square that hides in it. */
export const blueNest = () => ({ kind, era: 'now', w: 26, h: 12 })
