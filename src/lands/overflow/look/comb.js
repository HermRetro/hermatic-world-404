import { chain } from '../../kit/parts/movers/machinery.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { signs } from '../texts.js'
import { spelled } from '../parts/words.js'

// The comb over the Address: old stone in a brass spine, hung on four chains. And the two keys that write.
const ink = '#0e1530'
const R = Math.round
const thick = 15

/** Its spine, the lower edge at y, on chains that come down from the roof of its slot. */
export function backbone(b, left, y, long, roof) {
  for (const u of [40, 168, long - 168, long - 40])
    if (y - thick > roof) chain(b, left + u, roof, y - thick, roof - y)
  b.d(ink, left - 5, y - thick - 1, long + 10, thick + 2)
  b.d('#6d3f4a', left - 4, y - thick, long + 8, thick)
  b.d('#c9875f', left - 4, y - thick, long + 8, 9)
  b.d('#ffcc87', left - 4, y - thick, long + 8, 2)
  b.d('#fff3bb', left - 4, y - thick, long + 8, 1)
  b.d('#9f6550', left - 4, y - 4, long + 8, 1)
}

/** The little window over a tooth: a lamp that burns when it has found its letter. */
export function socket(b, x, y, on) {
  b.disk(ink, x, y, 5, 5)
  b.disk(on ? '#ffcc87' : '#3b2440', x, y, 4, 4)
  if (on) b.disk('#fff3bb', x, y, 3, 2)
  else b.d('#9f6550', x - 2, y - 2, 2, 1)
}

const shapes = new Map()
function shapeOf(long, height) {
  const name = height + long
  if (!shapes.has(name))
    shapes.set(
      name,
      still(26, long + 1, (b, w, h) => {
        b.d(ink, 0, 0, w, h - 3)
        b.d(ink, 2, h - 3, w - 4, 3)
        b.d('#605878', 1, 0, w - 2, h - 4)
        b.d('#605878', 3, h - 4, w - 6, 3)
        b.d('#7d7497', 1, 0, w - 8, h - 5)
        b.d('#a9a2c0', 1, 0, 4, h - 5)
        b.d('#c9c8dc', 1, 0, 1, h - 5)
        // Two flutes, and the wear at the end of it.
        for (const u of [9, 16]) if (h > 24) b.d('#4a4668', u, 4, 1, h - 14)
        b.d('#fff3d6', 4, h - 3, w - 8, 1)
        for (let v = 7; v < h - 8; v += 11) b.d('#605878', 5 + ((v * 7) % 12), v, 2, 1)
        // One of them is hollow, as round as what it is meant for.
        if (height === 'dot') {
          b.disk(ink, w / 2, h - 7, 9, 9)
          b.ctx.clearRect(w / 2 - 7, h - 13, 14, 13)
          b.ctx.clearRect(w / 2 - 5, h - 15, 10, 2)
          b.d('#fff3d6', w / 2 - 5, h - 17, 10, 1)
        }
      }),
    )
  return shapes.get(name)
}
export const tooth = (b, x, y, long, height) => shapeOf(long, height)(b.ctx, x, y + long)

function cap(b, x, y, wide, high, press) {
  const top = y - high + press
  b.d(ink, x - wide / 2 - 1, y - 7, wide + 2, 8)
  b.d('#605878', x - wide / 2, y - 6, wide, 6)
  b.d(ink, x - wide / 2 + 1, top - 1, wide - 2, high - press)
  b.d('#a9a2c0', x - wide / 2 + 2, top, wide - 4, high - press - 3)
  b.d('#fff3d6', x - wide / 2 + 3, top, wide - 6, high - press - 8)
  b.d('#ffffff', x - wide / 2 + 3, top, wide - 6, 1)
  return top
}

/** A key as large as a stool. The one that writes shows on its little screen what it would write. */
export function paintKey(b, it, { press, word }) {
  const [x, y] = [R(it.x), R(it.y)]
  if (it.does === 'back') {
    const top = cap(b, x, y, it.w, it.h, press)
    b.d(ink, x - 5, top + 8, 12, 3)
    for (let n = 0; n < 5; n++) b.d(ink, x - 9 + n, top + 9 - n, 1, 2 * n + 1)
    return
  }
  const long = Math.max(40, word.length * 9 + 12)
  b.d(ink, x - 2, y - 62, 5, 56)
  b.d('#605878', x - 1, y - 62, 3, 56)
  b.d(ink, x - long / 2 - 1, y - 84, long + 2, 25)
  b.d('#a9bfd6', x - long / 2, y - 83, long, 23)
  b.d('#e4f0f5', x - long / 2 + 1, y - 82, long - 2, 20)
  spelled(b, word, x - (word.length * 9) / 2, y - 64)
  const top = cap(b, x, y, it.w, it.h, press)
  write(b, signs.enter, x, top + 6, { color: ink, align: 'center', font: 'plain' })
}
