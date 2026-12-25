import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

// Five pictures for the wall, in the brown of old slides. Each shows where its fish would be of use.
export const wide = 72
export const high = 56
const dark = '#4a2f3a'
const mid = '#a8714f'
const lit = '#d6a066'
const pale = '#fff3bb'

const pictures = {
  // An owl with its beak open.
  balloons({ d, disk, line }) {
    line(dark, 24, 6, 29, 16, 4)
    line(dark, 48, 6, 43, 16, 4)
    disk(dark, 36, 30, 17, 20)
    disk(mid, 36, 31, 14, 17)
    for (const x of [29, 43]) {
      disk(dark, x, 22, 7)
      disk(pale, x, 22, 5)
      d(dark, x - 1, 21, 3, 4)
    }
    d(dark, 27, 31, 18, 12)
    d(pale, 28, 32, 16, 2)
    d(lit, 29, 41, 14, 2)
    d(dark, 18, 51, 36, 3)
  },
  // Three hooks one below the other, a pan on the middle one.
  potatoes({ d, line }) {
    d(dark, 34, 2, 4, 52)
    d(lit, 35, 2, 1, 52)
    for (const y of [9, 27, 45]) {
      d(dark, 38, y, 12, 3)
      d(dark, 48, y - 5, 3, 6)
    }
    line(dark, 49, 30, 40, 40, 2)
    line(dark, 49, 30, 60, 40, 2)
    d(dark, 35, 40, 30, 3)
    d(dark, 38, 43, 24, 4)
    d(mid, 40, 43, 20, 2)
    d(pale, 12, 26, 14, 3)
    d(pale, 22, 23, 2, 9)
    d(pale, 24, 25, 2, 5)
  },
  // An iron cage.
  moths({ d, disk }) {
    disk(dark, 36, 17, 18, 13)
    disk(lit, 36, 18, 15, 11)
    d(lit, 21, 18, 31, 30)
    for (let x = 18; x < 56; x += 6) d(dark, x, x < 22 || x > 50 ? 18 : 8, 2, 40)
    d(dark, 17, 47, 38, 4)
    d(dark, 17, 28, 38, 2)
    d(dark, 34, 1, 4, 4)
  },
  // A small hole in a wall, and two eyes in it.
  hermits({ d, disk }) {
    for (let v = 0; v < 7; v++)
      for (let u = -1; u < 6; u++) {
        d(mid, u * 14 + (v % 2) * 7, v * 8, 13, 7)
        d(pale, u * 14 + (v % 2) * 7, v * 8, 13, 1)
      }
    disk(dark, 37, 28, 10, 9)
    d(pale, 32, 26, 3, 3)
    d(pale, 40, 26, 3, 3)
  },
  // A small tank, and a cat beside it.
  whales({ d, disk, line }) {
    d(dark, 28, 18, 38, 28)
    d(lit, 30, 21, 34, 22)
    d(pale, 30, 21, 34, 2)
    d(dark, 40, 31, 13, 5)
    d(dark, 37, 29, 3, 4)
    disk(dark, 14, 38, 8, 9)
    disk(dark, 18, 26, 6, 5)
    d(dark, 13, 18, 3, 5)
    d(dark, 20, 18, 3, 5)
    line(dark, 20, 32, 30, 20, 3)
    d(dark, 3, 46, 66, 3)
  },
}

const made = new Map()
/** The picture for a title, or the empty light of the lamp. */
export function slide(title) {
  if (made.has(title)) return made.get(title)
  const image = canvas(wide, high)
  const b = brush(image.getContext('2d'))
  b.d(lit, 0, 0, wide, high)
  b.d('#e8cf98', 2, 2, wide - 4, high - 4)
  pictures[title]?.(b)
  made.set(title, image)
  return image
}
