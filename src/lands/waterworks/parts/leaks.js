import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { floorUnder } from '../../kit/parts/movers/machinery.js'
import { brass, flange, green, iron, lying, drum } from '../pieces/metal.js'

// It always rains in the Rain Room, out of a tangle of pipes under its roof.
const [wide, high] = [296, 62]
const maze = decor({
  w: wide,
  h: high,
  layer: -4,
  paint(b) {
    const { d, disk } = b
    for (const x of [84, 168, 260]) {
      drum(b, x, 0, 8, 58, iron)
      d(ink, x - 5, 0, 18, 4)
      d(iron.light, x - 4, 1, 16, 2)
    }
    lying(b, 2, 14, 232, 9, iron)
    drum(b, 226, 14, 10, 34, iron)
    lying(b, 40, 32, 254, 13, green)
    lying(b, 4, 50, 190, 8, brass)
    drum(b, 110, 32, 8, 26, brass)
    drum(b, 16, 14, 8, 40, iron)
    for (const x of [0, 56, 146, 206]) flange(b, x, 12, 6, iron, 13)
    for (const x of [38, 100, 156, 216, 288]) flange(b, x, 29, 7, green, 19)
    for (const x of [2, 72, 136, 190]) flange(b, x, 48, 6, brass, 12)
    // A wheel to shut it with, and a rag that has given up.
    disk(ink, 184, 38, 9)
    disk('#a45658', 184, 38, 8)
    disk(ink, 184, 38, 5)
    d('#a45658', 177, 37, 15, 2)
    d('#a45658', 183, 31, 2, 15)
    d(ink, 82, 29, 12, 19)
    d('#e8c59a', 83, 30, 10, 17)
    d('#b98474', 83, 36, 10, 1)
    d('#b98474', 84, 41, 9, 1)
    d('#e8c59a', 86, 47, 4, 5)
  },
})
/** The pipes. Their square is the lowest one under their middle. */
export const tangle = (more = {}) => ({ kind: maze, w: wide, h: high, free: true, ...more })

const kind = {
  layer: 7,
  start(it, w) {
    // Where each of them falls, and how far.
    it.drops = Array.from({ length: it.count }, (_, n) => {
      const x = Math.round(it.x - it.w / 2 + ((n + 0.2 + speck(n, 1, 9) * 0.6) / it.count) * it.w)
      const top = it.y - 6 * speck(n, 2, 9)
      const floor = floorUnder(w, x, it.y + 8, 14) ?? it.y + 160
      return { x, top, floor, late: speck(n, 3, 9), pace: 0.8 + 0.5 * speck(n, 4, 9) }
    })
  },
  near(it, b, w, t) {
    const open = w.meets(it)
    for (const drop of it.drops) {
      const { x, top, late, pace } = drop
      const covered = it.glass && Math.abs(x - it.x - it.glass.dx) < 24
      if (covered && open) continue
      const floor = covered ? drop.floor - it.glass.tall : drop.floor
      const turn = (t * pace + late * 5) % 1.6
      const tall = floor - top
      if (turn < 0.5) {
        // It gathers under the pipe.
        b.d('#5fb7c6', x, top, 1, turn > 0.25 ? 2 : 1)
        continue
      }
      const y = top + 420 * (turn - 0.5) ** 2 + 40 * (turn - 0.5)
      if (y < floor - 6) {
        b.d('#5fb7c6', x, y - 4, 1, 4)
        b.d('#a5f3ee', x, y, 1, 3)
      } else if (y < floor + tall * 0.7) {
        const far = Math.min(4, Math.round((y - floor) / 14) + 1)
        for (const side of [-1, 1]) b.d('#a5f3ee', x + side * far, floor - 2 - (far % 3), 1, 1)
        b.d('#5fb7c6', x - 1, floor - 1, 3, 1)
      }
    }
  },
}
/**
 * Drops from a pipe down to the ground, `wide` squares of them; its square is the lowest left one. Under `glass`
 * (`dx` pixels from the middle, `tall`) they fall on that, and once its `when` holds no more at all.
 */
export const leaks = ({ wide: squares, count = squares * 5, ...more }) => ({
  kind,
  w: squares * 16,
  h: 16,
  dx: (squares - 1) * 8,
  count,
  free: true,
  ...more,
})
