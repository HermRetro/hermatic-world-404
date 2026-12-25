import { ink, rose, red, cream } from '../../../../art/brush.js'
import { collect, register } from '../../text/pages.js'
import { measure, seer, sizeOf, whole, wrap, write } from '../../text/write.js'
import { prompts } from '../../../words.js'

// Everything in the world that has words on it. What can be read from where she
// stands is written on the thing itself. What needs a closer look answers E.
const near = 46

// Wood, metal and stone to write on: body, lit part, shaded part, letters, the shade of the letters.
export const stuffs = {
  wood: ['#9f514b', rose, '#6d3945', '#fff3d6', '#452b3e'],
  pale: ['#d48a59', '#e8a86e', '#9f514b', '#2a2140', '#e8a86e'],
  teal: ['#30546a', '#4a9392', '#223a55', '#fff3d6', '#1b2a45'],
  brass: ['#d48a3f', '#efa855', '#98544e', '#2a2140', '#ffcc87'],
  blue: ['#2c4a86', '#4a72ae', '#1d2f60', '#fff3d6', '#1d2f60'],
  white: ['#d8cfc6', cream, '#9a90a4', '#2a2140', '#fff3bb'],
  red: [red, '#d9655a', '#763853', '#fff3d6', '#5f2c40'],
  stone: ['#6a6787', '#8f8ba4', '#454163', ink, '#a29db5'],
}

export const sizeOfText = (text, font, width) => {
  const lines = wrap(text, width, font)
  const { leading, height } = sizeOf(font)
  return {
    w: Math.max(...lines.map((line) => measure(line, font))),
    h: (lines.length - 1) * leading + height,
    lines,
  }
}

/**
 * What the kind of a thing on the wall needs when there is more to read on it with E, or nothing without
 * `leaves`. `paper` is what she then has in her book, so it wants an `id`; check.mjs says so.
 */
export function readable({ id, title, look, leaves }) {
  if (!leaves) return {}
  const paper = register({ id, title, look, leaves: [leaves].flat() })
  return {
    paper,
    prompt: () => prompts.read,
    use(it, w) {
      collect(w, paper)
      w.read(paper)
      return 'read'
    },
  }
}

// Whoever does not see the picture is told what stands beside her, once each time she comes. What is
// only there on the other page is not beside her, and what has no text (null) is passed over.
export function mention(it, w, text) {
  const { hero } = w
  const beside =
    !!text &&
    w.here(it) &&
    Math.abs(hero.x - it.x) < near + it.w / 2 &&
    hero.y > it.y - it.h - 30 &&
    hero.y < it.y + 70
  if (beside && !it.beside) w.beside = { text: whole(text), until: w.time + 6 }
  it.beside = beside
}

/** Letters on a thing in the world. Broken ones are whole where the handheld looks. */
export const inscribe = (b, w, text, x, y, options) =>
  write(b, text, x, y, { align: 'center', ...options, clear: seer(w, x, y) })

const screens = { x: 1280, y: 720 }
/**
 * Whoever sits still sees a paper glint, also from two screens away: a small ring where it lies, or at
 * the edge of the picture it lies behind. What is hidden behind a false wall keeps quiet.
 */
export function beckon(it, w) {
  if (w.quiet < 1 || w.time < (it.glints ?? 0)) return
  const { hero } = w
  if (Math.abs(it.x - hero.x) > screens.x || Math.abs(it.y - hero.y) > screens.y) return
  if (!w.here(it) || w.covered(it)) return
  it.glints = w.time + 3
  // Nobody hears it: it is only in the list of what she notices.
  w.rings.push({ name: 'glint', x: it.x, y: it.y - it.h / 2, range: 1, at: w.time })
}
