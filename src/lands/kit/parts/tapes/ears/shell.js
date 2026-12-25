import { ink, cream, rose } from '../../../../../art/brush.js'
import { emit } from '../../../../../lighting/lights.js'
import { still } from '../../../paint/decor.js'
import { colorOf } from '../../../tunes.js'
import { prompts } from '../../../../words.js'

const R = Math.round
const S = Math.sin

// A shell on a stone, turn within turn, with its mouth to one side.
const stone = still(34, 12, ({ d, disk }) => {
  disk(ink, 17, 9, 16, 6)
  disk('#403c58', 17, 9, 15, 5)
  disk('#635d78', 15, 7, 12, 3)
  d('#857d96', 6, 5, 14, 1)
  d(ink, 0, 11, 34, 1)
  for (const x of [5, 23, 28]) d('#2f6b57', x, 9, 3, 2)
})

/** @type {[number, number, number, string][]} */
const rings = [
  [0, 0, 11, ink],
  [0, 0, 10, '#7c5a8c'],
  [-1, -1, 8, '#a884ae'],
  [0, 0, 6, '#5b3f70'],
  [-1, -1, 5, '#c5a2bd'],
  [0, 0, 3, '#5b3f70'],
  [-1, -1, 2, cream],
]

function paint(it, b, w) {
  const { d, disk } = b
  const color = colorOf(it.call)
  const shake = it.no > 0 ? R(S(it.no * 22) * 2) : 0
  const way = it.way < 0 ? -1 : 1
  const side = Math.abs(it.way)
  const x = R(it.x) + shake
  const y = R(it.y) - 19 + it.nod
  stone(b.ctx, it.x, it.y)
  // The mouth first: it lies under the last turn and widens to a lip.
  const long = R((8 + 4 * it.open) * Math.max(0.3, side))
  for (let i = 0; i <= long; i++) {
    const f = i / long
    const half = R(5 + 4 * f + 2 * it.open * f)
    const u = x + way * (6 + i)
    const v = y + 4 - R(f * 3)
    d(ink, u, v - half - 1, 1, 2 * half + 3)
    d('#7c5a8c', u, v - half, 1, 2 * half + 1)
    d('#c5a2bd', u, v - half, 1, half)
    if (i % 3 === 1) d('#5b3f70', u, v - half, 1, 2 * half)
  }
  const lip = x + way * (6 + long)
  const tall = R(9 + 2 * it.open)
  disk(ink, lip, y + 1, 4, tall + 1)
  disk(rose, lip, y + 1, 3, tall)
  disk(ink, lip + way, y + 1, 2, tall - 2)
  if (it.open > 0.05) {
    disk(color, lip + way, y + 1, 1, R((tall - 3) * it.open))
    d(cream, lip + way, y, 1, 3)
    emit(b.ctx, lip + way * 5, y, 44 * it.open, color, 0.75 * it.open)
  } else d(color, lip + way, y + 1, 1, 2)
  for (const [u, v, r, tone] of rings) disk(tone, x + u * way - way * 2, y - 1 + v, r)
  // Where one turn lies on the next there is a crease, and a point at the back.
  for (const [u, v] of [
    [-13, 1],
    [-14, 2],
    [-12, 3],
  ])
    d(ink, x + way * u - way * 2, y + v - 3, 2, 3)
  d(cream, x - way * 6, y - 8, 4, 1)
}

export const shell = { w: 28, h: 32, says: prompts.touch, paint }
