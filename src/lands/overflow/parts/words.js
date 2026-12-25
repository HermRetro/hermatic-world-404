import { write, measure, sizeOf } from '../../kit/text/write.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { drawLetter, heightOf, highOf, wide } from '../look/big-letters.js'

export { drawLetter, heightOf, highOf, wide }

// Words that are blue and have a line under them. She has one word at a time, and it is what every caret
// writes for her.
const R = Math.round
const colors = { fresh: '#7ea6e6', read: '#b27fc4' }
const leaps = 0.7

/** The word she has. */
export const wordOf = (land) => land.kept.word

/** Gives her a word. */
export function spell(land, w, text) {
  land.kept.word = text
  w.save()
}

const readBefore = (it, w) => !!it.old || w.kept(it)

// A line that goes round the word she has, a stitch at a time, once a second.
function stitched(b, w, left, top, right, bottom) {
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
  dash(crawl, long, (u, n) => b.d('#fff3bb', left + u, top, n, 1))
  dash(crawl, long, (u, n) => b.d('#fff3bb', right - u - n, bottom - 1, n, 1))
  dash(crawl, high, (u, n) => b.d('#fff3bb', right - 1, top + u, 1, n))
  dash(crawl, high, (u, n) => b.d('#fff3bb', left, bottom - u - n, 1, n))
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
  write(b, it.text, x, y, { font: 'bold', align: 'center', color: '#fff3bb' })
  b.ctx.globalAlpha = 1
}

function underline(b, read, left, y, long) {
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
    const y = it.feet[n] + 3
    top = Math.min(top, y - highOf(letter) / 2)
    drawLetter(b, letter, left + each * (n + 0.5), y, read ? 'read' : 'blue', 2)
  }
  if (wordOf(it.land) === it.text)
    stitched(b, w, left - 4, top - 5, left + it.text.length * each + 4, Math.max(...it.feet) + 3)
}

// What a word is written on, `long` by `high` pixels with its middle at x.
const backs = {
  // The one arm of a signpost.
  post(b, x, y, long, foot) {
    b.d('#0e1530', x - 3, y - 5, 7, foot - y + 5)
    b.d('#7a6480', x - 2, y - 4, 5, foot - y + 4)
    b.d('#a58a97', x - 2, y - 4, 1, foot - y + 4)
    b.d('#0e1530', x - long / 2 - 7, y - 2, long + 14, 18)
    b.d('#c4d3e4', x - long / 2 - 6, y - 1, long + 12, 16)
    b.d('#e4f0f5', x - long / 2 - 6, y - 1, long + 12, 2)
    b.d('#6f86ad', x - long / 2 - 6, y + 13, long + 12, 2)
    for (let n = 0; n < 8; n++) {
      b.d('#0e1530', x - long / 2 - 8 - n, y - 1 + n, 1, 16 - 2 * n)
      b.d('#c4d3e4', x - long / 2 - 7 - n, y + n, 1, 14 - 2 * n)
    }
  },
  // A small plate screwed to the wall.
  plate(b, x, y, long) {
    b.d('#0e1530', x - long / 2 - 8, y - 3, long + 16, 19)
    b.d('#a9bfd6', x - long / 2 - 7, y - 2, long + 14, 17)
    b.d('#e4f0f5', x - long / 2 - 7, y - 2, long + 14, 14)
    for (const side of [-1, 1]) b.d('#6f86ad', x + side * (long / 2 + 5) - 1, y + 5, 2, 2)
  },
}

const kind = {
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
    const long = measure(it.text, it.font)
    const { height } = sizeOf(it.font)
    const left = R(it.x - long / 2)
    const y = R(it.y) - height - 3
    backs[it.on]?.(b, R(it.x), y, long, R(it.y) - (it.dy ?? 0))
    write(b, it.text, left, y, { font: it.font, color: read ? colors.read : colors.fresh })
    underline(b, read, left, y + height + 1, long)
    if (wordOf(it.land) === it.text) stitched(b, w, left - 4, y - 4, left + long + 4, y + height + 5)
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
 * - `on` 'post' or 'plate', what it is written on, if the land has not drawn that
 * - `font` as for `write`
 *
 * @param {{ text: string, id: string, old?: boolean, scattered?: boolean, over?: boolean, on?: string, font?: string,
 *   [more: string]: any }} options
 */
export const word = ({ text, font = 'bold', scattered: loose = false, ...more }) => ({
  kind,
  text,
  font,
  scattered: loose,
  w: loose ? text.length * 16 : measure(text, font),
  h: loose ? 32 : sizeOf(font).height + 5,
  ...more,
})
