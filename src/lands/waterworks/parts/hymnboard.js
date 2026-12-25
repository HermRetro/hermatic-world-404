import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { write } from '../../kit/text/write.js'
import { sign } from './signs.js'

// The board with the numbers of the hymns beside the organ. Somebody has hung a towel over the last. Today only
// the foot of its pole is left.
const R = Math.round
const wide = 50
const tall = 66
const columns = [-15, -5, 5, 15]
const foot = ({ d }, x, y) => {
  d(ink, x - 11, y - 6, 22, 6)
  d('#a85c50', x - 10, y - 5, 20, 4)
  d('#ed965b', x - 10, y - 5, 20, 1)
}
const board = still(wide, tall, (b) => {
  const { d } = b
  const x = wide / 2
  d(ink, x - 3, 50, 6, tall - 50)
  d('#7a4348', x - 2, 50, 4, tall - 50)
  foot(b, x, tall)
  // The frame, with a little gable.
  for (let n = 0; n < 5; n++) d(n < 1 ? ink : '#7a4348', x - 6 - n * 3, n, 12 + n * 6, 1)
  d(ink, 1, 5, wide - 2, 48)
  d('#ed965b', 2, 6, wide - 4, 46)
  d('#1d2b41', 4, 8, wide - 8, 42)
  for (const [n, name] of ['b', 'n', 'w', 't'].entries()) sign(b, name, x + columns[n] - 5, 9)
  // The towel.
  d(ink, 3, 43, wide - 6, 14)
  d('#e8c59a', 4, 44, wide - 8, 12)
  d('#fff3bb', 4, 44, wide - 8, 1)
  d('#c57351', 4, 51, wide - 8, 2)
  for (let u = 5; u < wide - 5; u += 3) d('#fff3bb', u, 56, 1, 2)
})

const kind = {
  layer: -3,
  step: (it, w) => {
    if (w.hero.old) mention(it, w, it.lines.join(', '))
  },
  paint(it, b) {
    board(b.ctx, it.x, it.y)
    for (const [n, line] of it.lines.entries())
      for (const [i, figure] of [...line].entries())
        write(b, figure, R(it.x) + columns[i], R(it.y) - tall + 18 + n * 9, { align: 'center', color: '#fff3bb' }) // prettier-ignore
  },
}
const stump = {
  layer: -3,
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 3, y - 15, 6, 10)
    b.d('#7a4348', x - 2, y - 13, 4, 8)
    b.d(ink, x + 1, y - 15, 2, 3)
    foot(b, x, y)
  },
}

/** `lines` are the numbers that can be read, tub, arch, ring and window from left to right. */
export const hymnBoard = (lines, more = {}) => [
  { kind, lines, w: wide, h: tall, era: 'then', ...more },
  { kind: stump, w: 22, h: 15, era: 'now', ...more },
]
