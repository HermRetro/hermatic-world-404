import { ink, peach } from '../../../../art/brush.js'
import { scenery } from '../dotted.js'

// What stands about in Luz's house. She makes lenses, and lamps when the lenses go wrong.

const [wood, pale, deep] = ['#9a6c56', '#c08a5e', '#5f4048']
const glass = ['#2f7f97', '#7fc6c4', '#d6f0e0']

/** Built over a lump of the hill that nobody could move. It is as high and as wide as that. */
export const workbench = {
  w: 60,
  h: 56,
  kind: scenery({
    w: 60,
    h: 56,
    layer: 1,
    paint({ d, disk }) {
      const top = 56 - 19
      // Turf and stone go up behind a cloth of sacking.
      d(ink, 3, top + 4, 54, 15)
      d('#4b3a52', 4, top + 5, 52, 14)
      for (let x = 6; x < 56; x += 5) d(x % 2 ? '#5d4a55' : '#3d2f47', x, top + 5, 2, 14)
      for (const x of [4, 50]) {
        d(ink, x, top + 3, 7, 16)
        d(wood, x + 1, top + 4, 5, 14)
        d(pale, x + 1, top + 4, 1, 14)
      }
      d(ink, 0, top - 3, 60, 8)
      d(pale, 1, top - 2, 58, 5)
      d(peach, 1, top - 2, 58, 1)
      d(deep, 1, top + 2, 58, 1)
      for (let x = 9; x < 56; x += 13) d(wood, x, top - 1, 1, 3)
      // A vice, three lenses in a rack, tongs, and a jar of what is needed for that.
      d(ink, 3, top - 13, 13, 11)
      d('#4f5a72', 4, top - 12, 11, 4)
      d('#8da0c0', 4, top - 12, 11, 1)
      d('#343c58', 7, top - 8, 5, 6)
      d(ink, 1, top - 9, 3, 8)
      for (const [n, r] of [6, 5, 4].entries()) {
        const x = 25 + n * 11
        disk(ink, x, top - 4 - r, r + 1)
        disk('#c57351', x, top - 4 - r, r)
        disk(glass[0], x, top - 4 - r, r - 1)
        d(glass[2], x - 2, top - 6 - r, 2, 2)
      }
      d(ink, 53, top - 13, 7, 11)
      d('#84614f', 54, top - 12, 5, 9)
      for (const [x, y, tone] of /** @type {[number, number, string][]} */ ([
        [54, 22, '#8da0c0'],
        [56, 26, '#c57351'],
        [58, 19, '#8da0c0'],
      ])) {
        d(ink, x - 1, top - y, 3, y - 12)
        d(tone, x, top - y + 1, 1, y - 13)
      }
    },
  }),
}

/** Sand and what one pours it with, by the wall. */
export const sand = {
  w: 58,
  h: 36,
  kind: scenery({
    w: 58,
    h: 36,
    layer: -4,
    paint({ d, disk }) {
      for (const [x, y, w, h] of [
        [2, 17, 24, 19],
        [8, 2, 22, 17],
      ]) {
        d(ink, x + 2, y, w - 4, h)
        d(ink, x, y + 3, w, h - 4)
        d('#b8a27a', x + 1, y + 4, w - 2, h - 6)
        d('#d9c7a0', x + 3, y + 3, w - 8, 4)
        d('#84614f', x + 6, y + h - 6, w - 9, 3)
        d(ink, x + w / 2 - 4, y - 1, 8, 4)
        d('#c57351', x + w / 2 - 3, y + 1, 6, 2)
      }
      disk(ink, 43, 34, 15, 8)
      disk('#d9c7a0', 43, 34, 14, 7)
      disk('#efe0b8', 40, 31, 8, 3)
      d('#1b1530', 27, 35, 31, 1)
      // A tin scoop stuck in it.
      d(ink, 47, 12, 3, 17)
      d(pale, 48, 13, 1, 13)
      d(ink, 44, 23, 9, 7)
      d('#8da0c0', 45, 24, 7, 4)
    },
  }),
}

/** What she blew on days when nobody wanted a lens. It hangs from the rock on wires. */
export const pears = {
  w: 88,
  h: 96,
  kind: scenery({
    w: 88,
    h: 96,
    layer: -6,
    paint({ d, disk }) {
      for (const [
        x,
        long,
        r,
        tone,
        light,
      ] of /** @type {[number, number, number, string, string][]} */ ([
        [10, 40, 7, '#7a4a86', '#c99ad0'],
        [28, 58, 9, glass[0], glass[1]],
        [46, 34, 6, '#c57351', '#ffcc87'],
        [62, 62, 8, '#5b8a5a', '#b4d08a'],
        [78, 44, 7, glass[0], glass[1]],
      ])) {
        d('#5d4a55', x, 0, 1, long)
        d(ink, x - 2, long - 1, 5, 6)
        d(pale, x - 1, long, 3, 4)
        disk(ink, x, long + 4 + r, r + 1, r + 2)
        disk(tone, x, long + 4 + r, r, r + 1)
        disk(light, x - 1, long + 2 + r, r - 3, r - 3)
        d('#fffdf2', x - 3, long + r, 2, 3)
      }
    },
  }),
}
