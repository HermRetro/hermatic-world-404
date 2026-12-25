import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// What stood about on Sundays, seen only on the old page, where all colours become four.
const palmKind = decor({
  w: 60,
  h: 74,
  layer: -3,
  paint({ d, line }, w, h) {
    d(ink, 20, h - 16, 21, 16)
    d('#c57351', 21, h - 15, 19, 14)
    d('#fff3bb', 19, h - 17, 23, 3)
    line(ink, 30, h - 16, 32, 26, 6)
    line('#a8703f', 30, h - 16, 32, 26, 4)
    for (const [u, v] of [[6, 22], [14, 6], [34, 2], [52, 12], [58, 30], [4, 40]]) {
      line(ink, 32, 24, u, v, 6)
      line('#5fb7a2', 32, 24, u, v, 4)
      line('#cfeadb', 32, 23, u, v - 1, 1)
    }
  },
}) // prettier-ignore
export const palm = (more = {}) => ({ kind: palmKind, w: 60, h: 74, era: 'then', ...more })

const jarKind = decor({
  w: 34,
  h: 46,
  layer: -1,
  paint({ d, disk }, w, h) {
    d(ink, 4, h - 20, 26, 20)
    d('#c5b6b1', 5, h - 19, 24, 18)
    d('#fff3bb', 5, h - 19, 24, 2)
    // A jam jar, and somebody in it no longer than a finger.
    d(ink, 7, 2, 20, 25)
    d('#8fbdb4', 8, 6, 18, 20)
    d('#fff3bb', 8, 3, 18, 2)
    d('#fff3bb', 9, 8, 1, 14)
    for (let n = 0; n < 11; n++) d('#173a42', 11 + n, 16 + Math.round(2 * Math.sin(n * 0.7)), 2, n < 4 ? 4 : 2) // prettier-ignore
    disk('#173a42', 11, 17, 3)
    d('#ffcc87', 10, 16, 1, 1)
  },
})
export const jamJar = (more = {}) => ({ kind: jarKind, w: 34, h: 46, era: 'then', ...more })

// Rows of chairs in the winter hall, all turned to the organ.
const rowKind = decor({
  w: 84,
  h: 28,
  layer: -1,
  paint({ d }, w, h) {
    for (let x = 4; x < w; x += 28) {
      d(ink, x + 13, 0, 4, h)
      d(ink, x, h - 12, 16, 4)
      d(ink, x + 1, h - 9, 3, 9)
      d('#c5b6b1', x + 14, 1, 2, h - 2)
      d('#c5b6b1', x + 1, h - 11, 14, 2)
    }
  },
})
export const chairs = (more = {}) => ({ kind: rowKind, w: 84, h: 28, era: 'then', ...more })

const ticketKind = decor({
  w: 50,
  h: 56,
  layer: -2,
  paint({ d }, w, h) {
    d(ink, 0, 0, w, h)
    d('#a8703f', 1, 1, w - 2, h - 2)
    d('#fff3bb', 1, 1, w - 2, 2)
    d(ink, 8, 9, w - 16, 25)
    d('#4b675c', 9, 10, w - 18, 23)
    for (let u = 13; u < w - 10; u += 6) d('#fff3bb', u, 10, 1, 23)
    d(ink, 3, 34, w - 6, 5)
    d('#fff3bb', 4, 35, w - 8, 2)
    // One ticket.
    d(ink, 19, 30, 13, 6)
    d('#fff3bb', 20, 31, 11, 4)
    d(ink, 23, 32, 5, 1)
  },
})
export const ticketWindow = (more = {}) => ({ kind: ticketKind, w: 50, h: 56, era: 'then', ...more })

const pairsKind = decor({
  w: 150,
  h: 20,
  layer: -2,
  paint({ d }, w) {
    d(ink, 0, 2, w, 1)
    for (let n = 0; n < 14; n++) {
      const x = 4 + n * 10.4
      const tone = ['#fff3bb', '#8fbdb4', '#c57351'][Math.floor(n / 2) % 3]
      d(ink, x - 1, 2, 6, 12)
      d(tone, x, 3, 4, 10)
      d(ink, x - 1, 11, 8, 5)
      d(tone, x, 11, 6, 4)
    }
  },
})
/** On Sundays none of them is single. */
export const pairs = (more = {}) => ({
  kind: pairsKind,
  w: 150,
  h: 20,
  era: 'then',
  free: true,
  ...more,
})

const gloveKind = decor({
  w: 96,
  h: 60,
  layer: -2,
  paint({ d }, w, h) {
    for (const y of [2, 20, 38, h - 4]) (d(ink, 0, y, w, 4), d('#a8703f', 1, y + 1, w - 2, 2))
    for (const x of [0, w - 5]) (d(ink, x, 0, 5, h), d('#a8703f', x + 1, 1, 3, h - 1))
    // One glove. Nobody has forgotten anything else yet.
    d(ink, 44, 26, 11, 13)
    d('#fff3bb', 45, 30, 9, 8)
    for (const u of [45, 48, 51]) d('#fff3bb', u, 27, 2, 5)
    d(ink, 41, 31, 4, 5)
    d('#fff3bb', 42, 32, 4, 3)
  },
})
export const gloveShelf = (more = {}) => ({ kind: gloveKind, w: 96, h: 60, era: 'then', ...more })

const ironKind = decor({
  w: 26,
  h: 74,
  layer: -4,
  paint({ d, line }, w, h) {
    // Three of them, one lower than the other, for a stair nobody can see any longer.
    // prettier-ignore
    for (const [x, y] of [[2, 4], [9, 28], [16, 52]]) {
      d(ink, x, y, 4, 15)
      d(ink, x, y, 11, 4)
      line(ink, x + 2, y + 12, x + 9, y + 3, 3)
      d('#6d8799', x + 1, y + 1, 9, 1)
      d('#42596f', x + 1, y + 2, 2, 12)
    }
  },
})
/** What is left of the stair to the gallery. */
export const brackets = (more = {}) => ({
  kind: ironKind,
  w: 26,
  h: 74,
  era: 'now',
  free: true,
  ...more,
})
