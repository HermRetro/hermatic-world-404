import { ink, plum, violet, rose, peach, cream } from '../../../../../art/brush.js'
import { emit } from '../../../../../lighting/lights.js'
import { still } from '../../../paint/decor.js'
import { colorOf } from '../../../tunes.js'
import { prompts } from '../../../../words.js'

const R = Math.round
const S = Math.sin

const boulder = still(48, 52, ({ d, rnd }) => {
  for (let y = 0; y < 50; y++) {
    const u = y / 50
    const half = R(
      22 * Math.min(1, 0.55 + 0.75 * Math.sqrt(u)) - (y < 4 ? (4 - y) * 1.6 : 0) + S(y * 0.4),
    )
    d(ink, 24 - half - 1, y + 1, 2 * half + 2)
    d('#2c2f52', 24 - half, y + 1, 2 * half)
    d(plum, 24 - half, y + 1, R(half * 1.4 + S(y * 0.9) * 2))
    d(violet, 24 - half, y + 1, R(half * (0.7 - 0.35 * u) + S(y * 0.7) * 1.5))
    if (y < 2) d(y ? rose : peach, 24 - half + 1, y + 1, 2 * half - 2)
  }
  // Brow and nose are one piece, the rest is worn.
  d(ink, 9, 17, 12, 3)
  d(ink, 27, 17, 12, 3)
  d('#857d96', 9, 15, 30, 2)
  d('#857d96', 21, 16, 5, 13)
  d(violet, 25, 17, 2, 13)
  d(ink, 20, 29, 8, 2)
  for (let i = 0; i < 9; i++) d('#242644', 6 + R(rnd() * 34), 6 + R(rnd() * 40), 2 + R(rnd() * 4), 1)
  for (let i = 0; i < 5; i++) d('#2f6b57', 6 + i * 3, 4 - R(S(i) * 2), 4, 2)
  d('#58a27a', 9, 2, 6, 1)
})

// A head of stone with its eyes shut.
function paint(it, b, w, t) {
  const { d } = b
  const color = colorOf(it.call)
  const x = R(it.x)
  const y = R(it.y) - 52
  boulder(b.ctx, it.x, it.y + 2)
  const wide = R(5 * Math.min(1, it.open * 2))
  const blink = it.open === 1 && !w.reduced && (t + it.x) % 5 < 0.14
  const look = it.gaze ?? 0
  for (const u of [-9, 9]) {
    d(ink, x + u - 5, y + 23, 10, 4)
    if (!wide || blink) {
      d('#857d96', x + u - 4, y + 26, 8)
      continue
    }
    d(ink, x + u - 5, y + 22, 10, wide + 1)
    d(color, x + u - 4, y + 23, 8, wide - 1)
    d(ink, x + u - 1 + look * 2, y + 23, 3, Math.max(1, wide - 2))
  }
  const mouth = it.no > 0 ? 0 : R(8 * it.open)
  const shift = it.no > 0 ? R(S(it.no * 22) * 2) : 0
  d(ink, x - 8 + shift, y + 37, 16, 2 + mouth)
  if (mouth > 2) {
    d(color, x - 6, y + 39, 12, mouth - 2)
    d(cream, x - 3, y + 39 + (mouth >> 1), 6, 1)
  } else d('#857d96', x - 7 + shift, y + 39, 14)
  if (it.open > 0.2) emit(b.ctx, x, y + 32, 52 * it.open, color, 0.7 * it.open)
}

export const face = { w: 44, h: 50, says: prompts.touch, paint }
