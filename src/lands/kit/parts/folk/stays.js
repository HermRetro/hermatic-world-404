import { cream, ink, peach } from '../../../../art/brush.js'
import { dyes, pattern } from './figure.js'

// How a letter looks once it has been read. x, y is the middle of its lower edge.
const lines = (b, x, y, wide, count) => {
  for (let i = 0; i < count; i++) b.d(dyes.g, x, y + i * 2, i === count - 1 ? wide >> 1 : wide)
}
function sheet(b, x, y) {
  b.d(ink, x - 5, y - 13, 11, 13)
  b.d(cream, x - 4, y - 12, 9, 11)
  b.d(dyes.s, x - 4, y - 2, 9)
  lines(b, x - 3, y - 9, 7, 4)
}

const tent = pattern(-7, -12, [
  '.....KKKKK.....',
  '....KCCCssK....',
  '....KCCCsssK...',
  '...KCgggCssK...',
  '...KCCCCCsssK..',
  '..KCgggggCssK..',
  '..KCCCCCCCsssK.',
  '.KCgggggCCCssK.',
  '.KCCCCCCCCCsssK',
  'KCCgggggggCCssK',
  'KCCCCCCCCCCCssK',
  'KKKKKKKKKKKKKKK',
])
const plane = pattern(-11, -9, [
  '.KK.....................',
  'KCCKKKK.................',
  '.KCCCCCKKKKK............',
  '..KCCCCCCCCCKKKKK.......',
  '...KCCCCCCCCCCCCCKKKKK..',
  '..KsssssssssssCCCCCCCCK.',
  '...KKKKsssssssssssKKKK..',
  '.......KKgsssKKKKK......',
  '.........KKKK...........',
])

/** @type {Record<string, (b: any, x: number, y: number, w: any, t: number) => void>} */
export const stays = {
  none() {},
  pinned(b, x, y) {
    sheet(b, x, y)
    b.d(ink, x - 1, y - 14, 3, 3)
    b.d(dyes.r, x, y - 13, 1, 1)
  },
  // Standing on a shelf or a table like a small roof.
  folded: (b, x, y) => tent(b, x, y),
  // Lying open with its envelope beside it.
  open(b, x, y) {
    b.d(ink, x - 9, y - 4, 19, 4)
    b.d(cream, x - 8, y - 3, 10, 2)
    b.d(dyes.g, x - 6, y - 3, 6)
    b.d(dyes.s, x + 3, y - 3, 6, 2)
    b.d(dyes.r, x + 6, y - 3, 2)
  },
  framed(b, x, y) {
    b.line(ink, x - 5, y - 17, x, y - 21)
    b.line(ink, x, y - 21, x + 5, y - 17)
    b.d(ink, x - 8, y - 18, 17, 18)
    b.d('#98544e', x - 7, y - 17, 15, 16)
    b.d(peach, x - 7, y - 17, 15)
    sheet(b, x, y - 3)
  },
  plane: (b, x, y) => plane(b, x, y),
  // On water, and at home there.
  boat(b, x, y, w, t) {
    const v = y + (w.reduced ? 0 : Math.round(Math.sin(t * 1.6)))
    for (let i = 0; i < 6; i++) {
      b.d(ink, x - i - 1, v - 11 + i, 2 * i + 3)
      if (i) b.d(cream, x - i, v - 11 + i, i)
      if (i) b.d(dyes.s, x, v - 11 + i, i + 1)
    }
    for (let i = 0; i < 5; i++) {
      b.d(ink, x - 10 + i, v - 5 + i, 21 - 2 * i)
      if (i < 4) b.d(i ? dyes.s : cream, x - 9 + i, v - 5 + i, 19 - 2 * i)
    }
  },
}
