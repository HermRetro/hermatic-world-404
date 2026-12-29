// A little stitched picture in each pocket. The same drawings fit under a thumb and in the desktop journal.
// (x,y) is the centre of a 24 by 24 square.
import { cream, ink, peach, plum, rose } from './brush.js'

const ice = '#a1edec'
const blue = '#5188b1'
const red = '#ff6559'
const brass = '#cc7841'
const white = '#fff7de'

const pictures = {
  bobbin({ d, line, disk }, x, y) {
    line(red, x + 3, y + 3, x + 9, y - 1)
    d(red, x + 9, y - 5, 1, 5)
    disk(peach, x + 9, y - 5, 1)
    d(ink, x - 7, y - 6, 13, 14)
    d('#8e354d', x - 6, y - 5, 11, 11)
    for (let j = -5; j < 6; j += 2) {
      d(red, x - 6, y + j, 9)
      d('#ffac77', x - 5, y + j, 3)
    }
    line(red, x - 5, y + 4, x + 3, y - 4, 2)
    for (const j of [7, -7]) {
      disk(ink, x - 1, y + j, 8, 3)
      disk(brass, x - 1, y + j, 7, 2)
      disk(peach, x - 2, y + j - 1, 6, 1)
    }
    d(cream, x - 6, y - 8, 3)
    d(ink, x - 3, y - 8, 4, 2)
  },
  cable({ d, line, disk }, x, y) {
    for (const [u, v] of [[-3, 2], [2, 1]]) {
      disk(ink, x + u, y + v, 7)
      disk(white, x + u, y + v, 6)
      disk('#9888a3', x + u, y + v + 1, 5)
      disk(ink, x + u, y + v, 4)
    }
    for (const a of [-1, 1]) {
      line(white, x + a * 4, y - 4 * a, x + a * 6, y - 7 * a, 2)
      d(ink, x + a * 6 - 3, y - 7 * a - 3, 7, 7)
      d(white, x + a * 6 - 2, y - 7 * a - 2, 5, 5)
      d(blue, x + a * 6 - 1, y - 7 * a - 1, 3, 3)
      d(peach, x + a * 6, y - 7 * a)
    }
  },
  handheld({ d, disk }, x, y) {
    d(ink, x - 8, y - 11, 16, 21)
    d('#84758d', x - 7, y - 10, 14, 19)
    d('#c9c1c2', x - 7, y - 10, 13, 17)
    d(white, x - 6, y - 10, 11)
    d(plum, x - 6, y - 8, 11, 9)
    d('#4d897c', x - 5, y - 7, 9, 6)
    d('#c6ecac', x - 4, y - 6, 7, 4)
    d(ink, x - 6, y + 3, 5)
    d(ink, x - 4, y + 1, 1, 5)
    disk('#b24155', x + 2, y + 4, 1)
    disk('#b24155', x + 5, y + 2, 1)
  },
  umbrella({ d, disk, line }, x, y) {
    disk(brass, x - 2, y + 6, 3)
    disk(ink, x - 2, y + 5, 2)
    d(peach, x - 5, y + 5, 1, 3)
    d(peach, x, y - 10, 2, 18)
    disk(ink, x, y - 1, 10, 7)
    for (let u = -9; u <= 9; u++) {
      const top = Math.round(6 * Math.sqrt(1 - u * u / 81))
      d('#424477', x + u, y - 1 - top, 1, top + 2 - Math.abs(u % 4) % 2)
      d(ice, x + u, y - top - 1)
      if (u % 5 === 0) d(ice, x + u, y - 1)
    }
    line(blue, x, y - 6, x - 4, y, 1)
    d(white, x + 3, y - 5, 1, 3)
    d(white, x + 2, y - 4, 3)
  },
  fork({ d, line }, x, y) {
    for (const i of [-1, 1]) {
      const u = x + i * 4
      line('#9d9ebc', u - 1, y, x - 1, y + 3, 3)
      d('#9d9ebc', u - 1, y - 9, 3, 10)
      d(white, u - 1, y - 9, 1, 9)
      d(ice, x + i * 7, y - 6, 1, 4)
      d(blue, x + i * 9, y - 7, 1, 6)
    }
    d(brass, x - 1, y + 3, 3, 7)
    d(peach, x - 1, y + 3, 1, 7)
  },
  key({ d, disk }, x, y) {
    d(brass, x - 1, y - 4, 4, 14)
    d(peach, x - 1, y - 4, 2, 13)
    for (const v of [6, 9]) d(peach, x + 1, y + v, 4)
    for (const u of [-4, 4]) {
      disk(brass, x + u, y - 4, 5)
      disk(peach, x + u, y - 5, 5)
      disk(ink, x + u, y - 5, 3)
      d(cream, x + u - 2, y - 9, 3)
    }
    d(white, x - 1, y - 5, 2, 2)
  },
  flag({ d, disk }, x, y) {
    d(rose, x - 8, y - 8, 2, 18)
    d(peach, x - 8, y - 8, 1, 17)
    disk(peach, x - 8, y - 9, 1)
    d(ink, x - 7, y - 8, 17, 12)
    d(white, x - 7, y - 8, 9)
    d(white, x - 7, y + 2, 9)
    d(white, x + 1, y - 7, 9, 11)
    disk(white, x - 4, y - 3, 2)
    d(white, x - 3, y - 3, 4)
    d(ink, x + 1, y - 2, 5)
    disk(ink, x + 6, y - 2, 2)
  },
  lens({ d, line, disk }, x, y) {
    line(brass, x - 9, y + 7, x - 4, y + 2, 4)
    line(peach, x - 9, y + 7, x - 4, y + 2)
    disk(brass, x + 2, y - 2, 8)
    disk(peach, x + 2, y - 3, 7)
    disk(ink, x + 2, y - 3, 6)
    disk(blue, x + 2, y - 3, 5)
    disk(ice, x + 1, y - 4, 4)
    d(white, x - 2, y - 5, 4)
    d(white, x, y - 7, 1, 4)
  },
  ink({ d, line }, x, y) {
    d(ink, x - 4, y - 9, 9, 12)
    d(brass, x - 3, y - 9, 7, 4)
    d(peach, x - 3, y - 9, 7)
    d(blue, x - 3, y - 5, 7, 4)
    d(ice, x - 4, y - 5, 9, 2)
    d(ink, x - 8, y - 2, 17, 12)
    d(blue, x - 7, y - 1, 15, 10)
    d('#324180', x - 6, y + 1, 13, 7)
    d(ink, x - 5, y + 3, 11, 5)
    d(ice, x - 6, y - 1, 10)
    d(white, x - 6, y, 1, 5)
    line(ice, x - 1, y + 6, x + 3, y + 2)
  },
}

export function toolIcon(b, x, y, tool) {
  pictures[tool](b, x, y)
}
