import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { labels } from '../texts.js'

// The twelve things in the cases of the museum, as they are and not as they are called. Each is drawn on 18 by
// 18 pixels and stands on the lowest line.
const [iron, grey, bright] = ['#59647a', '#8993ae', '#c9d7e8']
const [gold, brass, cream] = ['#ffcf6d', '#d08a5c', '#fff3bb']

const drawings = {
  coin(b) {
    b.disk(ink, 9, 11, 7, 7)
    b.disk('#a8554c', 9, 11, 6, 6)
    b.disk(gold, 8, 10, 5, 5)
    b.d(cream, 5, 7, 3, 1)
    b.d('#a8554c', 8, 8, 2, 6)
    b.d('#a8554c', 6, 10, 6, 1)
  },
  anchor(b) {
    b.d(ink, 7, 1, 4, 17)
    b.disk(ink, 9, 3, 3, 3)
    b.d(ink, 3, 6, 12, 3)
    for (const [u, v] of [[1, 11], [2, 13], [4, 15], [13, 15], [14, 13], [15, 11]]) b.d(ink, u, v - 1, 3, 4) // prettier-ignore
    b.d(ink, 5, 15, 8, 3)
    b.d(grey, 8, 3, 2, 13)
    b.d(grey, 4, 7, 10, 1)
    for (const [u, v] of [[2, 11], [3, 13], [5, 15], [7, 16], [10, 16], [12, 15], [14, 13], [15, 11]]) b.d(grey, u, v, 1, 2) // prettier-ignore
    b.d(bright, 8, 3, 1, 9)
  },
  fork(b) {
    b.d(ink, 7, 8, 4, 10)
    b.d(ink, 3, 0, 12, 9)
    b.d(bright, 8, 9, 2, 8)
    for (const u of [4, 7, 10, 13]) b.d(bright, u, 1, 1, 6)
    b.d(bright, 4, 6, 10, 2)
    // The potato it bears.
    b.disk(ink, 5, 3, 4, 3)
    b.disk('#c57351', 5, 3, 3, 2)
  },
  spectacles(b) {
    for (const u of [4, 13]) {
      b.disk(ink, u, 11, 5, 5)
      b.disk(brass, u, 11, 4, 4)
      b.disk('#9ed0d6', u, 11, 3, 3)
      b.d(cream, u - 2, 9, 2, 1)
    }
    b.d(ink, 7, 9, 4, 3)
    b.d(brass, 8, 10, 2, 1)
  },
  clock(b) {
    b.disk(ink, 9, 11, 7, 7)
    b.disk('#a45658', 9, 11, 6, 6)
    b.disk(cream, 9, 11, 4, 4)
    b.d(ink, 9, 8, 1, 4)
    b.d(ink, 9, 11, 3, 1)
    for (const u of [4, 14]) {
      b.disk(ink, u, 3, 3, 3)
      b.disk(gold, u, 3, 2, 2)
    }
    for (const u of [3, 13]) b.d(ink, u, 16, 3, 2)
  },
  comb(b) {
    b.d(ink, 0, 8, 18, 10)
    b.d('#7fb6bd', 1, 9, 16, 3)
    b.d(bright, 1, 9, 12, 1)
    for (let u = 1; u < 17; u += 2) if (u !== 7) b.d('#7fb6bd', u, 12, 1, 5)
  },
  teapot(b) {
    b.disk(ink, 9, 12, 7, 6)
    b.disk('#9f514b', 9, 12, 6, 5)
    b.disk('#c57351', 8, 11, 4, 3)
    b.d(ink, 5, 4, 8, 3)
    b.d('#c57351', 6, 5, 6, 1)
    b.d(ink, 8, 2, 2, 3)
    b.line(ink, 15, 13, 17, 7, 3)
    b.d(ink, 0, 8, 3, 7)
    b.d('#1a0f22', 1, 10, 1, 3)
  },
  boot(b) {
    b.d(ink, 3, 1, 8, 13)
    b.d(ink, 3, 9, 14, 9)
    b.d('#54303f', 4, 2, 6, 12)
    b.d('#54303f', 4, 10, 12, 6)
    b.d('#7b4442', 4, 2, 2, 12)
    b.d(cream, 13, 12, 2, 2)
    b.d('#1a0f22', 4, 16, 12, 1)
  },
  bulb(b) {
    b.disk(ink, 9, 7, 6, 7)
    b.disk('#efe0b8', 9, 7, 5, 6)
    b.disk(cream, 8, 5, 3, 3)
    b.line('#a8554c', 7, 9, 9, 6, 1)
    b.line('#a8554c', 9, 6, 11, 9, 1)
    b.d(ink, 6, 13, 6, 5)
    b.d(grey, 7, 13, 4, 1)
    b.d(grey, 7, 15, 4, 1)
  },
  mirror(b) {
    b.disk(ink, 9, 7, 6, 7)
    b.disk(brass, 9, 7, 5, 6)
    b.disk('#9ed0d6', 9, 7, 4, 5)
    b.line(cream, 7, 8, 10, 4, 1)
    b.d(ink, 7, 14, 4, 4)
    b.d(brass, 8, 14, 2, 3)
  },
  corkscrew(b) {
    b.d(ink, 2, 1, 14, 5)
    b.d('#c57351', 3, 2, 12, 3)
    b.d(brass, 3, 2, 12, 1)
    for (let n = 0; n < 6; n++) {
      b.d(ink, n % 2 ? 8 : 6, 6 + 2 * n, 5, 2)
      b.d(n % 2 ? bright : grey, n % 2 ? 9 : 7, 6 + 2 * n, 3, 1)
    }
  },
  button(b) {
    b.disk(ink, 9, 11, 7, 7)
    b.disk('#a04a68', 9, 11, 6, 6)
    b.disk('#c9738c', 9, 10, 4, 3)
    b.disk('#a04a68', 9, 11, 3, 3)
    for (const [u, v] of [[7, 9], [10, 9], [7, 12], [10, 12]]) b.d(ink, u, v, 2, 2) // prettier-ignore
  },
}

/** Their names in the order in which they are numbered. */
export const exhibits = Object.keys(drawings)
const pictures = Object.fromEntries(exhibits.map((name) => [name, still(18, 18, drawings[name])]))
/** Draws one of them on its foot. */
export const exhibit = (b, name, x, y) => pictures[name](b.ctx, x, y)
export const linesFor = (name) => labels[name] ?? labels.other
export { iron, grey, bright, gold, brass, cream }
