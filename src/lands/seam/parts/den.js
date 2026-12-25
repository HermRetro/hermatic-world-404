import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { ink } from '../look/tones.js'
import { wet } from './line.js'
import { bubbles } from '../toys/draw.js'
import { drawFish } from './shoal.js'

// A hole of one square with somebody in it, who looks out. A fish that wants a small room moves in, and whoever
// lived there has to move out.
const R = Math.round

// So long it keeps its eyes shut after somebody has knocked.
const hiding = 1.6

const kind = {
  layer: 1,
  start(it) {
    it.knocked = -9
  },
  den(it, w) {
    done(w, it)
    w.call('pop', it.x, it.y - 8, it, 200)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    // The rim is worn round and pale by going in and out.
    b.d('#4f7f8c', x - 9, y - 18, 17, 2)
    b.d('#4f7f8c', x - 9, y + 1, 17, 1)
    b.d('#7fb3b0', x - 8, y - 18, 11, 1)
    if (w.kept(it)) return
    emit(b.ctx, x - 4, y - 8, 24, 0xffcc87, 0.6)
    // A back full of books, square as a book case, and two eyes that follow her.
    b.d(ink, x - 7, y - 15, 16, 15)
    const spines = ['#9f514b', '#8a7a52', '#4d6a5c', '#c57351', '#694459']
    for (const [n, tone] of spines.entries()) {
      b.d(tone, x - 6 + n * 3, y - 14 + (n % 2), 2, 13 - (n % 2))
      b.d('#d6a066', x - 6 + n * 3, y - 6, 2, 1)
    }
    const shut = w.time - it.knocked < hiding || (!w.reduced && (t + 1) % 4.3 < 0.16)
    const look = Math.sign(w.hero.x - x)
    for (const u of [-5, 1]) {
      b.d('#fff3bb', x + u, y - 11, 4, shut ? 1 : 4)
      if (!shut) b.d(ink, x + u + (look > 0 ? 2 : 0), y - 10, 2, 2)
    }
  },
  over(it, b, w) {
    // The new one looks out of it for good, whatever became of the book.
    if (!w.kept(it) || w.awake.some((one) => one.den === it)) return
    drawFish(b.ctx, 'hermits', it.x, it.y - 3, -1)
  },
}
/** Sets `sets` once a fish has moved in. Its square is the hole itself. */
export const den = (options) => ({ kind, w: 16, h: 16, page: wet, free: true, ...options })

// The knocking is a thing of its own, or whoever tries everything would take it for what lets a fish move in.
const knocker = {
  reach: 14,
  prompt: () => 'Knock',
  use(it, w) {
    const home = it.land.things.find((one) => one.kind.den)
    home.knocked = w.time
    w.noise('knock', it.x, it.y - 8, { soft: true })
    bubbles(w, it.x - 8, it.y - 9, { count: 5 })
    return 'operate'
  },
}
/** Goes on the square of the den. */
export const knocking = (options) => ({
  kind: knocker,
  id: 'knocking',
  w: 16,
  h: 16,
  page: wet,
  free: true,
  ...options,
})
