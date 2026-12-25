import { chalk, ink, silk, wood } from '../look/tones.js'

// On the old page the road does not stop because it is broken but because nobody has opened it yet. Eleven of
// them wait before the barrier, three with folding chairs, one asleep, and they have been first in line for a
// long time.
const R = Math.round
const S = Math.sin
const pageTones = ['#fff5d9', '#f2dcc2', '#c5b6b1']
/** From the head of the queue backwards: how far, how tall, how wide, and what each does. */
const queue = [
  { u: 0, tall: 30, wide: 11, does: 'watch' },
  { u: -25, tall: 26, wide: 14, does: 'chair' },
  { u: -46, tall: 34, wide: 9, does: 'read' },
  { u: -66, tall: 24, wide: 12, does: 'stand' },
  { u: -78, tall: 15, wide: 8, does: 'stand' },
  { u: -101, tall: 28, wide: 12, does: 'sleep' },
  { u: -124, tall: 33, wide: 11, does: 'watch' },
  { u: -146, tall: 29, wide: 13, does: 'stand' },
  // The ninth has only just gone. His card hangs here.
  { u: -196, tall: 31, wide: 10, does: 'read' },
  { u: -218, tall: 27, wide: 12, does: 'chair' },
  { u: -241, tall: 32, wide: 11, does: 'stand' },
]
const coats = ['#94a6d0', silk[2], chalk[3], '#9d6f86', silk[1], chalk[4], '#b98a7c']

function folding({ line, d }, x, y) {
  line(ink, x - 8, y, x + 7, y - 11, 3)
  line(ink, x + 7, y, x - 8, y - 11, 3)
  line(ink, x - 8, y - 11, x - 11, y - 27, 3)
  d(silk[2], x - 9, y - 12, 16, 2)
}

function one(b, who, n, x, y, w, t) {
  const { d } = b
  const sits = who.does === 'chair' || who.does === 'sleep'
  if (sits) folding(b, x, y)
  const foot = sits ? y - 7 : y
  const { tall, wide } = who
  const half = wide >> 1
  // Nobody loses his place by moving. They shift from one foot to the other.
  const lean = w.reduced ? 0 : R(0.9 * S(t * 0.7 + n * 1.9))
  const coat = coats[n % coats.length]
  if (sits) {
    d(ink, x - 1, y - 11, 13, 5)
    d(chalk[5], x, y - 10, 11, 3)
    d(ink, x + 8, y - 8, 4, 8)
  } else for (const u of [-3, 2]) d(ink, x + u, y - 7, 3, 7)
  const top = foot - tall
  d(ink, x - half + lean, top + 9, wide, tall - 14)
  d(coat, x - half + 1 + lean, top + 10, wide - 2, tall - 16)
  d(pageTones[1], x - half + 1 + lean, top + 10, 2, tall - 18)
  const nod = who.does === 'sleep' ? 3 : 0
  d(ink, x - 5 + lean + nod, top + nod, 10, 11)
  d(pageTones[0], x - 4 + lean + nod, top + 1 + nod, 8, 9)
  d(coats[(n + 3) % coats.length], x - 4 + lean + nod, top + nod, 8, n % 2 ? 4 : 3)
  if (n % 3 === 0) d(ink, x - 6 + lean + nod, top + 3 + nod, 13, 1)
  const shut = who.does === 'sleep' || S(t * 1.1 + n * 2) > 0.97
  d(ink, x + 1 + lean + nod, top + 5 + nod, 1, shut ? 1 : 2)
  d(ink, x + 3 + lean + nod, top + 5 + nod, 1, shut ? 1 : 2)
  if (who.does === 'read') {
    d(ink, x + 4, top + 13, 9, 8)
    d(pageTones[0], x + 5, top + 14, 7, 6)
    d(chalk[3], x + 6, top + 16, 5, 1)
  }
  if (who.does !== 'watch') return
  const up = w.reduced || S(t * 0.4 + n) > 0 ? 0 : 4
  d(ink, x + half - 1 + lean, top + 13 - up, 7, 4)
  d(silk[0], x + half + 3 + lean, top + 12 - up, 2, 2)
}

const kind = {
  layer: 0,
  paint(it, b, w, t) {
    for (const [n, who] of queue.entries()) one(b, who, n, R(it.x) + who.u, R(it.y), w, t)
  },
}
/** Its head is at its place, and the rest of it stands to the left. */
export const queueThen = () => ({ kind, era: 'then', free: true, w: 280, h: 48 })

const suitcase = {
  layer: 0,
  paint(it, { d }) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 15, y - 14, 30, 14)
    d(wood[2], x - 14, y - 13, 28, 12)
    d(wood[0], x - 14, y - 13, 28, 1)
    for (const u of [-9, 6]) d(silk[1], x + u, y - 13, 3, 12)
    d(ink, x - 4, y - 17, 8, 3)
    // Labels of places that are still there, and of some that are not.
    d(pageTones[0], x - 3, y - 9, 5, 4)
    d('#94a6d0', x + 10, y - 7, 3, 3)
  },
}
export const suitcaseThen = () => ({ kind: suitcase, era: 'then', w: 30, h: 14 })

// The only guest there has been room for, with one foot out.
const guest = {
  layer: 1,
  paint(it, { d, disk }, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const up = w.reduced ? 0 : R(1.5 * S(t * 1.3))
    disk(ink, x + 6, y - 19 - up, 26, 13)
    disk('#b98a9c', x + 6, y - 19 - up, 25, 12)
    for (let u = -14; u < 28; u += 8) d('#c9a08f', x + u, y - 26 - up, 2, 9)
    disk(ink, x - 24, y - 23, 8)
    disk(pageTones[1], x - 24, y - 23, 7)
    d(ink, x - 27, y - 24, 3, 1)
    d(ink, x - 22, y - 24, 3, 1)
    d(wood[3], x - 29, y - 20, 9, 3)
    d(ink, x + 29, y - 17, 14, 7)
    d(pageTones[1], x + 30, y - 16, 12, 5)
    for (const v of [-19, -16]) d(pageTones[1], x + 40, y + v, 4, 3)
  },
}
export const guestThen = () => ({ kind: guest, era: 'then', free: true, w: 70, h: 40 })
