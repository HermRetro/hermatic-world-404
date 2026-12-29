import { cream, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { inTurn } from '../parts/inturn.js'
import { globe, lodger, matchbox, tin, weatherHouse } from './lodgers.js'

// Small things in the rooms where few lived: every one answers, and none of them wants anything for it.
const R = Math.round
const S = Math.sin
/** Up and down again within an answer. */
const swell = (u) => S(Math.min(1, u) * Math.PI)

// Three bracket mushrooms. Pressed, they sigh one after the other, each in its own voice.
const sighing = (more) =>
  toy({
    w: 34,
    h: 22,
    word: prompts.press,
    lasts: 1.6,
    ...inTurn(
      3,
      (n) => n * 0.32,
      (it, w, n) =>
        w.noise('great-breath', it.x + (n - 1) * 11, it.y - 8, { pitch: 2 + n * 0.5, volume: 0.35 }),
    ),
    paint(b, x, y, u) {
      for (let n = 0; n < 3; n++) {
        const own = Math.max(0, Math.min(1, u * 2.4 - n * 0.6))
        const sunk = R(4 * swell(own))
        const [m, tall] = [x - 11 + n * 11, 8 + n * 4 - sunk]
        b.d(ink, m - 2, y - tall, 5, tall)
        b.d(cream, m - 1, y - tall, 3, tall)
        const half = 5 + (sunk > 1 ? 1 : 0)
        b.d(ink, m - half - 1, y - tall - 4, half * 2 + 3, 5)
        b.d(ink, m - half + 1, y - tall - 6, half * 2 - 1, 2)
        b.d('#d9655a', m - half, y - tall - 4, half * 2 + 1, 3)
        b.d('#ee8a5e', m - half + 2, y - tall - 5, half * 2 - 3, 2)
        b.d(cream, m - 2, y - tall - 4, 2, 1)
        // What it breathes out is as light as flour.
        if (own > 0 && own < 1)
          for (const s of [-1, 1])
            b.d('#ffe59a', m + R(s * (4 + own * 9)), y - tall - 6 - R(own * 12), 1, 1)
      }
    },
    ...more,
  })

// The tree has a heart, and somebody has hung up a thing to hear it with.
const listening = toy({
  id: 'tree-heart',
  w: 26,
  h: 40,
  word: prompts.listen,
  lasts: 3.4,
  ...inTurn(4, (n) => [0.3, 0.65, 1.9, 2.25][n], (it, w, n) =>
    w.noise('thud-above', it.x, it.y - 26, { volume: n % 2 ? 0.35 : 0.5 })),
  paint(b, x, y, u, it, t) {
    const age = u * 3.4 - 0.3
    const beat = u ? Math.max(0, 1 - ((age % 1.6) + 1.6) % 1.6 * 1.4) : 0
    for (const [n, half] of [11, 8, 5].entries()) {
      b.disk(n % 2 ? '#603449' : '#8d4c47', x, y - 28, half + R(beat * (3 - n)))
      b.disk('#41234b', x, y - 28, half - 1 + R(beat * (3 - n)))
    }
    b.disk(beat > 0.2 ? '#ffbe74' : '#a45658', x, y - 28, 2)
    if (beat > 0.05) emit(b.ctx, x, y - 28, 30, '#e17c50', 0.5 * beat)
    // The nail, the hoses and the cold end of it.
    b.d(ink, x + 9, y - 38, 3, 3)
    b.line(ink, x + 10, y - 36, x + 13, y - 18, 3)
    b.line('#4a9392', x + 10, y - 36, x + 13, y - 18, 1)
    b.disk(ink, x + 12, y - 15 + R(S(t * 1.3)), 4)
    b.disk('#c5b6b1', x + 12, y - 15 + R(S(t * 1.3)), 3)
  },
}) // prettier-ignore

// Cones on a string beside the bridge. They are of seven sizes and not by accident.
const chime = toy({
  id: 'cone-chime',
  touchedBy: { bobbin: true, fork: true },
  w: 58,
  h: 40,
  word: prompts.touch,
  lasts: 1.8,
  ...inTurn(
    7,
    (n) => n * 0.13,
    (it, w, n) => w.noise('wood', it.x - 24 + n * 8, it.y - 24, { pitch: 1 + n * 0.18, volume: 0.4 }),
  ),
  paint(b, x, y, u, it, t) {
    for (const s of [-29, 28]) (b.d(ink, x + s - 1, y - 40, 4, 40), b.d('#9f514b', x + s, y - 39, 2, 39))
    b.d(ink, x - 29, y - 39, 60, 3)
    b.d('#d48a59', x - 28, y - 38, 58, 1)
    for (let n = 0; n < 7; n++) {
      const own = Math.max(0, u * 1.8 - n * 0.13)
      const swings = u && own ? 4 * S(own * 13) * Math.max(0, 1 - own) : 0.6 * S(t * 1.2 + n)
      const [m, long, half] = [x - 24 + n * 8, 7 + (n % 2) * 3, 4 - (n >> 1) * 0.5]
      const [p, q] = [R(m + swings), y - 36 + long]
      b.line('#c5b6b1', m, y - 36, p, q, 1)
      for (let v = 0; v < half * 2 + 3; v++) {
        const wide = R(half * S(((v + 1) / (half * 2 + 4)) * Math.PI)) + 1
        b.d(ink, p - wide - 1, q + v, wide * 2 + 2)
        b.d(v % 2 ? '#8d4c47' : '#d48a59', p - wide, q + v, wide * 2)
      }
    }
  },
})

// A drop of resin big enough for a face, and the face is the wrong way up.
const drop = toy({
  id: 'resin-drop',
  w: 24,
  h: 26,
  word: prompts.look,
  lasts: 2.2,
  does: (it, w) => void w.noise('plip', it.x, it.y - 10, { pitch: 0.6 }),
  paint(b, x, y, u, it, t) {
    const wobble = u ? R(2 * S(u * 26) * (1 - u)) : 0
    const [half, tall] = [10 + wobble, 21 - wobble]
    for (let v = 0; v < tall; v++) {
      const k = v / (tall - 1)
      const wide = R(half * Math.sqrt(1 - (1 - Math.min(1, k * 1.25)) ** 2) * (k > 0.86 ? 0.9 : 1))
      b.d(ink, x - wide - 1, y - tall + v, wide * 2 + 2)
      b.d(k < 0.5 ? '#efa855' : '#e17c50', x - wide, y - tall + v, wide * 2)
    }
    b.d('#fff3bb', x - 6, y - tall + 5, 3, 4)
    b.d('#ffcc87', x + 4, y - 5, 3, 2)
    emit(b.ctx, x, y - 10, 24, '#ffbe74', 0.45)
    // Somebody with red boots, hanging from the ground.
    if (u > 0.08) {
      b.d('#c2453f', x - 3, y - 17, 2, 2)
      b.d('#c2453f', x + 1, y - 17, 2, 2)
      b.d('#41234b', x - 3, y - 15, 6, 4)
      b.d('#ffcc9f', x - 3, y - 11, 6, 4)
      b.d(ink, x - 4, y - 7, 8, 2)
      if ((t * 1.2) % 1 > 0.12) (b.d(ink, x - 2, y - 10), b.d(ink, x + 1, y - 10))
    }
  },
})

// The heap is warm because somebody heats it. Here is where the air comes out, and it takes needles along.
const vent = toy({
  id: 'warm-vent',
  w: 22,
  h: 34,
  word: prompts.blow,
  lasts: 2.4,
  does: (it, w) => void w.noise('steam', it.x, it.y - 12, { volume: 0.4, pitch: 1.3 }),
  paint(b, x, y, u, it, t) {
    const lifts = u ? R(5 * Math.abs(S(u * 15)) * (1 - u)) : t && (t * 0.8) % 1 < 0.1 ? 1 : 0
    b.d(ink, x - 6, y - 15, 12, 17)
    b.d('#8d4c47', x - 5, y - 14, 10, 16)
    b.d('#d48a59', x - 5, y - 14, 2, 16)
    b.d(ink, x - 8, y - 18, 16, 5)
    b.d('#a45658', x - 7, y - 17, 14, 3)
    // Its lid is a bottle top.
    b.d(ink, x - 6, y - 21 - lifts, 12, 3)
    b.d('#c5b6b1', x - 5, y - 20 - lifts, 10, 1)
    for (let n = 0; n < (u ? 9 : 3); n++) {
      const k = (t * 0.35 + n / 9) % 1
      const high = k * (u ? 44 : 20)
      const m = x + R(S(k * 7 + n * 2) * (3 + k * 9))
      if (u && n % 2) b.line('#efa855', m - 2, y - 22 - high, m + 2, y - 24 - high, 1)
      else if (t) b.d('#e6d3bd', m, R(y - 22 - high), 2, 1)
    }
  },
})

// Paper birds on a line, folded from forms nobody has filled in. One of them goes out for a round and comes back.
const papers = toy({
  id: 'paper-birds',
  w: 44,
  h: 36,
  word: prompts.touch,
  lasts: 3.2,
  does: (it, w) => void w.noise('paper', it.x, it.y - 26),
  paint(b, x, y, u, it, t) {
    for (const s of [-22, 21]) (b.d(ink, x + s - 1, y - 34, 4, 34), b.d('#9f514b', x + s, y - 33, 2, 33))
    b.line('#c5b6b1', x - 20, y - 32, x + 21, y - 32, 1)
    for (let n = 0; n < 3; n++) {
      const m = x - 12 + n * 12
      const sways = R(S(t * 1.7 + n * 2) * 1.4)
      b.d('#c5b6b1', m, y - 31, 1, 5)
      if (n !== it.times % 3 || !u) folded(b, m + sways, y - 25, 1)
    }
    if (!u) return
    const a = u * Math.PI * 2
    const m = x - 12 + (it.times % 3) * 12
    folded(b, R(m + 62 * S(a)), R(y - 25 - 26 * (1 - Math.cos(a))), Math.cos(a) > 0 ? 1 : -1)
  },
})
function folded({ d }, x, y, dir) {
  for (let v = 0; v < 5; v++) {
    d(ink, x - 6 + v, y - 1 + v, 13 - v * 2)
    d(v < 2 ? cream : '#c5b6b1', x - 5 + v, y - 1 + v, 11 - v * 2)
  }
  d('#4a9392', x + dir * 3, y, 2)
  d(ink, x + dir * 7, y - 2, 2, 2)
}

// What comes out of a flask on a cold afternoon, and it is always enough for one more.
const flask = toy({
  id: 'flask',
  w: 16,
  h: 22,
  word: prompts.open,
  lasts: 2.6,
  does: (it, w) => void w.noise('pop', it.x, it.y - 14, { volume: 0.5 }),
  paint(b, x, y, u, it, t) {
    b.d(ink, x - 5, y - 14, 10, 14)
    b.d('#4d7a56', x - 4, y - 13, 8, 12)
    b.d('#8fae62', x - 4, y - 13, 2, 12)
    b.d('#c2453f', x - 4, y - 9, 8, 2)
    // Its lid is the cup.
    const off = u > 0.05 && u < 0.92
    if (off) (b.d(ink, x + 7, y - 6, 7, 6), b.d('#d48a59', x + 8, y - 5, 5, 4), b.d('#603449', x + 8, y - 5, 5, 1))
    else (b.d(ink, x - 4, y - 19, 8, 6), b.d('#d48a59', x - 3, y - 18, 6, 4))
    if (!off || !t) return
    for (let n = 0; n < 5; n++) {
      const k = (t * 0.6 + n / 5) % 1
      b.d('#e6d3bd', x + 10 + R(3 * S(k * 8 + n)), y - 8 - R(k * 24), k > 0.6 ? 1 : 2, 2)
    }
  },
}) // prettier-ignore

// A glove on a stick. It has been lost for so long that it greets everybody.
const glove = toy({
  id: 'lost-glove',
  w: 16,
  h: 34,
  word: prompts.wave,
  lasts: 1.8,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 24, { volume: 0.6 }),
  paint(b, x, y, u, it, t) {
    const lean = u ? R(5 * S(u * 26) * (1 - u * 0.4)) : R(S(t * 0.9))
    b.line(ink, x, y, x + lean, y - 18, 3)
    b.line('#d48a59', x, y, x + lean, y - 18, 1)
    const [p, q] = [x + lean, y - 18]
    b.d(ink, p - 6, q - 10, 12, 12)
    b.d('#c2453f', p - 5, q - 9, 10, 10)
    b.d(cream, p - 5, q - 1, 10, 2)
    for (let n = 0; n < 4; n++) {
      const long = 6 - Math.abs(n - 1.5) * 1.4 + (u ? R(S(t * 14 + n)) : 0)
      b.d(ink, p - 6 + n * 3, q - 11 - long, 4, long + 2)
      b.d('#ee8a5e', p - 5 + n * 3, q - 10 - long, 2, long + 1)
    }
    b.d(ink, p + 5, q - 8, 5, 4)
    b.d('#ee8a5e', p + 5, q - 7, 4, 2)
  },
})

export const touch = [
  // A room under the crust of the Hill, and the Landing.
  at(45, 17, { ...globe, dx: 4 }),
  at(180, 54, { ...lodger, dx: 6, reach: 5 }),
  // The Eye and its bridge.
  at(48, 29, { ...drop, dx: 8 }),
  at(70, 37, { ...chime, dx: 4 }),
  // Up the inside of the tree, and its bark outside.
  at(55, 50, { ...listening, dx: 4 }),
  at(48, 47, sighing({ id: 'sigh-1', dx: 10 })),
  // The Warm Heap.
  at(48, 71, { ...matchbox, dx: 8 }),
  at(78, 72, { ...vent, dx: 5, reach: 5 }),
  at(26, 71, { ...glove, dx: -10 }),
  // The Chair Below.
  at(17, 52, { ...flask, dx: -6 }),
  at(21, 45, { ...papers, dx: 4 }),
  // First Weights.
  at(127, 53, sighing({ id: 'sigh-2' })),
  // The two skies.
  at(144, 10, { ...tin, dx: 1 }),
  at(174, 13, weatherHouse),
].flat()
