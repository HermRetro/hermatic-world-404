import { write } from '../../kit/text/write.js'
import { tones } from '../../kit/paint/oldpage.js'

// The great counter as it was when people came to be counted. They stand in a row with their tickets, very
// pleased, and a man on a stepladder does the counting with a cloth over his arm. All of it is on the old page.
const [dark, dim, pale, light] = tones
const R = Math.round
const each = 17
const swaying = 0.5

// What tells one from the next: hat, coat, how tall, and what they have brought along.
const people = [
  { hat: 'bowler', tall: 33, coat: dim },
  { hat: 'bun', tall: 30, coat: pale, has: 'bag' },
  { hat: 'cap', tall: 24, coat: dim },
  { hat: 'top', tall: 35, coat: dim, has: 'stick' },
  { hat: 'bonnet', tall: 29, coat: pale },
  { hat: 'cap', tall: 32, coat: dim, has: 'goose' },
  { hat: 'bun', tall: 31, coat: dim },
  { hat: 'bowler', tall: 30, coat: pale, has: 'stick' },
  { hat: 'bonnet', tall: 32, coat: dim, has: 'bag' },
  { hat: 'cap', tall: 22, coat: pale },
  { hat: 'top', tall: 34, coat: dim },
  { hat: 'bun', tall: 29, coat: pale },
  { hat: 'bowler', tall: 32, coat: dim, has: 'bag' },
]

const queued = {
  layer: 0,
  era: 'then',
  paint(it, b, w, t) {
    // Once somebody at the back has been seen, everybody has moved up by one.
    const up = w.found.has(it.moves) ? 1 : 0
    for (const [n, one] of people.entries()) {
      const x = R(it.x) - it.w / 2 + (n + 0.5 - up) * each
      if (n < up) continue
      const bob = w.reduced ? 0 : R(swaying * (1 + Math.sin(t * 1.3 + n * 1.9)))
      person(b, x, R(it.y), one, bob, n)
    }
  },
}

/** @param {any} b @param {number} x @param {number} y @param {any} one @param {number} bob @param {number} n */
function person(b, x, y, one, bob, n) {
  const { hat, tall, coat, has } = one
  const { d } = b
  const top = y - tall + bob
  for (const u of [-3, 1]) d(dark, x + u, y - 5, 3, 5)
  // The coat, wider below.
  for (let v = top + 9; v < y - 3; v++) {
    const half = 4 + ((v - top - 9) >> 3)
    d(dark, x - half - 1, v, 2 * half + 2, 1)
    d(coat, x - half, v, 2 * half, 1)
  }
  d(dark, x - 6, y - 4, 12, 1)
  for (const v of [13, 17]) d(coat === dim ? light : dark, x - 3, top + v, 1, 1)
  // They all look ahead, to the left.
  d(dark, x - 4, top + 1, 8, 9)
  d(light, x - 3, top + 2, 6, 7)
  d(dark, x - 2, top + 4, 1, 2)
  d(dark, x - 3, top + 7, 2, 1)
  hats[hat](d, x, top)
  // The ticket is held where everybody can see it.
  d(dark, x - 10, top + 9, 6, 5)
  d(light, x - 9, top + 10, 4, 3)
  b.line(dark, x - 5, top + 14, x - 3, top + 12, 1)
  if (has === 'bag') {
    d(dark, x + 5, y - 11, 8, 8)
    d(pale, x + 6, y - 10, 6, 6)
  }
  if (has === 'stick') b.line(dark, x + 7, top + 15, x + 7, y - 1, 1)
  if (has === 'goose') {
    d(dark, x + 4, y - 9, 9, 6)
    d(light, x + 5, y - 8, 7, 4)
    d(dark, x + 11, y - 15, 3, 8)
    d(light, x + 12, y - 14, 1, 6)
    d(dark, x + 14, y - 13, 2, 1)
  }
  if (n % 5 === 4) d(dark, x + 1, top + 6, 2, 1)
}

const hats = {
  bowler(d, x, y) {
    d(dark, x - 6, y + 1, 12, 2)
    d(dark, x - 4, y - 3, 8, 5)
    d(dim, x - 3, y - 2, 6, 2)
  },
  top(d, x, y) {
    d(dark, x - 6, y + 1, 12, 2)
    d(dark, x - 4, y - 8, 8, 10)
    d(dim, x - 3, y - 7, 2, 7)
  },
  cap(d, x, y) {
    d(dark, x - 7, y + 1, 10, 2)
    d(dark, x - 4, y - 1, 8, 3)
    d(pale, x - 3, y, 5, 1)
  },
  bun(d, x, y) {
    d(dark, x - 4, y, 9, 4)
    d(dark, x + 2, y - 3, 5, 5)
  },
  bonnet(d, x, y) {
    d(dark, x - 5, y - 1, 11, 5)
    d(light, x - 4, y, 8, 2)
    d(dark, x + 3, y + 3, 3, 5)
  },
}

/** Its square is the middle of the row, on the floor. `moves` is the find after which it has moved up. */
export const queue = (more = {}) => ({
  kind: queued,
  era: 'then',
  w: people.length * each,
  h: 44,
  ...more,
})

// ---- the man on the ladder

// He wipes a digit, lifts his cap to it, and now and then to somebody very small on the floor.
const round = 9
const counting = {
  layer: 2,
  era: 'then',
  paint(it, b, w, t) {
    const { d, line } = b
    const [x, y] = [R(it.x) + 40, R(it.y)]
    const high = 58
    const u = w.reduced ? 0.4 : (t % round) / round
    const bows = u > 0.72 && u < 0.88
    const lifts = (u > 0.5 && u < 0.6) || bows
    for (const [from, to] of [
      [-13, -4],
      [15, 5],
    ]) {
      line(dark, x + from, y - 1, x + to, y - high, 4)
      line(pale, x + from, y - 1, x + to, y - high, 1)
    }
    for (let v = 10; v < high; v += 12) {
      const half = 12 - R((v / high) * 8)
      d(dark, x - half, y - v, 2 * half + 2, 3)
      d(light, x - half, y - v, 2 * half + 2, 1)
    }
    const top = y - high - 34 + (bows ? 3 : 0)
    d(dark, x - 5, top + 32 - (bows ? 3 : 0), 4, 4)
    d(dark, x + 2, top + 32 - (bows ? 3 : 0), 4, 4)
    d(dark, x - 6, top + 10, 13, 23)
    d(dim, x - 5, top + 11, 11, 21)
    d(light, x - 5, top + 20, 7, 11)
    d(dark, x - 4 - (bows ? 3 : 0), top + 1, 9, 10)
    d(light, x - 3 - (bows ? 3 : 0), top + 2, 7, 8)
    d(dark, x - 2 - (bows ? 3 : 0), top + 5, 1, 2)
    // His cap, and the cloth on his arm.
    const cap = lifts ? 9 : 0
    d(dark, x - 7 - (bows ? 3 : 0), top + 1 - cap, 13, 2)
    d(dark, x - 4 - (bows ? 3 : 0), top - 3 - cap, 9, 5)
    d(light, x - 3 - (bows ? 3 : 0), top - 1 - cap, 7, 1)
    if (lifts) line(dark, x + 5, top + 13, x + 6, top - cap + 2, 2)
    const wipe = lifts || w.reduced ? 0 : R(4 * Math.sin(t * 5))
    line(dark, x - 5, top + 14, x - 17, top + 16 + wipe, 3)
    line(dim, x - 5, top + 14, x - 17, top + 16 + wipe, 1)
    d(dark, x - 23, top + 13 + wipe, 7, 10)
    d(light, x - 22, top + 14 + wipe, 5, 8)
    lamp(b, R(it.x), y - it.lamp)
    pigeon(b, x - 44, y, u)
  },
}

// Just where a dot would go: his lamp, so that he sees what he is wiping.
function lamp({ d, disk }, x, y) {
  d(dark, x, y - 20, 1, 15)
  d(dark, x - 3, y - 22, 7, 3)
  disk(dark, x, y, 7)
  disk(light, x, y, 5)
  d(pale, x - 3, y + 2, 6, 2)
}

// It has been counted, and knows it.
function pigeon({ d }, x, y, u) {
  const nod = u > 0.8 && u < 0.86 ? 2 : 0
  d(dark, x - 5, y - 9, 10, 7)
  d(pale, x - 4, y - 8, 8, 5)
  d(dark, x + 3, y - 14 + nod, 5, 7)
  d(light, x + 4, y - 13 + nod, 3, 4)
  d(dark, x + 8, y - 12 + nod, 2, 1)
  d(dark, x - 9, y - 7, 5, 2)
  for (const v of [-2, 1]) d(dark, x + v, y - 2, 1, 2)
}

/** Stands beside the digit he is at. `lamp` is how high over the floor his lamp hangs. */
export const counter = (more = {}) => ({
  kind: counting,
  era: 'then',
  w: 110,
  h: 100,
  lamp: 24,
  ...more,
})

/** The number on the ticket of the shortest, over her head. */
export const ticket = (text, more = {}) => ({
  kind: {
    layer: 2,
    era: 'then',
    paint(it, b) {
      const [x, y] = [R(it.x), R(it.y)]
      b.d(dark, x - 9, y - 11, 19, 11)
      b.d(light, x - 8, y - 10, 17, 9)
      write(b, text, x + 1, y - 9, { font: 'small', color: dark, align: 'center' })
    },
  },
  era: 'then',
  w: 18,
  h: 12,
  free: true,
  ...more,
})
