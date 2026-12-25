import { cream, ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'

// What stood here when somebody was still drawing. It can only be seen through the handheld.
const [glass, deep] = ['#1b3566', '#0e1530']

const pot = ({ d }, x, y) => {
  d(ink, x, y + 2, 12, 9)
  d(ink, x + 3, y - 1, 6, 4)
  d(glass, x + 1, y + 3, 10, 7)
  d(deep, x + 1, y + 5, 10, 4)
  d('#2f649c', x + 1, y + 3, 10, 1)
  d(cream, x + 2, y + 4, 1, 3)
  d('#c57351', x + 4, y, 4, 2)
}

/** Twelve of them, full, side by side. */
export const twelve = {
  ...{ w: 192, h: 12, era: 'then' },
  kind: decor({
    w: 196,
    h: 11,
    paint(b) {
      for (let n = 0; n < 12; n++) pot(b, 4 + n * 16, 1)
    },
  }),
}

/** The calendar on the wall. `day` what it says. */
export const calendar = ({ day, ...more }) => ({
  w: 40,
  h: 30,
  era: 'then',
  free: true,
  ...more,
  kind: decor({
    w: 40,
    h: 30,
    paint(b) {
      const { d } = b
      d(ink, 19, 0, 2, 4)
      d(ink, 0, 3, 40, 27)
      d('#f4f1e6', 1, 4, 38, 25)
      d('#a45658', 1, 4, 38, 6)
      write(b, day, 20, 15, { align: 'center', font: 'small', color: '#1b3263' })
      for (let x = 6; x < 36; x += 6) d('#8fa9cc', x, 24, 3, 2)
    },
  }),
})

/** A chair that has been pushed back, as by somebody who only wants to fetch something. */
export const pushed = {
  w: 26,
  h: 34,
  era: 'then',
  kind: decor({
    w: 26,
    h: 34,
    paint({ d }) {
      for (const x of [6, 18]) {
        d(ink, x - 1, 16, 5, 18)
        d('#6d3945', x, 16, 3, 17)
      }
      d(ink, 3, 14, 21, 5)
      d('#c57351', 4, 15, 19, 3)
      d(ink, 20, 0, 5, 18)
      d('#c57351', 21, 1, 3, 16)
      // An apron with one string over its back.
      d(cream, 18, 4, 8, 13)
      d('#c5b6b1', 18, 15, 8, 2)
      d(cream, 16, 8, 2, 11)
    },
  }),
}

/** The eraser on its first day: four sharp corners, and its sleeve without a tear. */
export const unused = {
  w: 48,
  h: 32,
  era: 'then',
  kind: decor({
    w: 48,
    h: 32,
    paint({ d }) {
      d(ink, 0, 0, 48, 32)
      d('#c9747a', 1, 1, 46, 30)
      d('#e8a08f', 1, 1, 46, 5)
      d('#a85566', 1, 26, 46, 5)
      d(ink, 17, 0, 31, 32)
      d('#5b92c4', 18, 1, 29, 30)
      d('#a9cdf0', 18, 1, 29, 4)
      d(cream, 18, 11, 29, 10)
      for (const x of [23, 27, 30, 34, 38]) d('#234a83', x, 14, 2, 4)
    },
  }),
}

/** A dog with four legs, drawn in one go and pinned to the wall. */
export const legged = {
  w: 58,
  h: 46,
  era: 'then',
  free: true,
  kind: decor({
    w: 58,
    h: 46,
    paint({ d, line, disk }) {
      d(ink, 0, 0, 58, 46)
      d('#f4f1e6', 1, 1, 56, 44)
      d('#c9d4dc', 1, 43, 56, 2)
      const tone = '#1b3263'
      const p = [
        [14, 28],
        [12, 20],
        [7, 13],
        [12, 20],
        [34, 20],
        [37, 11],
        [41, 7],
        [43, 11],
        [51, 14],
        [51, 18],
        [43, 19],
        [40, 28],
        [14, 28],
      ]
      for (let n = 1; n < p.length; n++) line(tone, ...p[n - 1], ...p[n])
      for (const x of [15, 20, 34, 39]) {
        line(tone, x, 28, x, 38)
        line(tone, x, 38, x + 3, 38)
      }
      d(tone, 44, 14, 1, 2)
      disk('#a85c50', 29, 3, 2)
    },
  }),
}
