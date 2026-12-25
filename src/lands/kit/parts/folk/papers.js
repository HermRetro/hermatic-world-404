import { cream, ink, peach } from '../../../../art/brush.js'
import { dyes } from './figure.js'

// What is held to be read. x, y is the lower edge, between two hands.
/** @type {Record<string, (b: any, x: number, y: number, n?: number) => void>} */
const papers = {
  letter(b, x, y) {
    b.d(ink, x - 5, y - 9, 12, 13)
    b.d(cream, x - 4, y - 8, 10, 11)
    b.d(dyes.s, x - 4, y + 2, 10, 1)
    for (const v of [-6, -4, -2, 0]) b.d(dyes.g, x - 3, y + v, v === 0 ? 4 : 7)
  },
  // The wrong way up, and read to the end all the same.
  upside(b, x, y) {
    papers.letter(b, x, y)
    b.d(cream, x - 3, y - 6, 8)
    b.d(dyes.g, x + 1, y - 6, 4)
  },
  newspaper(b, x, y) {
    b.d(ink, x - 7, y - 13, 19, 18)
    b.d(dyes.s, x - 6, y - 12, 17, 16)
    b.d(cream, x - 6, y - 12, 8, 16)
    b.d(ink, x - 5, y - 11, 6, 2)
    b.d(ink, x + 3, y - 11, 7, 2)
    b.d(dyes.g, x + 3, y - 7, 5, 5)
    for (const v of [-7, -5, -3, -1, 1]) b.d(dyes.g, x - 5, y + v, 6)
    for (const v of [-1, 1]) b.d(dyes.g, x + 3, y + v, 7)
  },
  book(b, x, y) {
    b.d(ink, x - 6, y - 5, 17, 10)
    b.d('#a45658', x - 5, y + 2, 15, 2)
    b.d(cream, x - 5, y - 4, 7, 6)
    b.d(dyes.w, x + 3, y - 4, 7, 6)
    b.d(dyes.s, x + 2, y - 4, 1, 6)
    for (const v of [-2, 0]) {
      b.d(dyes.g, x - 4, y + v, 5)
      b.d(dyes.g, x + 4, y + v, 5)
    }
  },
  envelope(b, x, y, n = 0) {
    b.d(ink, x - 6, y - 5, 13, 9)
    b.d(cream, x - 5, y - 4, 11, 7)
    b.d(dyes.s, x - 5, y + 2, 11, 1)
    if (n < 4) b.d(dyes.r, x, y - 2, 2, 2)
    else {
      b.d(ink, x - 4, y - 10, 9, 5)
      b.d(dyes.w, x - 3, y - 9, 7, 5)
      b.d(peach, x - 5, y - 4, 11)
    }
  },
}
export const paperOf = (name) => papers[name] ?? papers.letter
