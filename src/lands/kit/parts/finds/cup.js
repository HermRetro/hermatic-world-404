import { ink, rose, peach, cream } from '../../../../art/brush.js'
import { write, measure } from '../../text/write.js'
import { mention } from '../notes/shared.js'

const R = Math.round

const glazes = {
  white: ['#efe3d2', cream, '#b9a3a0'],
  blue: ['#4a72ae', '#8fb4dc', '#2c4a86'],
  red: ['#c4545c', '#f2a08a', '#8a3a4c'],
  green: ['#4a9392', '#99e3ca', '#30546a'],
}

/** A cup standing on `y`, its handle to the side of `way`. */
function drawCup({ d }, x, y, [face, lit, shade], way = 1) {
  d(ink, x - 5, y - 2, 11, 2)
  d(face, x - 4, y - 2, 9)
  d(ink, x - 4, y - 8, 9, 7)
  d(face, x - 3, y - 7, 7, 5)
  d(lit, x - 3, y - 7, 2, 5)
  d(shade, x + 3, y - 6, 1, 4)
  d('#6d3945', x - 2, y - 7, 5)
  d(ink, way > 0 ? x + 5 : x - 6, y - 7, 2, 4)
}

// Two threads of steam. Whoever walks past takes them along.
function steam(it, { d }, x, y, w) {
  const now = w.reduced ? 0.8 : w.time
  const lean = w.reduced ? 0 : it.wind
  for (const side of [0, 1])
    for (let v = 0; v < 11; v++) {
      const thin = (v + R(now * 6) + side * 4) % 9
      if (thin > 5) continue
      const u = Math.sin(v * 0.6 - now * 2.2 + side * 2) * (0.6 + v * 0.1) + lean * v * v * 0.05
      d(v < 6 ? '#e6e8e6' : '#a9b4bd', x - 1 + side * 3 + R(u), y - 10 - v)
    }
}

const breeze = {
  start(it) {
    it.wind = 0
  },
  step(it, w, dt) {
    const { hero: h } = w
    const past = Math.abs(h.x - it.x) < 34 && Math.abs(h.y - it.y) < 40 ? h.vx / 90 : 0
    it.wind += (Math.max(-2, Math.min(2, past)) - it.wind) * Math.min(1, dt * 4)
    mention(it, w, it.says)
  },
}

const alone = {
  layer: 0,
  ...breeze,
  paint(it, b, w) {
    drawCup(b, R(it.x), R(it.y), glazes[it.glaze])
    if (it.warm) steam(it, b, R(it.x), R(it.y), w)
  },
}

/**
 * A cup. It has to stand on something: on the ground, or `dy` pixels higher on a shelf or a table the land
 * has painted, then with `free: true`.
 *
 *   c: cup({ warm: true })
 *
 * - `warm` it steams, and the steam follows whoever walks past
 * - `glaze` white, blue, red or green, `says` what is told to whoever cannot see it
 *
 * @param {{ warm?: boolean, glaze?: string, says?: string, [more: string]: any }} [options]
 */
export function cup({ warm = false, glaze = 'white', says, ...own } = {}) {
  if (!glazes[glaze])
    throw Error('There is no ' + glaze + ' cup, only ' + Object.keys(glazes).join(', '))
  return {
    kind: alone,
    w: 12,
    h: 9,
    warm,
    glaze,
    says: says ?? (warm ? 'A cup, still warm.' : 'An empty cup.'),
    ...own,
  }
}

const high = 21
const laid = {
  layer: -1,
  ...breeze,
  box: (it) => ({
    left: it.x - 21,
    top: it.y - high,
    right: it.x + 21,
    bottom: it.y - high + 4,
    ledge: true,
  }),
  paint(it, b, w) {
    const { d } = b
    const x = R(it.x)
    const y = R(it.y)
    const top = y - high
    for (const [n, side] of it.chairs.entries()) seat(b, x + side * (n && it.pushed ? 40 : 32), y, side)
    // The table: a round top seen from the side, on one leg.
    d(ink, x - 3, top + 3, 7, high - 4)
    d('#9f514b', x - 2, top + 3, 5, high - 4)
    d(rose, x - 2, top + 3, 1, high - 4)
    d(ink, x - 10, y - 3, 21, 3)
    d('#9f514b', x - 9, y - 2, 19, 2)
    d(ink, x - 22, top - 1, 44, 6)
    d('#9f514b', x - 21, top, 42, 4)
    d(rose, x - 21, top, 42, 2)
    d(peach, x - 21, top, 42)
    for (const { at, warm, glaze } of it.cups) {
      drawCup(b, x + at, top, glazes[glaze], Math.sign(at))
      if (warm) steam(it, b, x + at, top, w)
    }
    if (it.card) card(b, x, top, it.card)
  },
}

function seat({ d }, x, y, side) {
  const back = side < 0 ? x - 7 : x + 5
  d(ink, back - 1, y - 27, 4, 27)
  d('#9f514b', back, y - 26, 2, 26)
  d(peach, back, y - 26, 2)
  d(ink, x - 8, y - 13, 16, 4)
  d('#9f514b', x - 7, y - 12, 14, 2)
  d(rose, x - 7, y - 12, 14)
  const front = side < 0 ? x + 4 : x - 6
  d(ink, front - 1, y - 9, 4, 9)
  d('#6d3945', front, y - 9, 2, 9)
}

// A folded card, standing like a small roof.
function card({ d, ctx }, x, y, name) {
  const wide = measure(name, 'small') + 5
  const left = x - (wide >> 1)
  d(ink, left - 1, y - 10, wide + 2, 10)
  d('#f3e0bb', left, y - 9, wide, 9)
  d(cream, left, y - 9, wide)
  write(ctx, name, x, y - 7, { font: 'small', align: 'center', color: '#4b3a63' })
}

const kinds = {
  // Somebody has poured a second cup, and nobody has come for it yet.
  second: {
    cups: [
      { at: -14, warm: true, glaze: 'blue' },
      { at: 14, warm: true, glaze: 'white' },
    ],
    chairs: [-1, 1],
    says: 'A table for two. Two cups, both warm. One chair is still empty.',
  },
  // Whoever sat here has only just got up.
  gone: {
    cups: [{ at: 14, warm: true, glaze: 'white' }],
    chairs: [-1, 1],
    pushed: true,
    says: 'A cup, still warm. A chair pushed back. Nobody there.',
  },
  // Kept free for somebody, for a long time already.
  kept: {
    cups: [{ at: 14, warm: false, glaze: 'red' }],
    chairs: [1],
    says: 'A place that has been laid for somebody, a cup and a chair.',
  },
}

/**
 * A small table that is laid for somebody. She can jump onto it; nothing on it can be taken.
 *
 *   t: setting({ look: 'second', card: 'YOU' })
 *
 * - `look` 'second': two warm cups; 'gone': one that is still warm and a chair pushed back; 'kept': an empty
 *   cup and a chair, waiting
 * - `card` a word on a folded card between the cups
 * - `says` what is told to whoever cannot see it
 *
 * @param {{ look?: string, card?: string, says?: string, [more: string]: any }} [options]
 */
export function setting({ look = 'kept', card: name, ...own } = {}) {
  if (!kinds[look])
    throw Error('A place cannot be laid as ' + look + ', only ' + Object.keys(kinds).join(', '))
  const { pushed = false, ...rest } = kinds[look]
  const says = kinds[look].says + (name ? ' The card says ' + name + '.' : '')
  return { kind: laid, w: 78, h: 30, pushed, ...rest, card: name, says, ...own }
}
