import { cream, ink, peach } from '../../../art/brush.js'
import { sheet } from '../country/sheet.js'
import { standing } from '../line.js'
import { toward } from '../../kit/numbers.js'

// The keeper of the Crossing lifts his lamp to every carriage. Nobody relieves him. Whenever she comes back he
// has settled in a little more: a chair, a table, a dog, a wall and in the end a house, and he waves out of it.
const size = 16
const place = 374
const floor = 33
const [wide, high] = [120, 74]
const R = Math.round
const stages = [3, 5, 7, 9, 12]
/** How far he has got: 0 he stands there, 5 he has a house. */
const settled = (land, w) => stages.filter((from) => w.visits(land.id) >= from).length

export function stepKeeper(land, w, dt, it) {
  // Halfway between two carriages the lamp comes down for a moment.
  const from = (((land.state.line?.phi ?? 0) % 640) + 640) % 640
  const greets = standing(land) || Math.abs(from - 300) < 200
  it.lamp = toward(it.lamp ?? 0, greets ? 1 : 0, dt * 1.8)
}

// Everything he has collected, in the middle of the foot of a sheet.
const has = [0, 1, 2, 3, 4, 5].map((n) =>
  sheet(wide, high, ({ d, disk }) => {
    const [x, y] = [wide / 2, high]
    if (n >= 4) {
      d(ink, x - 40, y - 52, 82, 52)
      for (let v = 0; v < 50; v += 5)
        for (let u = 0; u < 80; u += 10)
          d((u + v) % 3 ? '#7a4260' : '#6d3945', x - 39 + u + (v % 2 ? 4 : 0), y - 51 + v, 9, 4)
      d(ink, x - 46, y, 1, 1)
    }
    if (n >= 5) {
      for (let v = 0; v < 18; v++)
        d(v ? '#303a63' : '#8993ae', x - 48 + v * 2, y - 52 - v, 98 - v * 4, 1)
      d(ink, x - 33, y - 44, 24, 24)
      d(peach, x - 32, y - 43, 22, 22)
      d('#7a4260', x - 22, y - 43, 2, 22)
      d('#7a4260', x - 32, y - 33, 22, 2)
      d('#ffcc87', x - 35, y - 20, 28, 2)
      d(ink, x + 24, y - 72, 8, 14)
    }
    if (n >= 1 && n < 5) {
      d(ink, x + 7, y - 24, 3, 24)
      d(ink, x - 5, y - 12, 14, 3)
      d(ink, x - 5, y - 10, 2, 10)
      d('#a85c50', x + 8, y - 23, 1, 14)
      d('#a85c50', x - 4, y - 12, 12, 1)
    }
    if (n >= 2) {
      d(ink, x + 15, y - 17, 24, 4)
      d('#d4825f', x + 16, y - 17, 22, 1)
      for (const u of [17, 34]) d(ink, x + u, y - 14, 3, 14)
      // A pot and a cup.
      disk('#8993ae', x + 23, y - 21, 4, 3)
      d(cream, x + 31, y - 20, 4, 3)
    }
    if (n >= 3) {
      disk(ink, x - 26, y - 6, 8, 5)
      disk('#c9b8c0', x - 26, y - 6, 7, 4)
      disk(ink, x - 34, y - 11, 5, 4)
      disk('#c9b8c0', x - 34, y - 11, 4, 3)
      d('#7a4260', x - 33, y - 13, 3, 5)
      d(ink, x - 38, y - 11, 2, 1)
    }
  }),
)

function lantern({ d, disk, ctx }, x, y) {
  const before = ctx.globalAlpha
  ctx.globalAlpha = before * 0.16
  disk(peach, x, y + 4, 15)
  disk(peach, x, y + 4, 9)
  ctx.globalAlpha = before
  d(ink, x - 3, y - 1, 7, 10)
  d(peach, x - 2, y + 1, 5, 6)
  d(cream, x - 1, y + 2, 3, 4)
  d('#a45658', x - 2, y, 5, 1)
}

export function keeper(b, left, top, { land, w }) {
  const { d } = b
  const { lamp = 0 } = land.state.folk.keeper ?? {}
  const [x, y] = [left + place, top + floor * size]
  const stage = settled(land, w)
  has[stage].flat(b.ctx, x - wide / 2, y - high)
  if (stage === 5) {
    // Out of the window of his house: half of him, and the lamp.
    d(ink, x - 27, y - 36, 12, 16)
    d('#41234b', x - 26, y - 30, 10, 9)
    d('#d9a98c', x - 24, y - 36, 6, 6)
    d('#303a63', x - 26, y - 39, 10, 4)
    d(ink, x - 15, y - 28 - R(8 * lamp), 4, 4 + R(8 * lamp))
    lantern(b, x - 13, y - 30 - R(12 * lamp))
    return
  }
  const down = stage ? 9 : 0
  const head = y - 42 + down
  // A coat that has seen every train there is.
  if (!stage) for (const u of [-4, 1]) d(ink, x + u, y - 10, 4, 10)
  else {
    d(ink, x - 13, y - 12, 12, 4)
    d(ink, x - 13, y - 12, 4, 12)
  }
  d(ink, x - 6, head + 10, 13, 24)
  d('#41234b', x - 5, head + 11, 11, 22)
  d('#cc4a50', x - 5, head + 11, 1, 22)
  for (const v of [14, 19, 24]) d(peach, x - 1, head + v, 1, 1)
  d(ink, x - 4, head + 1, 9, 10)
  d('#d9a98c', x - 3, head + 3, 7, 7)
  d('#c9b8c0', x - 3, head + 7, 7, 4)
  d(ink, x - 2, head + 5, 1, 1)
  d('#303a63', x - 5, head - 1, 11, 4)
  d('#cc4a50', x - 5, head + 2, 11, 1)
  // The arm with the lamp, from his knee to over his head.
  const hand = head + R(26 - 28 * lamp)
  b.line(ink, x - 5, head + 13, x - 14, hand + 1, 4)
  b.line('#5a3158', x - 5, head + 13, x - 14, hand + 1, 2)
  lantern(b, x - 14, hand + 2)
}
