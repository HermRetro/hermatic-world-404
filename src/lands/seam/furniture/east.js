import { ink, paper, plaster, spines, wood } from '../look/tones.js'
import { write } from '../../kit/text/write.js'
import { prints } from '../texts.js'
import { arch } from './west.js'
import { onDry, onWall, shelf } from './piece.js'

// The eastern end: charts, old papers, a glass case with a rope around it, and what is left of the wall below.
const R = Math.round
const brass = wood.gold

/** Newspapers over sticks, one below the other, each with its head to the room. */
const rack = onWall(92, 60, (b, w, h) => {
  const { d } = b
  for (const x of [3, w - 7]) {
    d(ink, x - 1, 0, 6, h - 4)
    d('#5d3a40', x, 1, 4, h - 6)
    d('#7a4d47', x, 1, 1, h - 6)
  }
  for (const [n, title] of prints.periodicals.slice(0, 3).entries()) {
    const y = 4 + n * 17
    d(ink, 0, y - 1, w, 4)
    d(wood.light, 1, y, w - 2, 2)
    const [x, wide] = [7 + ((n * 5) % 5), 74]
    d(ink, x - 1, y - 1, wide + 2, 17)
    d(n % 2 ? '#d8c08e' : paper.face, x, y, wide, 15)
    d(paper.light, x, y, wide, 1)
    write(b, title, x + wide / 2, y + 3, { font: 'small', color: '#3a2438', align: 'center' })
    for (const u of [4, 28, 52]) for (const v of [10, 12]) d(paper.shade, x + u, y + v, 19, 1)
  }
})

/** Maps, rolled up, in a pot that was made for something else. */
const rolls = onDry(34, 54, ({ d, disk, line }, w, h) => {
  for (const [u, lean, top, tone] of /** @type {[number, number, number, string][]} */ ([
    [10, -7, 8, paper.face],
    [15, -1, 2, paper.shade],
    [20, 4, 12, paper.light],
    [23, 8, 6, '#c9ad7e'],
  ])) {
    line(ink, u, h - 18, u + lean, top, 7)
    line(tone, u + 1, h - 18, u + 1 + lean, top + 1, 5)
    disk(ink, u + 3 + lean, top + 2, 2, 1)
    d(spines[u % 5], u + 1 + lean * 0.4, (h - 18 + top) / 2, 6, 2)
  }
  d(ink, 5, h - 24, 24, 24)
  d(wood.face, 6, h - 23, 22, 22)
  for (let x = 6; x < 28; x += 5) d(wood.shade, x, h - 23, 1, 22)
  for (const v of [20, 7]) d(brass, 6, h - v, 22, 2)
})

/** A ship on two threads: it was built by somebody who had only been told about ships. */
const ship = onWall(92, 80, () => {}, {
  layer: -5,
  live(it, { d, line, disk }, w, t) {
    const x = R(it.x)
    const y = R(it.y) + (w.reduced ? 0 : R(1.5 * Math.sin(t * 0.7)))
    for (const u of [-26, 24]) d('#8a6a62', x + u, R(it.y) - 80, 1, y - R(it.y) + 62)
    for (let v = 0; v < 14; v++) {
      const [a, c] = [36 - v * 1.3, 38 - v * 1.8]
      d(ink, x - a - 1, y - 20 + v, a + c + 2, 1)
      d(v < 3 ? wood.light : wood.face, x - a, y - 20 + v, a + c, 1)
    }
    for (let u = -26; u < 28; u += 9) d(ink, x + u, y - 14, 3, 3)
    for (const [u, high] of [
      [-18, 34],
      [2, 40],
      [20, 30],
    ]) {
      d(ink, x + u, y - 20 - high, 3, high)
      for (const [v, wide] of [
        [high - 4, 14],
        [high - 18, 18],
      ]) {
        d(ink, x + u - wide / 2 - 1, y - 21 - v, wide + 4, 12)
        d(paper.face, x + u - wide / 2, y - 20 - v, wide + 2, 10)
        d(paper.shade, x + u + wide / 2 - 1, y - 20 - v, 3, 10)
      }
    }
    line(wood.light, x + 37, y - 20, x + 45, y - 26, 2)
    // Four oars and a paddle wheel, to be sure.
    disk(ink, x - 6, y - 8, 6)
    disk('#9f514b', x - 6, y - 8, 4)
    d(ink, x - 7, y - 13, 2, 11)
  },
})

/** A brass post with a rope of red plush to the next one. */
const rope = onDry(74, 36, ({ d, disk }, w, h) => {
  for (let u = 0; u < 62; u++) {
    const v = R(h - 27 + 12 * Math.sin((u / 62) * Math.PI))
    d(ink, 6 + u, v - 1, 1, 6)
    d('#9f514b', 6 + u, v, 1, 4)
    d('#d0705c', 6 + u, v, 1, 1)
  }
  for (const x of [6, 68]) {
    d(ink, x - 2, 6, 5, h - 6)
    d(brass, x - 1, 6, 3, h - 8)
    d('#fff3bb', x - 1, 6, 1, h - 8)
    disk(ink, x, 5, 4)
    disk(brass, x, 5, 3)
    d(ink, x - 6, h - 4, 13, 4)
    d(brass, x - 5, h - 3, 11, 2)
  }
})

/** A small castle under a bell of glass. Its windows are open, and its flag points the other way. */
const model = onDry(50, 76, ({ d, disk }, w, h) => {
  d(ink, 9, h - 34, 32, 34)
  d('#5f4250', 10, h - 33, 30, 33)
  d('#8a6060', 10, h - 33, 3, 33)
  d(ink, 5, h - 38, 40, 6)
  d(wood.light, 6, h - 37, 38, 3)
  d(brass, 17, h - 22, 16, 6)
  d(ink, 19, h - 20, 12, 1)
  d(ink, 19, h - 18, 7, 1)
  const [a, b, c] = plaster.slice(1)
  for (const [x, y, wide, high] of [
    [13, 20, 7, 18],
    [30, 20, 7, 18],
    [19, 27, 12, 11],
  ]) {
    d(ink, x - 1, y - 1, wide + 2, high + 1)
    d(b, x, y, wide, high)
    d(c, x, y, 2, high)
    d(a, x + wide - 2, y, 2, high)
    for (let u = 0; u < wide; u += 3) d(c, x + u, y - 2, 2, 2)
  }
  for (const x of [15, 32]) d('#2c3450', x, 25, 2, 4)
  d('#ffcc87', 23, 31, 4, 7)
  d(ink, 33, 9, 1, 10)
  d('#5a4a6a', 27, 10, 6, 4)
  // The bell.
  for (let y = 0; y < 34; y++) {
    const half = y < 14 ? R(19 * Math.sqrt(1 - ((14 - y) / 15) ** 2)) : 19
    d('#8fb0a8', 25 - half, 4 + y, 1, 1)
    d('#6f8f98', 25 + half, 4 + y, 1, 1)
  }
  disk('#8fb0a8', 25, 4, 5, 1)
  for (let v = 0; v < 14; v++) d('#d5f2dc', 10 - (v > 8 ? 0 : -1), 14 + v, 1, 1)
})

/** A trunk that has been to sea, and says so. */
const trunk = onDry(56, 34, ({ d }, w, h) => {
  d(ink, 1, h - 27, 54, 27)
  d(wood.shade, 2, h - 26, 52, 25)
  d('#6b4048', 2, h - 26, 52, 9)
  for (const x of [8, 26, 44]) {
    d(ink, x - 1, h - 27, 6, 26)
    d(wood.light, x, h - 26, 4, 25)
  }
  d(ink, 2, h - 17, 52, 1)
  d(brass, 24, h - 19, 8, 6)
  d(ink, 27, h - 17, 2, 2)
  d('#8fb0a8', 14, h - 13, 9, 7)
  d('#2f5d6d', 14, h - 9, 9, 3)
  d(paper.face, 34, h - 12, 8, 8)
  d('#9f514b', 36, h - 10, 4, 4)
})

export const east = [
  shelf(prints.poems.slice(0, 3))(146, 34),
  rolls(139, 37),
  ship(136, 29, { dy: -4 }),
  rack(183, 13),
  trunk(172, 17),
  model(177, 37),
  rope(177, 37),
  arch(131, 37),
]
