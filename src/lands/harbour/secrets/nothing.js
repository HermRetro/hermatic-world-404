import { ink } from '../../../art/brush.js'
import { toward } from '../../kit/numbers.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { tunes } from '../../kit/tunes.js'
import { prompts } from '../../words.js'
import { little } from '../look/flags.js'
import { refusal } from '../look/puffins.js'

// Secrets 11, 20 and 21, which lead to nothing at all or only point somewhere.
const R = Math.round
const byName = (it, name) => it.land.things.find((one) => one.name === name)

// The piano among the freight knows one tune, and every note of it is a little off. After the third somebody behind
// the crates asks for quiet, in the only word he has with him.
const keys = Object.values(tunes.starlight.notes)
const quiet = 3
const piano = toy({
  id: 'piano',
  w: 60,
  h: 40,
  free: true,
  layer: 1,
  word: prompts.press,
  lasts: 0.5,
  does(it, w) {
    const n = (it.times - 1) % keys.length
    w.noise('glass-note', it.x, it.y, { note: keys[n], pitch: 0.47 + (n % 2) * 0.02, soft: true })
    if (it.times % quiet === 0) it.asks = w.time + 0.5
  },
  lives(it, w, dt) {
    it.pile ??= byName(it, 'pile')
    if (it.pile) [it.x, it.y] = [it.pile.x + 2, it.pile.y - 34]
    const asks = !!it.asks && w.time > it.asks && w.time < it.asks + 3.4
    if (asks && !it.rise) w.noise('puffin', it.x, it.y, { pitch: 0.8, soft: true })
    it.rise = toward(it.rise ?? 0, asks ? 1 : 0, dt * 3)
  },
  paint(b, x, y, u, it, t) {
    if (it.rise > 0.05) refusal(b, x + 30, y - 2, 1, it.rise, t)
  },
})

// A minute after her last sentence a crew says something of its own, on a stick, and finds it very good.
const says = ['kite', 'not', 'not', 'not', 'up']
const [patience, shown] = [60, 7]
const joke = {
  layer: 1,
  always: true,
  start(it) {
    it.rise = 0
    it.told = null
  },
  step(it, w, dt) {
    it.crews ??= it.land.things.filter((one) => one.seats && one.mast && one.many > 1)
    const h = w.hero
    const near = (one) => Math.abs(one.x - h.x) < 300 && Math.abs(one.y - h.y) < 140
    // Only after they have obeyed her once: `at` is when they last changed what they do.
    const crew = it.crews.find((one) => near(one) && one.mood === 'idle' && one.known.size)
    const age = crew ? w.time - crew.at - patience : -1
    const now = age > 0 && age < shown
    if (now && it.told !== crew.at) {
      it.told = crew.at
      ;[it.x, it.y] = [crew.x + crew.seats[0] - 12, crew.feet[0]]
      w.noise('puffin', it.x, it.y, { soft: true })
      it.laughs = w.time + 2.6
    }
    if (it.laughs && w.time > it.laughs) {
      it.laughs = 0
      w.noise('giggle', it.x, it.y, { pitch: 0.72, soft: true })
    }
    it.rise = toward(it.rise, now ? 1 : 0, dt * 2.5)
  },
  paint(it, b, w, t) {
    if (it.rise < 0.05) return
    const [x, y] = [R(it.x), R(it.y)]
    const top = R(y - 14 - 58 * it.rise)
    b.d(ink, x - 1, top - 1, 3, y - top + 1)
    b.d('#c57351', x, top, 1, y - top)
    for (const [n, name] of says.entries())
      if (top + 2 + n * 11 < y - 12) little(b, name, x + 1, top + 2 + n * 11, -1, w.reduced ? 0 : t + n)
  },
}

// Nailed to the west face of the needle. All wind up here goes east; right under the edge it turns back.
const scarf = {
  layer: -4,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    for (let u = 0; u < 30; u++) {
      const v = Math.sin(u * 0.3 + (w.reduced ? 0 : t * 5)) * Math.min(3, u * 0.14) + u * 0.12
      b.d(ink, x - u, y + v - 1, 1, 7)
      b.d(u % 9 < 3 ? '#ead9b4' : '#e17c50', x - u, y + v, 1, 5)
    }
    b.d('#dfe3da', x - 1, y, 2, 2)
  },
}

export const nothing = [
  at(178, 36, piano),
  at(68, 36, { kind: joke, id: 'joke', w: 10, h: 10, free: true }),
  at(207, 21, { kind: scarf, w: 32, h: 12, free: true, dx: 7 }),
]
