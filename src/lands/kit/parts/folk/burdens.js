import { cream, ink, peach } from '../../../../art/brush.js'

// What people carry about. Each stands with the middle of its foot at x, y.
const box =
  (wide, tall, [light, mid, dark], more) =>
  (b, x, y) => {
    const left = x - (wide >> 1)
    b.d(ink, left - 1, y - tall - 1, wide + 2, tall + 2)
    b.d(dark, left, y - tall, wide, tall)
    b.d(mid, left, y - tall, wide - 2, tall - 2)
    b.d(light, left, y - tall, wide - 1, 1)
    more?.(b, left, y - tall)
  }

/** @type {Record<string, (b: any, x: number, y: number) => void>} */
export const burdens = {
  parcel: box(13, 9, [peach, '#d48a59', '#98544e'], (b, x, y) => {
    b.d('#ba4e5d', x + 6, y, 2, 9)
    b.d('#ba4e5d', x, y + 4, 13, 1)
    b.d('#ff9467', x + 4, y - 2, 6, 2)
  }),
  case: box(16, 11, ['#e69468', '#98544e', '#603449'], (b, x, y) => {
    b.d(ink, x + 5, y - 3, 6, 3)
    b.d('#e69468', x + 6, y - 2, 4, 1)
    for (const u of [2, 12]) b.d(peach, x + u, y, 2, 11)
  }),
  crate: box(16, 13, [peach, '#bf7161', '#6d3945'], (b, x, y) => {
    b.d(ink, x + 1, y + 6, 14, 1)
    b.d('#6d3945', x + 7, y + 1, 1, 11)
  }),
  tray: (b, x, y) => {
    b.d(ink, x - 9, y - 3, 19, 4)
    b.d('#efa855', x - 8, y - 2, 17, 2)
    b.d(peach, x - 8, y - 2, 17)
    for (const u of [-6, 2]) {
      b.d(ink, x + u - 1, y - 8, 7, 6)
      b.d(cream, x + u, y - 7, 5, 4)
    }
  },
  loaf: (b, x, y) => {
    b.disk(ink, x, y - 4, 9, 5)
    b.disk('#b9694f', x, y - 4, 8, 4)
    b.disk('#e8a86e', x, y - 5, 7, 3)
    for (const u of [-4, 0, 4]) b.d(peach, x + u, y - 8, 2, 2)
  },
  bucket: (b, x, y) => {
    b.d(ink, x - 6, y - 10, 13, 11)
    b.d('#656985', x - 5, y - 9, 11, 9)
    b.d('#928a9c', x - 5, y - 9, 3, 9)
    b.d('#99e3ca', x - 5, y - 9, 11, 1)
  },
  book: box(11, 8, ['#d9655a', '#a45658', '#763853'], (b, x, y) => b.d(cream, x + 1, y + 6, 9, 1)),
  box: box(14, 8, ['#99e3ca', '#4a9392', '#30546a'], (b, x, y) => b.d(peach, x + 6, y + 2, 2, 3)),
}
