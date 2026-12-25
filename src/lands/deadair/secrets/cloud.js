import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'
import { relic } from '../parts/relic.js'

// Cloud nine, on top of the bank of the Weather. The one who points at it says that he is never up there. There is
// a deckchair in his size, and somebody has gone on putting ice into the lemonade.
const page = 'now'
const stripes = ['#cf554a', '#fff5d9']

const awning = still(84, 74, ({ d }) => {
  for (const x of [6, 74]) {
    d(ink, x, 12, 5, 62)
    d('#c98a5b', x + 1, 12, 3, 61)
    d('#ffdc92', x + 1, 12, 1, 61)
  }
  // Steep enough for the rain he orders, with a scalloped edge.
  for (let n = 0; n < 10; n++) d(ink, 9 - n, 2 + n, 66 + 2 * n, 2)
  for (let n = 0; n < 10; n++) {
    const [left, wide] = [10 - n, 64 + 2 * n]
    for (let u = 0; u < 12; u++) d(stripes[u % 2], left + Math.round((u * wide) / 12), 3 + n, 7, 1)
  }
  d(ink, 9, 1, 66, 1)
  for (let u = 0; u < 12; u++) {
    d(ink, u * 7, 12, 8, 6)
    d(stripes[u % 2], u * 7, 12, 7, 4)
    d(stripes[u % 2], u * 7 + 1, 16, 5, 1)
  }
})
const roof = {
  kind: {
    layer: -4,
    paint: (it, b) => void awning(b.ctx, it.x, it.y),
  },
  id: 'awning',
  w: 84,
  h: 74,
  clears: 56,
  page,
}

const deckchair = relic({
  id: 'deckchair',
  w: 30,
  h: 26,
  layer: -2,
  page,
  word: prompts.touch,
  lasts: 1.8,
  // Nobody knows how these are put up. It lies down flat, thinks about it, and stands again.
  does: (it, w) => void w.noise('clack', it.x, it.y - 8),
  paint(b, x, y, u) {
    const flat = Math.sin(Math.min(1, u * 1.25) * Math.PI)
    const down = Math.round(20 * Math.min(1, flat * 1.6))
    const top = y - 26 + down
    b.line(ink, x - 14, y - 2, x + 11, top, 4)
    b.line('#c98a5b', x - 14, y - 2, x + 11, top, 2)
    b.line(ink, x + 13, y - 2, x - 4, y - 14 + Math.round(down * 0.6), 4)
    b.line('#ffdc92', x + 13, y - 2, x - 4, y - 14 + Math.round(down * 0.6), 2)
    for (let n = 0; n < 5; n++)
      b.line(stripes[n % 2], x - 8 + n, y - 5 - n, x + 8 + n, top + 4 + (n >> 1), 2)
  },
})

const lemonade = relic({
  id: 'lemonade',
  w: 14,
  h: 28,
  layer: -1,
  page,
  word: prompts.take,
  lasts: 2.4,
  opens: 40,
  does(it, w) {
    w.noise('sip', it.x, it.y - 20)
    w.set(it.land, 'cloud-nine', true)
  },
  paint(b, x, y, u) {
    b.d(ink, x - 7, y - 15, 15, 3)
    b.d('#ffdc92', x - 6, y - 14, 13, 1)
    for (const v of [-5, 4]) b.d(ink, x + v, y - 13, 2, 13)
    // It is full again before one has quite put it down.
    const drunk = u ? Math.round(6 * Math.sin(Math.min(1, u * 1.1) * Math.PI)) : 0
    b.d(ink, x - 5, y - 27, 10, 13)
    b.d('#cfe6e2', x - 4, y - 26, 8, 11)
    b.d('#f3bd6b', x - 4, y - 24 + drunk, 8, 9 - drunk)
    b.d('#fff3bb', x - 3, y - 24 + drunk, 3, 2)
    b.line('#cf554a', x + 1, y - 18, x + 5, y - 32, 1)
    if (u && !b.snowy) emit(b.ctx, x, y - 20, 26, '#fff3bb', 0.4)
  },
})

export const cloudNine = [at(97, 45, roof), at(96, 45, deckchair), at(99, 45, lemonade)]
