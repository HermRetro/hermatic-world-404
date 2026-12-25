import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { square } from '../../kit/parts/squares/square.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { little } from '../look/flags.js'

// Secret 1. The bunks begin one step too high, because the front of the step below them has run off and hides
// behind the crates. On the uppermost bunk somebody sleeps who has a flag of his own.
const step = still(26, 20, (b, w, h) => {
  b.d(ink, 0, 0, w, h)
  b.d('#6d3945', 1, 1, w - 2, h - 1)
  b.d('#9f514b', 1, 1, 3, h - 1)
  b.d('#ed965b', 1, 1, w - 2, 1)
  b.d(ink, 4, 3, 18, 17)
  for (const [u, v] of [
    [2, 5],
    [2, 15],
    [23, 5],
    [23, 15],
  ])
    b.d('#ffcc87', u, v, 1, 1)
})
const carcass = { layer: -5, paint: (it, b) => step(b.ctx, it.x, it.y) }

const cot = still(34, 20, (b, w, h) => {
  const board = (x, y, wide, tall, tone, lit) => {
    b.d(ink, x - 1, y - 1, wide + 2, tall + 2)
    b.d(tone, x, y, wide, tall)
    b.d(lit, x, y, wide, 1)
  }
  board(3, 5, 3, h - 6, '#9f514b', '#ffcc87')
  board(28, 9, 3, h - 10, '#9f514b', '#ffcc87')
  board(5, h - 7, 24, 3, '#6d3945', '#c57351')
  board(6, h - 11, 7, 4, '#ead9b4', '#fff3bb')
})

// Under the blanket lies a small one. It opens one eye, pulls the blanket up and sleeps on.
function bed(b, x, y, u) {
  cot(b.ctx, x, y)
  const woken = u > 0 && u < 0.75
  const up = woken ? Math.min(3, Math.round(u * 12)) : 0
  b.disk(ink, x - 7, y - 13 - up, 5, 4)
  b.disk('#26305a', x - 7, y - 13 - up, 4, 3)
  b.d('#ead9b4', x - 9, y - 14 - up, 5, 4)
  b.d(ink, x - 7, y - 13 - up, woken ? 1 : 2, 1)
  b.d('#e17c50', x - 11, y - 12 - up, 3, 2)
  b.d(ink, x - 4, y - 13 - up, 17, 8 + up)
  b.d('#b5533f', x - 3, y - 12 - up, 15, 6 + up)
  for (const v of [0, 4]) b.d('#ffcc87', x + 1 + v, y - 12 - up, 1, 6 + up)
}
const sleeper = toy({
  id: 'cot',
  w: 34,
  h: 26,
  word: prompts.look,
  lasts: 2.4,
  does: (it, w) => void w.noise('puffin', it.x, it.y, { soft: true, pitch: 1.4 }),
  paint(b, x, y, u, it, t) {
    b.d(ink, x + 12, y - 33, 3, 24)
    b.d('#d48a59', x + 13, y - 32, 1, 23)
    little(b, 'she', x + 14, y - 32, 1, t * 0.4)
    bed(b, x, y, u)
  },
})

export const row = [
  at(53, 36, square({ art: 'harbour-1', roam: 16, dx: 6 })),
  at(44, 36, { kind: carcass, w: 26, h: 20, free: true, dx: 4 }),
  at(44, 36, hole({ art: 'harbour-1', solid: true, view: 'dusk', dx: 4 })),
  at(48, 26, sleeper),
]
