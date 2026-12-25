import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'
import { plank } from '../furniture/set.js'
import { pieceAt } from '../line.js'

// The pantry behind the sideboard. The dinner for everybody has been ready for years and is still warm.
const R = Math.round

/** Before the low door: whoever walks into it is through. */
export const sideboard = still(66, 48, ({ d, disk }, w, h) => {
  plank(d, ink, 2, h - 34, w - 4, 4, ['#ffcc87', '#a85c50'])
  plank(d, ink, 5, h - 29, w - 10, 26, ['#7c4650', '#5c344a'])
  for (const x of [9, 36]) {
    d(ink, x, h - 25, 22, 19)
    d('#6d3f48', x + 1, h - 24, 20, 17)
    d('#a85c50', x + 1, h - 24, 20, 1)
    d('#ffcc87', x + 17, h - 16, 2, 3)
  }
  for (const x of [5, w - 10]) d(ink, x, h - 4, 5, 4)
  // A tureen that nobody has ever seen open, and a pile of napkins.
  disk(ink, 20, h - 40, 11, 6)
  disk('#c9b8c0', 20, h - 40, 10, 5)
  d(ink, 9, h - 41, 23, 1)
  d('#ffcc87', 18, h - 48, 4, 3)
  for (let n = 0; n < 4; n++) d(n % 2 ? '#c9b8c0' : cream, 42, h - 36 - n * 2, 14, 2)
})

const eaten = (it, w) => !!w.on(it.land, 'arrival')
const covers = 11

const table = still(92, 30, ({ d }, w, h) => {
  plank(d, ink, 1, h - 20, w - 2, 4, ['#ffcc87', '#a85c50'])
  for (let x = 2; x < w - 2; x++)
    d(x % 9 < 3 ? '#c9b8c0' : '#e8dce0', x, h - 17, 1, 7 + R(2 * Math.sin(x * 0.5)))
  for (const x of [6, w - 11]) d('#7c4650', x, h - 9, 5, 9)
})

/** Eleven places in one row, and a very small one is laid for the snail. */
export const dinner = {
  layer: -1,
  reach: 30,
  start: (it) => (it.lid = 9),
  prompt: (it) => (it.lid > 2 ? prompts.lift : null),
  use(it, w, h) {
    it.lid = 0
    it.which = Math.max(0, Math.min(covers - 1, Math.floor((h.x - it.x + 44) / 8)))
    w.noise(eaten(it, w) ? 'spoon' : 'kettle', it.x, it.y - 24, { soft: true })
    if (!eaten(it, w) && !w.reduced)
      w.puff({
        x: it.x - 40 + it.which * 8,
        y: it.y - 26,
        vy: -26,
        count: 7,
        colors: ['#e8dce0', '#c9a0a8'],
      })
    return 'operate'
  },
  step(it, w, dt) {
    it.lid += dt
    const h = w.hero
    if (!it.seen && Math.abs(h.x - it.x) < 60 && Math.abs(h.y - it.y) < 40) {
      it.seen = true
      w.set(it.land, 'pantry', true, true)
    }
  },
  paint(it, b, w, t) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    table(b.ctx, x, y)
    const done = eaten(it, w)
    for (let n = 0; n < covers; n++) {
      const u = x - 41 + n * 8
      const up = n === it.which && it.lid < 1.6 ? R(9 * Math.sin((it.lid / 1.6) * Math.PI)) : 0
      d(ink, u - 1, y - 23, 8, 3)
      d(cream, u, y - 23, 6, 2)
      if (done) {
        // The spoon is still in it. One bowl has had the skin.
        d('#8993ae', u + 4, y - 27, 1, 5)
        if (n === 4) d('#a5743c', u + 1, y - 23, 3, 1)
        continue
      }
      disk(ink, u + 3, y - 25 - up, 3, 3)
      disk(n % 2 ? '#a9b4c4' : '#c9d3e0', u + 3, y - 25 - up, 2, 2)
      d('#ffcc87', u + 2, y - 29 - up, 2, 1)
      if (w.reduced || (n + Math.floor(t * 1.2)) % 4) continue
      d('#c9a0a8', u + 3 + R(Math.sin(t * 2 + n)), y - 33 - up, 1, 3)
    }
    emit(b.ctx, x, y - 40, 74, 0xffb060, 0.9)
  },
}

/** In the glass of the Tunnel there is a low door where today a sideboard stands. Its square is under a window. */
export const mirrored = {
  layer: -3,
  paint(it, b) {
    if (pieceAt(it.land, it.x)?.letter !== 't') return
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 11, y - 34, 22, 34)
    d('#7c4650', x - 10, y - 33, 20, 33)
    d('#ffcc87', x - 7, y - 30, 14, 30)
    d('#ed965b', x - 7, y - 30, 14, 3)
    d('#7c4650', x - 2, y - 30, 9, 30)
    d('#a85c50', x - 2, y - 30, 1, 30)
    d(peach, x, y - 15, 2, 2)
    emit(b.ctx, x - 4, y - 14, 26, 0xffb060, 0.7)
  },
}
