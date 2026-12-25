import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { outline } from '../../kit/parts/instruments/outline.js'

const leaf = still(34, 46, (b) => {
  // A white door in a brown house: a drawing that has been taken at its word.
  b.d('#11172f', 0, 0, 34, 46)
  b.d('#dfeeff', 1, 1, 32, 45)
  b.d('#a9c3dc', 27, 1, 6, 45)
  b.d(ink, 5, 5, 24, 41)
  b.d('#0b1030', 6, 6, 22, 40)
  b.d('#1b3566', 8, 30, 18, 16)
  b.d('#6fa4d8', 8, 30, 18, 1)
  // It stands open, and a slide goes down behind it.
  b.d('#dfeeff', 6, 6, 5, 40)
  b.d('#a9c3dc', 10, 6, 1, 40)
  b.d('#ffcf6d', 8, 27, 2, 3)
})

/**
 * The outline of a door in white chalk. Ink makes it real, and `sets` is on for good: behind it the way goes down to
 * the archive.
 */
export const chalkDoor = ({ sets, ...more }) =>
  outline({
    lines: [
      [[-14, 0], [-14, -42], [14, -42], [14, 0], [-14, 0]],
      [[-9, 0], [-9, -37], [9, -37], [9, 0]],
      [[4, -17], [6, -17], [6, -15], [4, -15], [4, -17]],
    ], // prettier-ignore
    ring: [-3, -20],
    sets,
    becomes: { paint: (it, b) => leaf(b.ctx, it.x, it.y) },
    ...more,
  })
