import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { drawLetter, heightOf, highOf, wide } from '../look/big-letters.js'

export { drawLetter, heightOf, highOf, wide }

// Words that are blue and have a line under them. She has one word at a time, and it is what every caret
// writes for her.
const R = Math.round
const colors = { fresh: '#7ea6e6', read: '#b27fc4' }
const leaps = 0.7
// Written small, a letter is nine pixels wide and a tall one still stands twice as high as a low one.
const step = 9
const high = 16
/** So many pixels a word in small takes. */
export const long = (text) => text.length * step

/** Writes a word in small, `x` its left edge and `y` the line it stands on. */
export function spelled(b, text, x, y, tone = 'blue') {
  for (const [n, letter] of [...text].entries())
    if (letter !== ' ') {
      drawLetter(b, letter, x + step * n + 4, y, tone, 1)
      if (heightOf(letter) !== 'dot') continue
      b.d('#0e1530', x + step * n + 2, y - 14, 5, 5)
      b.d(dots[tone], x + step * n + 3, y - 13, 3, 3)
    }
}
const dots = { blue: '#4f7fd0', read: '#8a5a9e', fresh: '#e4f0f5' }

/** The word she has. */
export const wordOf = (land) => land.kept.word

/** Gives her a word. */
export function spell(land, w, text) {
  land.kept.word = text
  w.save()
}

// Carbon paper. The ink can keep one word folded over, still legible when
// another is read. At a type case she turns the sheet over to use the other side.
export function copy(it, w, text) {
  it.land.kept.carbon = text
  w.call('stamp', it.x, it.y - 8, it, 80)
  w.save()
  return 'read'
}

export function turn(it, w) {
  const { kept } = it.land
  const next = kept.carbon || kept.word
  const before = kept.word
  kept.word = next
  return copy(it, w, before)
}

export function slip(it, b, x, y) {
  const text = it.land.kept.carbon
  if (!text || text === wordOf(it.land)) return
  const length = long(text) + 8
  const left = Math.round(x - length / 2)
  b.d('#0e1530', left - 1, y - 19, length + 2, 21)
  b.d('#d8c5df', left, y - 18, length, 19)
  b.d('#b27fc4', left, y - 18, 2, 19)
  spelled(b, text, left + 4, y - 1, 'read')
}

const readBefore = (it, w) => !!it.old || w.kept(it)

// A line that goes round the word she has, a stitch at a time, once a second.
export function stitched(b, w, left, top, right, bottom, tone = '#fff3bb') {
  const crawl = w.reduced ? 0 : Math.floor(w.time * 6) % 8
  const long = right - left
  const high = bottom - top
  const dash = (n, length, put) => {
    for (let u = (n % 8) - 8; u < length; u += 8) {
      const from = Math.max(0, u)
      const to = Math.min(length, u + 4)
      if (to > from) put(from, to - from)
    }
  }
  dash(crawl, long, (u, n) => b.d(tone, left + u, top, n, 1))
  dash(crawl, long, (u, n) => b.d(tone, right - u - n, bottom - 1, n, 1))
  dash(crawl, high, (u, n) => b.d(tone, right - 1, top + u, 1, n))
  dash(crawl, high, (u, n) => b.d(tone, left, bottom - u - n, 1, n))
}

// What she has just read comes to her: a pale copy that grows thin on the way.
function leap(it, b, w) {
  const u = (w.time - it.at) / leaps
  if (u >= 1 || w.reduced) return
  const h = w.hero
  const ease = u * u
  b.ctx.globalAlpha = 1 - ease
  const x = it.x + (h.x - it.x) * ease
  const y = it.y - it.h + (h.y - 30 - it.y + it.h) * ease - 18 * Math.sin(u * Math.PI)
  spelled(b, it.text, R(x) - long(it.text) / 2, y, 'fresh')
  b.ctx.globalAlpha = 1
}

export function underline(b, read, left, y, long) {
  for (let u = 0; u < long; u += read ? 4 : long)
    b.d(read ? colors.read : colors.fresh, left + u, y, read ? 2 : long, 1)
}

// Letters as large as the ones in the heap, each where the ground has let it come to rest.
function scattered(it, b, w) {
  const read = readBefore(it, w)
  const each = 16
  const left = R(it.x) - (it.text.length * each) / 2
  it.feet ??= [...it.text].map(
    (_, n) => surfaceFrom(w, left + each * (n + 0.5), it.y - 40, 90, 1) ?? it.y,
  )
  let top = Infinity
  for (const [n, letter] of [...it.text].entries()) {
    const y = it.feet[n]
    top = Math.min(top, y - highOf(letter) / 2)
    drawLetter(b, letter, left + each * (n + 0.5), y, read ? 'read' : 'blue', 2)
    underline(b, read, left + each * n + 1, y + 1, each - 2)
  }
  if (wordOf(it.land) === it.text)
    stitched(b, w, left - 4, top - 5, left + it.text.length * each + 4, Math.max(...it.feet) + 3)
}

// What a word is written on, `long` pixels wide with its middle at x. It stands on the line y.
const backs = {
  // The one arm of a signpost.
  post(b, x, y, wideness, foot) {
    const [from, w] = [x - wideness / 2 - 6, wideness + 12]
    b.d('#0e1530', x - 3, y - 25, 7, foot - y + 25)
    b.d('#7a6480', x - 2, y - 24, 5, foot - y + 24)
    b.d('#a58a97', x - 2, y - 24, 1, foot - y + 24)
    b.d('#0e1530', from - 1, y - high - 5, w + 2, high + 13)
    b.d('#c4d3e4', from, y - high - 4, w, high + 11)
    b.d('#f7f7ea', from, y - high - 4, w, 1)
    b.d('#6f86ad', from, y + 5, w, 2)
    for (let n = 0; n < 13; n++) {
      b.d('#0e1530', from - 1 - n, y - high - 5 + n, 1, high + 13 - 2 * n)
      if (n < 12) b.d('#c4d3e4', from - 1 - n, y - high - 3 + n, 1, high + 9 - 2 * n)
    }
  },
  // The plate under a frame that says what belongs there.
  plate(b, x, y, wideness) {
    const [left, w] = [x - wideness / 2 - 4, wideness + 8]
    b.d('#0e1530', left - 1, y - 12, w + 2, 18)
    b.d('#dfe6ee', left, y - 11, w, 16)
    b.d('#ffffff', left, y - 11, w, 1)
    b.d('#a9bfd6', left, y + 4, w, 1)
  },
  // A picture that has never arrived: its frame, a torn corner, and the name of what should be there.
  picture(b, x, y, wideness) {
    const [left, top, w, h] = [x - wideness / 2 - 24, y - 25, wideness + 34, 42]
    b.d('#0e1530', left - 3, top - 3, w + 6, h + 6)
    b.d('#a58a97', left - 2, top - 2, w + 4, h + 4)
    b.d('#fff3d6', left - 2, top - 2, w + 4, 1)
    b.d('#5d4c6c', left - 2, top + h + 1, w + 4, 1)
    b.d('#0e1530', left, top, w, h)
    b.d('#dfe6ee', left + 1, top + 1, w - 2, h - 2)
    b.d('#c4d3e4', left + 1, top + 1, w - 2, 2)
    const [u, v] = [left + 5, top + 8]
    b.d('#3d4f7c', u, v, 13, 15)
    b.d('#f7f7ea', u + 1, v + 1, 11, 13)
    b.d('#5fb7c6', u + 2, v + 2, 9, 6)
    b.d('#fff3bb', u + 3, v + 3, 2, 2)
    b.d('#4a9392', u + 2, v + 8, 9, 4)
    // The tear goes through it from side to side.
    for (let n = 0; n < 13; n++)
      b.d('#dfe6ee', u + n, v + 10 - (n % 4 < 2 ? n % 4 : 3 - (n % 4)) - (n >> 2), 1, 2)
  },
}

const kind = {
  touchedBy: {
    ink(it, w) {
      w.keep(it)
      it.at = w.time
      return copy(it, w, it.text)
    },
    lens: true,
  },
  layer: -1,
  reach: 16,
  start(it) {
    it.at = -9
  },
  prompt: (it) => (wordOf(it.land) === it.text ? null : 'Read'),
  wants: (it) => kind.prompt(it),
  // On a box with buttons it answers only for whoever stands right over it.
  first: (it, w) => (it.over && Math.abs(w.hero.x - it.x) < it.w / 2 + 3 ? 40 : it.over ? -40 : 0),
  use(it, w) {
    spell(it.land, w, it.text)
    w.keep(it)
    it.at = w.time
    w.noise('typewriter', it.x, it.y)
    return 'read'
  },
  paint(it, b, w) {
    if (it.scattered) return scattered(it, b, w)
    const read = readBefore(it, w)
    const wideness = long(it.text)
    const left = R(it.x - wideness / 2)
    const y = R(it.y) - 4
    backs[it.on]?.(b, R(it.x), y, wideness, R(it.y) - (it.dy ?? 0))
    spelled(b, it.text, left, y, read ? 'read' : 'blue')
    underline(b, read, left - 1, y + 2, wideness)
    if (it.land.kept.carbon === it.text) b.d('#b27fc4', left - 4, y - high - 1, 2, high + 5)
    if (wordOf(it.land) === it.text)
      stitched(b, w, left - 4, y - high - 3, left + wideness + 4, y + 6, it.on ? '#9f514b' : undefined)
  },
  near: leap,
}

/**
 * A blue word. E reads it, and from then on it is the word she has. It stays violet, its line dotted.
 *
 *   at(30, 34, word({ id: 'word-snail', text: 'snail', free: true }))
 *
 * - `old` somebody has read it before her: violet from the beginning
 * - `scattered` as large as the letters of the heap, each lying where the ground has stopped it
 * - `over` it stands on something that answers E itself
 * - `on` 'post', 'picture' or 'plate', what it is written on, if the land has not drawn that
 *
 * @param {{ text: string, id: string, old?: boolean, scattered?: boolean, over?: boolean, on?: string,
 *   [more: string]: any }} options
 */
export const word = ({ text, scattered: loose = false, ...more }) => ({
  kind,
  text,
  scattered: loose,
  w: loose ? text.length * 16 : long(text),
  h: loose ? 32 : high + 6,
  ...more,
})
