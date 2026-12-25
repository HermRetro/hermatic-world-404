import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { drawn } from '../../kit/text/pages.js'
import { note } from '../../kit/parts/notes/note.js'
import { ring } from '../../kit/parts/sockets/ring.js'
import { at } from '../../kit/place.js'
import { boards, iron, lying, reed, standing } from '../furniture/wood.js'
import drawings from '../drawings.js'
import { papers } from '../texts.js'

// The boards of the high channel end over the hall of the frogs and go on twelve squares further east. The sack
// crane that used to reach across still stands there, with a ring at its end. On the other side somebody has put
// up a box for birds, and a bird has answered.
const { birdBox: letter } = drawn(papers, drawings)
const [mast, arm] = [98, 92]

const crane = still(arm + 60, mast + 14, (b, w, h) => {
  const x = 26
  standing(b, x - 4, h - mast, mast, 8)
  for (const v of [30, 58, 84]) b.d(iron[3], x - 6, h - v, 12, 2)
  b.d(ink, x - 12, h - 6, 24, 6)
  lying(b, x - 11, h - 5, 22, 4)
  // Held by a stay to the back and by a strut below.
  b.line(ink, x - 2, h - mast + 1, x - 20, h - 4, 3)
  b.line(boards.dark, x - 2, h - mast + 1, x - 20, h - 4, 1)
  for (let n = 0; n < 34; n++) b.d(ink, x + n, h - mast + 40 - n, 6, 4)
  for (let n = 0; n < 34; n++) b.d(boards.body, x + n, h - mast + 41 - n, 5, 2)
  lying(b, x - 14, h - mast, arm + 22, 6)
  b.line(iron[2], x, h - mast - 11, x + arm - 8, h - mast, 1)
  b.line(iron[2], x, h - mast - 11, x - 13, h - mast, 1)
  standing(b, x - 2, h - mast - 12, 12, 4)
})
const kind = {
  layer: -1,
  paint: (it, b) => crane(b.ctx, it.x + (arm + 60) / 2 - 26, it.y),
}

const box = still(34, 62, (b, w, h) => {
  const x = w / 2
  standing(b, x - 2, h - 32, 32, 5)
  b.d(ink, x - 11, h - 54, 22, 24)
  b.d(boards.body, x - 10, h - 52, 20, 21)
  b.d(boards.face, x - 10, h - 52, 8, 21)
  for (let v = 0; v < 6; v++) {
    b.d(ink, x - 4 - v * 2.2, h - 61 + v, 8 + v * 4.4, 2)
    b.d(v % 2 ? reed[4] : reed[3], x - 3 - v * 2.2, h - 61 + v, 6 + v * 4.4, 1)
  }
  b.disk(ink, x, h - 44, 4)
  b.d(ink, x - 1, h - 37, 3, 6)
  b.d(boards.light, x - 3, h - 32, 7, 1)
})

const boxKind = { layer: -1, paint: (it, b) => box(b.ctx, it.x, it.y) }

export const highChannel = [
  at(299, 20, { id: 'crane', kind, w: 16, h: mast }),
  at(304, 20, ring({ id: 'crane-ring', on: 'crane', dx: arm - 4, dy: 6 - mast })),
  at(330, 20, { id: 'bird-post', kind: boxKind, w: 24, h: 60 }),
  at(330, 20, note({ id: 'bird-box', leaves: letter, look: 'torn', lies: 'pinned' })),
]
