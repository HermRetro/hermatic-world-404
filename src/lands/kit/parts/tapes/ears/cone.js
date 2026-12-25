import { ink, peach, cream } from '../../../../../art/brush.js'
import { emit } from '../../../../../lighting/lights.js'
import { still } from '../../../paint/decor.js'
import { colorOf } from '../../../tunes.js'
import { prompts } from '../../../../words.js'

const R = Math.round
const S = Math.sin

// A paper lamp on a bent stick. Its shade is a cone that listens to one side.
const stick = still(24, 46, ({ d, disk }) => {
  for (let i = 0; i < 44; i++) {
    const x = 12 + R(i > 30 ? (i - 30) ** 2 / 60 : 0)
    d(ink, x - 2, 44 - i, 4)
    d('#6d3945', x - 1, 44 - i, 2)
    d('#b8695c', x - 1, 44 - i)
  }
  disk(ink, 12, 44, 7, 2)
  disk('#403c58', 12, 44, 5, 1)
  d(ink, 8, 26, 8, 3)
  d('#c5b6b1', 9, 27, 6, 1)
})

function paint(it, b, w, t) {
  const { d, disk } = b
  const color = colorOf(it.call)
  const shake = it.no > 0 ? R(S(it.no * 22) * 2) : 0
  const swing = w.reduced ? 0 : S(t * 1.4 + it.x) * 0.7
  stick(b.ctx, it.x, it.y)
  const way = it.way < 0 ? -1 : 1
  const side = Math.max(0.3, Math.abs(it.way))
  const x = R(it.x) + shake + 2
  const y = R(it.y) - 42 + it.nod
  const lit = it.open > 0.05
  // From the point at the stick down and out to the open end.
  const long = R(20 * side)
  let v = y
  for (let i = 0; i <= long; i++) {
    const f = i / long
    const half = R(1 + (8 + 2 * it.open) * f)
    const u = x + way * (i - 4)
    v = y + R(f * 9 + swing * f)
    d(ink, u, v - half - 1, 1, 2 * half + 3)
    d(lit ? '#ffcc87' : '#b98a86', u, v - half, 1, 2 * half + 1)
    d(lit ? cream : '#e6c3b0', u, v - half, 1, half)
    // The folds of the paper.
    if (i % 5 === 3) d(lit ? '#efa855' : '#8d5f6b', u, v - half, 1, 2 * half + 1)
  }
  const end = x + way * (long - 4)
  const tall = R(9 + 2 * it.open)
  disk(ink, end, v, 3, tall + 1)
  disk(peach, end, v, 2, tall)
  disk(lit ? color : '#5b2f4a', end + way, v, 1, tall - 2)
  if (lit) {
    d(cream, end + way, v - 1, 1, 3)
    emit(b.ctx, end + way * 4, v, 50 * it.open, color, 0.8 * it.open)
  } else d(color, end + way, v, 1, 2)
  d(ink, x - 2, y - 3, 4, 5)
  d('#efa855', x - 1, y - 2, 2, 3)
}

export const cone = { w: 24, h: 48, says: prompts.touch, paint }
