import { still } from '../../kit/paint/decor.js'
import { ink, paper, wood } from '../look/tones.js'
import { dry } from './line.js'

// What the books lie on. Only its top holds something, so she can go past it.
const brass = '#d6a066'

const stands = {
  // A tea trolley on four wheels, with a lower board.
  trolley: {
    w: 46,
    h: 25,
    top: 22,
    paint({ d, disk }, w, h) {
      for (const x of [4, w - 7]) {
        d(ink, x - 1, 3, 5, h - 6)
        d(brass, x, 3, 2, h - 8)
        d(wood.light, x + 2, 3, 1, h - 8)
      }
      d(ink, 0, 2, w, 5)
      d(wood.rim, 1, 3, w - 2, 1)
      d(wood.light, 1, 4, w - 2, 2)
      d(ink, 4, 14, w - 8, 4)
      d(wood.light, 5, 15, w - 10, 1)
      d(wood.face, 5, 16, w - 10, 1)
      // The bar to push it by.
      d(ink, w - 4, 0, 4, 3)
      d(brass, w - 3, 0, 2, 2)
      for (const x of [6, w - 7]) {
        disk(ink, x, h - 4, 3)
        disk(wood.gold, x, h - 4, 1)
      }
      // A cup without a saucer has been left on the lower board.
      d(ink, 12, 9, 7, 6)
      d(paper.light, 13, 10, 5, 4)
      d(paper.shade, 17, 11, 1, 3)
    },
  },
  lectern: {
    w: 24,
    h: 28,
    top: 26,
    paint({ d, line }, w, h) {
      line(ink, 4, h - 2, 11, h - 8, 3)
      line(ink, w - 6, h - 2, 12, h - 8, 3)
      d(ink, 9, 6, 6, h - 8)
      d(wood.light, 10, 6, 2, h - 9)
      d(wood.face, 12, 6, 2, h - 9)
      d(ink, 1, h - 3, w - 2, 3)
      d(wood.light, 2, h - 2, w - 4, 1)
      d(ink, 0, 2, w, 6)
      d(wood.rim, 1, 3, w - 2, 1)
      d(wood.light, 1, 4, w - 2, 2)
      d(wood.shade, 1, 6, w - 2, 1)
      d(brass, 10, 10, 4, 2)
    },
  },
}

const kinds = Object.fromEntries(
  Object.entries(stands).map(([name, { w, h, paint, top }]) => {
    const draw = still(w, h, paint)
    return [
      name,
      {
        layer: -1,
        box: (it) => ({
          left: it.x - w / 2 + 1,
          right: it.x + w / 2 - 1,
          top: it.y - top,
          bottom: it.y - top + 4,
          ledge: true,
        }),
        paint: (it, b) => draw(b.ctx, it.x, it.y),
      },
    ]
  }),
)

/** `what` is `trolley` or `lectern`. A book that belongs on it has `dy: -topOfStand(what)`. */
export const stand = (what, more) => ({
  kind: kinds[what],
  w: stands[what].w,
  h: stands[what].h,
  page: dry,
  ...more,
})
export const topOfStand = (what) => stands[what].top
