import { ink, peach, cream } from '../../../../../art/brush.js'
import { emit } from '../../../../../lighting/lights.js'
import { still } from '../../../paint/decor.js'
import { colorOf } from '../../../tunes.js'
import { prompts } from '../../../../words.js'

const R = Math.round
const S = Math.sin

const chest = still(26, 14, ({ d }) => {
  d(ink, 1, 2, 24, 11)
  d('#6d3945', 2, 3, 22, 9)
  d('#9f514b', 2, 3, 22, 4)
  d(peach, 2, 3, 22, 1)
  for (const x of [5, 12, 19]) d('#efa855', x, 7, 2, 3)
  d(ink, 0, 12, 4, 2)
  d(ink, 22, 12, 4, 2)
})

// A music box. When its tune comes back a dancer stands up in it and turns.
function paint(it, b, w, t) {
  const { d } = b
  const x = R(it.x)
  const y = R(it.y)
  const color = colorOf(it.call)
  chest(b.ctx, x, y)
  const jolt = it.no > 0 ? R(Math.abs(S(it.no * 22)) * 2) : 0
  if (it.open < 0.1) {
    d(ink, x - 12, y - 14 - jolt, 24, 4)
    d('#9f514b', x - 11, y - 13 - jolt, 22, 2)
    d(peach, x - 11, y - 13 - jolt, 22, 1)
    d(color, x - 2, y - 11, 4, 2)
    return
  }
  // The lid stands up behind, lined with blue velvet and stars.
  const tall = R(4 + 17 * it.open)
  const top = y - 11 - tall
  d(ink, x - 12, top - 1, 24, tall + 1)
  d('#9f514b', x - 11, top, 22, tall)
  d(peach, x - 11, top, 22, 1)
  d('#241a33', x - 9, top + 2, 18, tall - 2)
  d('#33416f', x - 8, top + 3, 16, Math.max(0, tall - 5))
  if (it.open < 0.6) return
  for (const [u, v] of [
    [-6, 5],
    [5, 4],
    [6, 11],
    [-7, 12],
  ])
    d(cream, x + u, top + v)
  // Her skirt widens and closes as she turns, and one arm goes round.
  const turn = w.reduced ? 1 : Math.floor(t * 3) % 4
  const [skirt, arm] = [
    [4, 3],
    [3, 0],
    [4, -4],
    [2, 0],
  ][turn]
  const foot = y - 11
  d('#c5b6b1', x, foot - 4, 1, 4)
  d(color, x - skirt, foot - 6, 2 * skirt + 1, 2)
  d(color, x - skirt + 1, foot - 7, 2 * skirt - 1)
  d(color, x - 1, foot - 10, 3, 3)
  d(cream, x - 1, foot - 13, 3, 3)
  d(ink, x - 1, foot - 14, 3, 1)
  d(cream, x + arm, foot - 10 - (arm ? 1 : 3), 1, arm ? 1 : 3)
  emit(b.ctx, x, y - 14, 34 * it.open, color, 0.7 * it.open)
}

export const box = { w: 24, h: 16, says: prompts.wind, paint }
