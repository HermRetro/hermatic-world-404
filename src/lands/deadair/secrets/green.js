import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { odd } from '../../kit/parts/finds/odd.js'
import { load } from '../../kit/parts/loads/load.js'
import { decor } from '../../kit/paint/decor.js'
import { odds } from '../../odds.js'
import { prompts } from '../../words.js'
import { belongs } from '../parts/belongs.js'
import { relic } from '../parts/relic.js'

// The green room of the Quiz. It lies behind the curtain, and the curtain has no door: whoever wants to get in has to
// be there before the Quiz begins, in the hide of the one who films Nature. What one sees of it from the hall is a
// slit with light in it, through which somebody goes on passing sandwiches.
const page = 'quiz'
const R = Math.round
const bread = ['#c57351', '#ffdc92', '#fff5d9']

function slice(d, x, y) {
  d(ink, x - 7, y - 7, 14, 7)
  d(bread[1], x - 6, y - 6, 12, 2)
  d('#6aa36f', x - 6, y - 4, 12, 1)
  d('#cf6a5a', x - 5, y - 3, 10, 1)
  d(bread[2], x - 6, y - 2, 12, 1)
  d(bread[0], x + 4, y - 6, 2, 5)
}

/** A sandwich to take along. Starlings think of nothing else while there is one under them. */
const sandwich = belongs(
  {
    ...load({ name: 'sandwich', w: 14, h: 7, weight: 0.1, paint: ({ d }) => slice(d, 7, 7) }),
    id: 'sandwich',
    clears: 12,
  },
  { from: 4 },
)

const board = decor({
  w: 60,
  h: 26,
  layer: -2,
  paint({ d }) {
    for (const x of [6, 49]) {
      d(ink, x - 1, 8, 5, 18)
      d('#8d4a4c', x, 8, 3, 17)
    }
    d(ink, 0, 4, 60, 7)
    d('#fff5d9', 1, 5, 58, 4)
    for (let x = 2; x < 57; x += 5) d('#c9a9b8', x, 9, 3, 1)
    // A plate with the rest of them.
    d(ink, 8, 2, 24, 3)
    d('#d9d3e6', 9, 3, 22, 1)
  },
})
const table = {
  kind: {
    ...board,
    box: (it) => ({ left: it.x - 29, right: it.x + 29, top: it.y - 22, bottom: it.y - 16, ledge: true }),
    paint(it, b, w, t) {
      board.paint(it, b, w, t)
      const [x, y] = [R(it.x) - 10, R(it.y) - 23]
      for (const [u, v] of [
        [-6, 0],
        [7, 0],
        [0, -6],
      ])
        slice(b.d, x + u, y + v)
      emit(b.ctx, it.x, it.y - 40, 90, '#ffcc87', 0.5)
    },
    light: (it) => ({ x: it.x, y: it.y - 40, radius: 80 }),
  },
  id: 'green-table',
  w: 60,
  h: 40,
  clears: 62,
  page,
}

// Four of them on four hooks: a top hat, a bowler, a straw one and a flat cap. Whoever touches the rail sees all four
// bow, one after the other.
const hats = [
  ({ d }, x, y) => {
    d(ink, x - 6, y - 14, 12, 13)
    d('#3a3656', x - 5, y - 13, 10, 11)
    d('#a45658', x - 5, y - 5, 10, 2)
    d(ink, x - 9, y - 2, 18, 3)
    d('#605878', x - 8, y - 2, 16, 1)
  },
  ({ d, disk }, x, y) => {
    disk(ink, x, y - 4, 7, 6)
    disk('#694459', x, y - 4, 6, 5)
    d(ink, x - 9, y - 1, 18, 3)
    d('#9f514b', x - 8, y - 1, 16, 1)
  },
  ({ d }, x, y) => {
    d(ink, x - 6, y - 8, 12, 8)
    d('#f3bd6b', x - 5, y - 7, 10, 6)
    d('#cf554a', x - 5, y - 3, 10, 2)
    d(ink, x - 10, y - 1, 20, 3)
    d('#ffdc92', x - 9, y, 18, 1)
  },
  ({ d, disk }, x, y) => {
    disk(ink, x, y - 2, 8, 4)
    disk('#5fb3a5', x, y - 2, 7, 3)
    d(ink, x + 2, y, 10, 3)
    d('#2f7f97', x + 3, y, 8, 1)
  },
]
/** One of the four hats, its brim at `x`, `y`; `who` 0 to 3. */
export const hat = (b, who, x, y) => hats[who](b, x, y)

export const rail = (more) =>
  relic({
    w: 74,
    h: 40,
    layer: -3,
    word: prompts.touch,
    lasts: 1.6,
    opens: 50,
    does: (it, w) => void w.noise('cloth', it.x, it.y - 44, { soft: true }),
    paint(b, x, y, u) {
      b.d(ink, x - 37, y - 58, 74, 4)
      b.d('#c98a5b', x - 36, y - 57, 72, 1)
      for (const n of hats.keys()) {
        const v = Math.max(0, Math.min(1, u * 2.6 - n * 0.4))
        const bow = R(6 * Math.sin(v * Math.PI))
        const at = x - 27 + n * 18
        b.d(ink, at, y - 55, 2, 5 + bow)
        hat(b, n, at, y - 38 + bow)
      }
    },
    ...more,
  })

// Light through the curtain, and now and then a sandwich on its way from the left to the right.
const round = 9
const slit = {
  kind: {
    layer: 3,
    paint(it, { d, ctx }, w, t) {
      const [x, y] = [R(it.x), R(it.y)]
      d(ink, x - 4, y - 34, 9, 34)
      d('#8d4a4c', x - 3, y - 33, 7, 33)
      d('#ffcc87', x - 2, y - 32, 5, 32)
      d('#fff3bb', x - 1, y - 32, 2, 32)
      const u = (w.reduced ? 0.12 : (t % round) / round) * 4
      if (u > 1) return
      ctx.save()
      ctx.beginPath()
      ctx.rect(x - 3, y - 33, 7, 33)
      ctx.clip()
      const at = x - 14 + R(28 * u)
      d('#6d3f45', at - 13, y - 17, 10, 3)
      slice(d, at, y - 15)
      ctx.restore()
    },
  },
  id: 'slit',
  w: 9,
  h: 34,
  clears: 18,
  page,
}

export const greenRoom = [
  // All of it to the right of the set, whose knob is the way out.
  at(53, 75, { ...table, dx: 12 }),
  at(54, 75, { ...sandwich, dx: 20, dy: -22, free: true }),
  at(50, 75, rail({ id: 'hats', page, dx: 53, bright: true })),
  at(52, 75, odd({ ...odds.deadair, page, dx: 8 })),
  at(58, 73, { ...slit, dx: -12 }),
]
