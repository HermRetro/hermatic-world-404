import { ink, peach, cream } from '../../../../../art/brush.js'
import { emit } from '../../../../../lighting/lights.js'
import { still } from '../../../paint/decor.js'
import { colorOf } from '../../../tunes.js'
import { prompts } from '../../../../words.js'

const R = Math.round
const S = Math.sin

// A plant that has grown the horn of a gramophone. It looks to one side.
const stalk = still(26, 32, ({ d, line, disk }) => {
  for (let i = 0; i < 28; i++) {
    const x = 13 + R(3 * S(i / 9))
    d('#17332f', x - 2, 30 - i, 4)
    d('#2f6b57', x - 1, 30 - i, 2)
  }
  for (const way of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const tall = 1 + R(4 * S((i / 9) * 3))
      d('#17332f', 13 + way * i, 26 - i - (way > 0 ? 5 : 0) - (tall >> 1) - 1, 1, tall + 2)
      d(i < 5 ? '#2f6b57' : '#58a27a', 13 + way * i, 26 - i - (way > 0 ? 5 : 0) - (tall >> 1), 1, tall)
    }
  }
  line('#58a27a', 13, 22, 14, 8)
  disk('#17332f', 13, 30, 8, 2)
  disk('#2f6b57', 12, 30, 6, 1)
})

function paint(it, b, w, t) {
  const { d, disk } = b
  const color = colorOf(it.call)
  const shake = it.no > 0 ? R(S(it.no * 22) * 2) : 0
  const sway = w.reduced ? 0 : S(t * 1.1 + it.x) * 0.6
  stalk(b.ctx, it.x, it.y)
  const way = it.way < 0 ? -1 : 1
  // Turning round it is seen from the front for a moment, and shorter.
  const side = Math.max(0.25, Math.abs(it.way))
  const x = R(it.x) + 2 + shake
  const y = R(it.y) - 28 + it.nod
  const long = R((16 + 4 * it.open) * side)
  const mouth = 7 + 6 * it.open
  let u = 0
  let v = 0
  for (let i = 0; i <= long; i++) {
    const f = i / long
    u = x + way * (i - 3)
    v = y - R(9 * S(f * 1.9) + sway * f + 2)
    const half = R(1.5 + (mouth - 1.5) * f ** 2.4)
    d(ink, u, v - half - 1, 1, 2 * half + 3)
    d('#7c4050', u, v - half, 1, 2 * half + 1)
    d('#c98446', u, v - half, 1, half + 1)
    d(peach, u, v - half + 1, 1, Math.max(1, R(half * 0.4)))
  }
  // The mouth: an oval with a rolled rim, and what is in it.
  const tall = R(mouth) + 1
  const wide = Math.max(2, R(3 + 3 * (1 - side)))
  disk(ink, u, v, wide + 1, tall + 1)
  disk('#ffcc87', u, v, wide, tall)
  disk('#5b2f4a', u + way, v, wide - 1, tall - 2)
  if (it.open > 0.05) {
    disk(color, u + way, v, Math.max(1, wide - 2), R((tall - 3) * it.open))
    d(cream, u + way, v - 1, 1, 3)
    emit(b.ctx, u + way * 5, v, 46 * it.open, color, 0.8 * it.open)
  } else d(color, u + way, v, 1, 2)
  // Three petals curl back from the rim.
  for (const n of [-1, 0, 1]) {
    const w_ = v + n * (tall - 1)
    d(ink, u - way * 2 - 1, w_ - 2, 4, n ? 4 : 0)
    if (n) d(color, u - way * 2, w_ - 1, 2, 2)
  }
}

export const horn = { w: 24, h: 44, says: prompts.touch, paint }
