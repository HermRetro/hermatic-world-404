import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { flutter, glows, notes, peek, shake } from '../parts/smallthings.js'
import { hop, trifle } from '../parts/trifle.js'
import { murmurs, prints } from '../texts.js'

// Small things that answer in the cellars: at the table of the drips, beside seven beds, among the boots, and where
// it is dark on purpose.
const R = Math.round
const drops = ['#a5f3ee', '#7fb6bd', '#dfeee0']

const drip = [
  at(53, 75, notes({ id: 'ladles',reach:6, word: 'Touch', noise: 'spoon', count: 5, wide: 36, up: 52, dx: 6, w: 30, h: 54 })), // prettier-ignore
  at(51, 73, notes({ id: 'plates',reach:5, noise: 'porcelain', count: 6, wide: 54, base: 0.9, up: 52, dx: -10, w: 24, h: 40 })), // prettier-ignore
  at(77, 69, peek({ id: 'mop', word: 'Touch', noise: 'splash', n: 2, up: 12, side: 6 })),
  at(51, 75, shake({ id: 'grey-flap', noise: 'flap', up: 14, colors: ['#a59cb4', '#c4c8d4'], count: 5, vy: 0, gravity: 0 })), // prettier-ignore
  // It has been squashed for as long as anybody can remember, and says so.
  at(74, 69, trifle({ id: 'flat-root', word: prints.crawl, noise: 'puff', when: '!giant', up: 20, after: 0.5, answer: (it, w) => w.say(murmurs.flat, it), w: 26, h: 28 })), // prettier-ignore
]

const blanket = [
  at(
    111,
    71,
    glows({ id: 'stove', word: 'Open', noise: 'iron', up: 14, radius: 70, lasts: 3, w: 28, h: 28 }),
  ),
  at(115, 71, ball()),
  at(84, 71, shake({ id: 'bottles', noise: 'bubble', up: 26, colors: ['#dfeee0', '#c9d7e8'], count: 5, vy: -14, gravity: -10, life: 1.6, w: 40, h: 40 })), // prettier-ignore
]

/** One of the balls gets away, sees where that leads, and is wound up again. */
function ball() {
  return trifle({
    id: 'wool',
    word: 'Touch',
    noise: 'cloth',
    up: 14,
    art(b, x, y, { since, calm }) {
      if (since > 3 || calm) return
      const u = since < 1.2 ? Math.sin((since / 1.2) * (Math.PI / 2)) : 1 - (since - 1.2) / 1.8
      const far = R(38 * u)
      b.line('#d07a80', x - 6, y - 12, x - 10 - far, y - 2, 1)
      b.disk(ink, x - 10 - far, y - 4, 4, 4)
      b.disk('#a04a68', x - 10 - far, y - 4, 3, 3)
      const turn = R(since * 9) % 3
      b.d('#d07a80', x - 12 - far, y - 6 + turn, 4, 1)
    },
    w: 24,
    h: 24,
  })
}

const boots = [
  at(153, 69, peek({ id: 'shoes', word: 'Touch', noise: 'thud', n: 6, up: 12, side: -8, dx: 4 })),
  // Only the shoes at the near end: where the cage comes down, E has to open the handheld.
  at(127, 71, notes({ id: 'more-shoes', word: 'Touch', noise: 'thud', count: 5, wide: 20, base: 1.1, up: 12, dx: -12, w: 16 })), // prettier-ignore
  at(158, 69, umbrella()),
]

/** It opens, indoors, because nobody has told it, and is embarrassed. */
function umbrella() {
  return trifle({
    id: 'umbrella',
    word: 'Open',
    noise: 'flap',
    up: 36,
    dx: -2,
    after: 1.8,
    answer: (it, w) => w.noise('shut', it.x, it.y - 36, { soft: true }),
    front(b, x, y, { since, calm }) {
      if (since > 2) return
      const u = calm ? 1 : Math.min(1, since / 0.14, (2 - since) / 0.2)
      const half = R(20 * u)
      if (half < 3) return
      const top = y - 58
      for (let v = 0; v < 11; v++) {
        const wide = R(half * Math.sqrt(1 - ((10 - v) / 11) ** 2))
        b.d(ink, x - wide - 1, top + v, 2 * wide + 2, 1)
        b.d(v < 3 ? '#d07a80' : '#a04a68', x - wide, top + v, 2 * wide, 1)
        for (const s of [-0.4, 0.4]) b.d('#7a3458', x + R(s * wide), top + v, 1, 1)
      }
      for (const s of [-1, 0, 1]) b.d(ink, x + s * R(half * 0.66) - 1, top + 11, 3, 1)
      b.d(ink, x - 1, top + 10, 3, 24)
      b.d('#ffcc87', x, top + 10, 1, 24)
      b.d('#ffcc87', x, top - 3, 1, 3)
    },
    w: 18,
    h: 36,
  })
}

const cellar = [
  at(127, 55, caps()),
  at(147, 55, puddle()),
  at(145, 55, shake({ id: 'notebooks', word: 'Turn', noise: 'paper', up: 14, colors: ['#eef6e6', '#dfeee0'], count: 3, vy: -20, gravity: 30, life: 1.4 })), // prettier-ignore
]

/** Five small ones in a row that are not shy at all, only modest. Each has its own note and its own light. */
function caps() {
  const tall = [7, 11, 6, 9, 5]
  return trifle({
    id: 'small-caps',
    word: 'Touch',
    up: 10,
    dx: 15,
    reach: 6,
    // Whoever it was, for Fen it was a mole.
    answer(it, w) {
      const fen = it.land.things.find((one) => one.name === 'fen')
      if (it.n % 3 === 0 && fen) w.say(murmurs.flap, fen)
    },
    does: (it, w) => tall.forEach((_, n) => ((it.due ??= [])[n] = w.time + 0.17 * n)),
    runs(it, w) {
      const n = it.due?.findIndex((at) => at !== null && w.time >= at) ?? -1
      if (n < 0) return
      it.due[n] = null
      w.noise('music-box', it.x - 14 + 7 * n, it.y - 8, {
        pitch: [1, 1.25, 1.5, 1.25, 2][n],
        soft: true,
      })
    },
    art(b, x, y, { since }) {
      for (const [n, h] of tall.entries()) {
        const u = x - 14 + 7 * n
        const lit = Math.max(0, 1 - Math.abs(since - 0.17 * n - 0.25) / 0.9)
        b.d(ink, u - 1, y - h, 3, h)
        b.d('#c9d7e8', u, y - h, 1, h)
        b.d(ink, u - 3, y - h - 2, 7, 3)
        b.d(lit > 0.1 ? '#fff9df' : '#8993ae', u - 2, y - h - 2, 5, 2)
        if (lit > 0.1) emit(b.ctx, u, y - h, R(18 * lit), '#bfe8ff', 0.8 * lit)
      }
    },
    w: 34,
    h: 16,
  })
}

/** A drip has made it, and it is very proud of its one round window. */
function puddle() {
  return trifle({
    id: 'puddle',
    word: 'Touch',
    noise: 'plip',
    up: 2,
    does: (it, w) => w.puff({ x: it.x, y: it.y - 2, vy: -50, spread: 22, count: 7, gravity: 200, colors: drops }), // prettier-ignore
    art(b, x, y, s) {
      b.d(ink, x - 11, y - 1, 22, 3)
      b.d('#32586f', x - 10, y - 1, 20, 2)
      b.d('#7fb6bd', x - 7, y - 1, 7, 1)
      const u = s.since < 1.4 && !s.calm ? R(9 * (s.since / 1.4)) : -1
      if (u >= 0) for (const d of [-1, 1]) b.d('#dfeee0', x + d * u - 1, y - 1, 2, 1)
      const j = R(3 * hop(s, 0.3))
      if (j) b.d('#a5f3ee', x, y - 3 - j, 1, 2)
    },
    w: 22,
    h: 8,
  })
}

export const cellars = [
  drip,
  blanket,
  boots,
  cellar,
  at(125, 49, flutter({ id: 'late-moth', up: 14, when: 'moths' })),
]
