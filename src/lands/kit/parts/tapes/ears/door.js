import { ink, rose, peach } from '../../../../../art/brush.js'
import { emit } from '../../../../../lighting/lights.js'
import { still } from '../../../paint/decor.js'
import { colorOf } from '../../../tunes.js'
import { prompts } from '../../../../words.js'

const R = Math.round
const S = Math.sin

const leaf = still(20, 48, ({ d, rnd }) => {
  d(ink, 0, 0, 20, 48)
  d('#463148', 1, 1, 18, 46)
  for (const x of [1, 7, 13]) {
    d('#714052', x, 1, 5, 46)
    d('#ad6059', x, 1, 1, 46)
    d(ink, x + 5, 1, 1, 46)
    for (let i = 0; i < 4; i++)
      d('#463148', x + 1 + R(rnd() * 2), 3 + R(rnd() * 40), 2, 4 + R(rnd() * 5))
  }
  for (const y of [5, 40]) {
    d(ink, 1, y - 1, 18, 5)
    d('#857d96', 1, y, 18, 3)
    d('#c5b6b1', 1, y, 18, 1)
    for (const x of [3, 9, 15]) d(ink, x, y + 1, 1, 1)
  }
})

// A door that somebody gave an ear. It goes up when it has heard enough.
function paint(it, b, w) {
  const { d, disk } = b
  const x = R(it.x)
  const y = R(it.y)
  const color = colorOf(it.call)
  const up = R((it.h - 3) * it.open)
  const { ctx } = b
  d('#0d1230', x - 9, y - it.h, 18, it.h)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 10, y - it.h, 20, it.h)
  ctx.clip()
  leaf(ctx, x, y - up)
  const perk = it.heed > 0 ? 1 : 0
  const shake = it.no > 0 ? R(S(it.no * 22)) : 0
  const v = y - 25 - up - perk
  disk(ink, x + shake, v, 7, 9 + perk)
  disk(rose, x + shake, v, 6, 8 + perk)
  disk('#7c4050', x + 1 + shake, v, 4, 6)
  d(peach, x - 4 + shake, v - 5, 2, 8)
  disk(it.open > 0 || it.heed > 0 ? color : ink, x + 1 + shake, v + 1, 1, 2)
  ctx.restore()
  for (const u of [-13, 9]) {
    d(ink, x + u - 1, y - it.h - 2, 6, it.h + 2)
    d('#555073', x + u, y - it.h - 2, 4, it.h + 2)
    d('#857d96', x + u, y - it.h - 2, 1, it.h + 2)
    for (let j = 10; j < it.h; j += 12) d(ink, x + u, y - j, 4, 1)
  }
  d(ink, x - 16, y - it.h - 9, 32, 9)
  d('#555073', x - 15, y - it.h - 8, 30, 7)
  d('#857d96', x - 15, y - it.h - 8, 30, 2)
  d(peach, x - 15, y - it.h - 8, 30, 1)
  d(ink, x - 4, y - it.h - 6, 8, 4)
  d(color, x - 3, y - it.h - 5, 6, 2)
  if (it.open > 0) emit(ctx, x, y - it.h - 4, 30, color, 0.6)
}

export const door = { w: 20, h: 48, says: prompts.knock, paint }
