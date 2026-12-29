import * as art from '../../kit/parts/rides/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { book } from '../../kit/parts/notes/book.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach, cream } from '../../../art/brush.js'
import { prompts } from '../../words.js'
import { prints } from '../texts.js'

// The hut on the peak over Echo Lake. Only whoever leaves the cart comes here; a tap of Down is the way out, onto the
// road below.
const R = Math.round
const at = { x: 5060, y: 269 }
const half = 38
const { wood, iron } = art

const cabin = {
  layer: -2,
  // She may drop through the boards.
  box: ({ x, y }) => ({ left: x - half, right: x + half, top: y, bottom: y + 4, ledge: true }),
  step(it, w) {
    if (w.hero.ground === it) done(w, it)
  },
  light: ({ x, y }) => ({ x: x + 8, y: y - 26, radius: 80 }),
  paint({ x, y }, b) {
    // The inner posts sit on the crown of the arch. The outer pair are
    // bolted into the shoulders, clear of the crystals on either side.
    for (const side of [-1, 1]) {
      const outer = x + side * 32
      const inner = x + side * 14
      b.line(ink, outer - 1, y + 32, inner - 1, y + 7, 4)
      b.line(wood.face, outer, y + 32, inner, y + 7, 2)
      for (const [u, foot] of [
        [outer, y + 44],
        [inner, y + 20],
      ]) {
        art.beam(b, u, y + 4, foot, 5)
        b.rock(u, foot + 6, 9, 8, [ink, '#222944', '#374575', '#7688b2'])
        b.d(ink, u - 4, foot - 6, 9, 5)
        b.d(iron.face, u - 3, foot - 5, 7, 3)
        b.d(iron.light, u - 2, foot - 5, 2, 2)
      }
    }
    b.d(ink, x - 27, y - 45, 54, 46)
    b.d(wood.dark, x - 26, y - 44, 52, 44)
    for (let v = 6; v < 44; v += 7) {
      b.d(wood.deep, x - 26, y - v, 52, 1)
      b.d(wood.face, x - 26, y - v + 1, 52, 1)
    }
    for (let i = 0; i < 17; i++) {
      const wide = 10 + i * 3
      b.d(ink, x - wide / 2 - 5, y - 60 + i, wide + 10)
      b.d(i % 4 === 3 ? '#3a4a78' : '#53659a', x - wide / 2 - 4, y - 60 + i, wide + 8)
    }
    b.d('#8fa3d0', x - 8, y - 60, 16, 1)
    // The window, with somebody's lamp in it.
    b.d(ink, x + 1, y - 34, 16, 15)
    b.d('#ed965b', x + 2, y - 33, 14, 13)
    b.d(peach, x + 4, y - 31, 6, 7)
    b.d(ink, x + 8, y - 33, 1, 13)
    emit(b.ctx, x + 8, y - 26, 80, undefined, 1)
    // A nail, and round it the shape of a cap that hung there for years.
    for (const [u, v, wide] of [
      [-11, 40, 6],
      [-13, 39, 10],
      [-14, 38, 12],
      [-14, 37, 12],
      [-14, 36, 12],
      [-16, 35, 16],
      [-17, 34, 18],
    ])
      b.d('#c57351', x + u, y - v, wide)
    b.d(iron.light, x - 9, y - 41, 2, 3)
    art.boards(b, x - half, y, 2 * half, 5)
  },
}

const kettle = {
  touchedBy:{bobbin:true,umbrella:true},
  layer: 1,
  sign: { x: 0, y: -12 },
  prompt: () => prompts.touch,
  use(it, w) {
    it.hot = w.time
    w.noise('kettle', it.x, it.y - 8)
    return 'operate'
  },
  paint(it, b, w, t) {
    const { x, y } = it
    b.d(ink, x - 7, y - 8, 14, 9)
    b.d(iron.dark, x - 6, y - 7, 12, 7)
    b.d('#ed965b', x - 3, y - 5, 6, 3)
    b.d(peach, x - 2, y - 4, 4, 1)
    b.disk(ink, x, y - 13, 6, 5)
    b.disk('#a45658', x, y - 13, 5, 4)
    b.d('#d97a63', x - 3, y - 16, 5, 1)
    b.line(ink, x + 5, y - 13, x + 9, y - 17, 2)
    b.d(ink, x - 3, y - 20, 7, 1)
    const steams = w.time - (it.hot ?? -9) < 3 ? 6 : 2
    for (let i = 0; i < steams; i++) {
      const rise = w.reduced ? 4 + i * 3 : (t * 8 + i * 4) % 18
      b.d(cream, R(x + 10 + Math.sin(rise * 0.5 + i)), R(y - 18 - rise), 1, 2)
    }
  },
}

export const hut = [
  { kind: cabin, id: 'hut', ...at, w: 2 * half, h: 64, free: true },
  { kind: kettle, id: 'kettle', x: at.x + 30, y: at.y, w: 16, h: 22, free: true },
  {
    ...book({
      id: 'road/guests',
      leaves: [{ text: prints.guestBook.join('\n') }],
      on: 'lectern',
      cover: 'teal',
    }),
    x: at.x - 27,
    y: at.y,
    free: true,
  },
]
