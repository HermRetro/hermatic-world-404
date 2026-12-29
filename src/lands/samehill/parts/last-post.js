import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { mouse } from '../../kit/parts/creatures/mouse.js'
import { frog } from '../../kit/parts/creatures/frog.js'
import { ring } from '../../kit/ring.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { wood } from '../look/colours.js'
import { signs } from '../texts.js'
import { birds, scatter } from './birds.js'
import { thing } from './find.js'
import { swung, touchable } from './touchable.js'
import { visitorsBook } from './visitors-book.js'

// The last roof before the fog. Whoever waited here has gone on or gone home, and left what one leaves: a book,
// a cup on its hook, a basket of pegs and three socks on the line.
const ink = '#0e1226'
const R = Math.round
const S = Math.sin
const named = (it, name) => thing(it.land, name)

/** The empty ticket window. Whoever knocks on its sill is answered, though not from here. */
const answersAfter = 1.7
const sill = {
  id: 'sill',
  w: 24,
  h: 26,
  kind: touchable({
    word: 'knock',
    touchedBy: { fork: true },
    rest: 2.6,
    layer: -3,
    reach: 5,
    start: (it) => (it.owed = null),
    answer(it, w) {
      w.call('knock', it.x, it.y - 20, it, 180)
      it.owed = w.time + answersAfter
    },
    step(it, w) {
      if (it.owed === null || w.time < it.owed) return
      it.owed = null
      // Out of the fog, and just as politely.
      w.noise('behind:knock', it.x - 420, it.y - 20)
      ring(w, it.land, it.x - 150, it.y - 30, { from: 4, to: 26 })
    },
  }),
}

const cup = still(20, 30, ({ d }) => {
  d(ink, 9, 0, 3, 8)
  d('#b3c4c0', 10, 0, 1, 6)
  d('#b3c4c0', 8, 6, 2, 1)
  d(ink, 5, 10, 11, 11)
  d(ink, 14, 12, 5, 6)
  d('#d9cfd0', 15, 13, 3, 4)
  d(ink, 15, 14, 2, 2)
  d('#fff3e4', 6, 11, 9, 8)
  d('#d9cfd0', 12, 11, 3, 8)
  d('#4f79b8', 6, 14, 9, 1)
  d('#a79fb3', 7, 19, 7, 1)
})
const cupOnHook = {
  id: 'hook-cup',
  w: 14,
  h: 28,
  kind: touchable({
    word: 'tap',
    touchedBy: { fork: true },
    layer: -1,
    reach: 5,
    // A cup on a hook says a note, and it is not always the same one.
    answer: (it, w) =>
      void w.call('glass-note', it.x, it.y - 24, it, 200, { note: [0, 2, 4, 2][it.times % 4] }),
    paint: (it, b, w) => cup(b.ctx, R(it.x + swung(it, w)), R(it.y) - 18),
  }),
}

const basketArt = still(34, 22, ({ d }, w, h) => {
  const x = w >> 1
  for (let v = 0; v < 12; v++) {
    const half = 9 + (v >> 2)
    d(ink, x - half - 1, h - 1 - v, 2 * half + 2, 1)
    if (!v) continue
    for (let u = -half; u < half; u++) d(((u >> 1) + v) % 3 ? wood[4] : wood[2], x + u, h - 1 - v, 1, 1)
  }
  d(ink, x - 13, h - 14, 26, 3)
  d('#d8c3b4', x - 12, h - 13, 24, 1)
  // Pegs, standing in it every way they like.
  for (const [u, tall] of [
    [-8, 5],
    [-4, 7],
    [0, 4],
    [3, 6],
    [7, 5],
  ]) {
    d(ink, x + u - 1, h - 13 - tall, 4, tall)
    d('#d8c3b4', x + u, h - 12 - tall, 2, tall - 1)
  }
})
const flightOf = 0.9
/** A peg jumps out and in again. The third time it is not a peg. */
const basket = {
  id: 'basket',
  w: 28,
  h: 18,
  kind: touchable({
    layer: 0,
    prompt: () => 'Look in',
    // Beside it hangs the end of the line, which is wanted more.
    reach: 2,
    rest: 1.1,
    answer(it, w) {
      w.noise('cards', it.x, it.y - 8)
      if (it.times % 3 === 0) w.call('mouse', it.x, it.y - 10, it, 120)
    },
    paint(it, b, w) {
      const [x, y] = [R(it.x), R(it.y)]
      const u = (w.time - it.since) / flightOf
      if (u < 1 && it.times % 3 && !w.reduced) {
        const [p, q] = [x + R(12 * S(u * 3.1) - 6), y - 14 - R(26 * 4 * u * (1 - u))]
        const lies = Math.floor(u * 8) % 2
        b.d(ink, p - 1, q - 1, lies ? 9 : 4, lies ? 4 : 9)
        b.d('#d8c3b4', p, q, lies ? 7 : 2, lies ? 2 : 7)
      }
      if (u < 1.2 && it.times && !(it.times % 3)) peeper(b, x, y - 13, u)
      basketArt(b.ctx, x + R(swung(it, w, { wide: 1.5, long: 0.5, pace: 30 })), y + 1)
    },
  }),
}
function peeper({ d }, x, y, u) {
  const up = R(8 * Math.min(1, u * 6, (1.2 - u) * 5))
  if (up < 2) return
  d(ink, x - 5, y - up, 10, up + 2)
  d(ink, x - 6, y - up - 3, 4, 5)
  d(ink, x + 2, y - up - 3, 4, 5)
  d('#c5b6b1', x - 4, y - up + 1, 8, up)
  d('#a45658', x - 5, y - up - 2, 2, 3)
  d('#a45658', x + 3, y - up - 2, 2, 3)
  d(ink, x - 2, y - up + 3, 1, 1)
  d(ink, x + 2, y - up + 3, 1, 1)
}

// ---- the line

/** Where the rope is so many pixels before its end at the pine. */
const ropeAt = (it, back) => {
  const { line } = named(it, 'line')
  const { x, y } = line.at(line.length - back)
  return [x, y - 51]
}
const rowOnTheLine = birds({
  id: 'swallows',
  look: 'swallow',
  seats: (it) => [118, 128, 141, 152, 160].map((back) => ropeAt(it, back)),
  // Up into the evening over the roof, where whoever rides up the line meets them.
  round: { dx: -90, dy: -190, wide: 170, tall: 60 },
  away: 14,
  shy: 54,
  face: -1,
})
/** The pole that props the line. Whoever shakes it shakes everything that hangs on it and sits on it. */
const pole = {
  id: 'pole',
  w: 12,
  h: 40,
  kind: touchable({
    word: 'shake',
    touchedBy: { bobbin: true, umbrella: true },
    reach: 4,
    layer: -4,
    answer(it, w) {
      it.land.state.shaken = w.time
      w.noise('halyard', it.x, it.y - 60)
      w.call('flap', it.x, it.y - 90, it, 60)
      scatter(named(it, 'swallows'), w)
    },
  }),
}

export const lastPost = [
  at(207, 23, visitorsBook),
  at(209, 23, { ...sill, dx: 3 }),
  at(212, 23, cupOnHook),
  at(202, 24, sign({ id: 'wait-here', text: signs.shelter, font: 'small' })),
  at(214, 23, pole),
  at(222, 25, { ...basket, dx: -10 }),
  at(214, 21, rowOnTheLine),
  at(231, 28, { ...frog(), id: 'frog', era: 'now' }),
  at(226, 27, mouse({ id: 'peg-mouse', gathers: false, nest: -60, range: 60 })),
]
