import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { plain, small, marked } from './letters.js'
import { bold } from './bold.js'
import { voice } from './voice.js'

// Words on squares. Nothing here asks the browser for a font, so a sign, a
// letter and a voice look the same on every machine, and a line that has been
// written once is only copied after that.

// Broken letters live in a corner of the alphabet nobody uses.
const apart = 0xe000
const cream = '#fff3d6'

function sheet(sheets) {
  const glyphs = new Map()
  for (const [names, text] of sheets) {
    const rows = text.split('\n').slice(1)
    let x = 0
    for (const [n, name] of [...names].entries()) {
      const wide = rows[0].split(' ')[n].length
      glyphs.set(name, { wide, rows: rows.map((row) => row.slice(x, x + wide)) })
      x += wide + 1
    }
  }
  return glyphs
}

// The upper half of a letter and its lower half have changed places and lie a
// square aside. It is the same cut for every letter, so it can be learned.
function slipped({ wide, rows }, cut, height) {
  const none = '.'.repeat(wide + 1)
  return {
    wide: wide + 1,
    rows: [
      ...rows.slice(cut, height).map((row) => row + '.'),
      none,
      ...rows.slice(0, cut).map((row) => '.' + row),
      ...rows.slice(height + 1).map((row) => row + '.'),
    ],
  }
}

function fontOf(sheets, { height, below, space, cut, leading, spare = null }) {
  const glyphs = sheet(sheets)
  const fall = new Map()
  function whole(letter) {
    const found = glyphs.get(letter)
    if (found) return found
    const built = marked[letter]
    if (built && glyphs.has(built[0])) {
      const parts = [...built].map((one) => glyphs.get(one))
      const wide = Math.max(...parts.map((part) => part.wide))
      const [base, mark] = parts.map((part) =>
        part.rows.map((row) => ('.'.repeat((wide - part.wide) >> 1) + row).padEnd(wide, '.')),
      )
      return { wide, rows: [...mark, ...base.slice(2)] }
    }
    // A capital has no room for a mark over it.
    const bare = letter.normalize('NFD')[0]
    return glyphs.get(bare.toUpperCase()) ?? spare?.glyph(bare) ?? glyphs.get('?')
  }
  function glyph(letter) {
    let found = fall.get(letter)
    if (found) return found
    const code = letter.charCodeAt(0)
    found =
      code >= apart && code < apart + 128
        ? slipped(whole(String.fromCharCode(code - apart)), cut, height)
        : whole(letter)
    fall.set(letter, found)
    return found
  }
  return { height, below, space, leading, glyph }
}

const everyday = fontOf(plain, { height: 7, below: 2, space: 3, cut: 4, leading: 11 })

// Handwriting that leans: the upper half of each letter lies one square on.
function leaning(glyph) {
  const known = new Map()
  return (letter) => {
    if (known.has(letter)) return known.get(letter)
    const { wide, rows } = glyph(letter)
    const lean = rows.map((row, y) => (y < 4 ? '.' + row : row + '.'))
    // Nothing is gained by leaning a dot.
    const found = wide < 2 ? { wide, rows } : { wide: wide + 1, rows: lean }
    known.set(letter, found)
    return found
  }
}
const loud = (letter) => everyday.glyph(letter.toUpperCase())

const fonts = {
  // The one everything is said and written in.
  plain: everyday,
  // Capitals five squares high, for tags and dials.
  small: fontOf(small, { height: 5, below: 1, space: 3, cut: 3, leading: 7, spare: everyday }),
  // The lettering of the game's own title, for signs.
  bold: fontOf(bold, { height: 9, below: 2, space: 4, cut: 5, leading: 13, spare: everyday }),
  voice: fontOf([...bold, ...voice], {
    height: 9,
    below: 2,
    space: 5,
    cut: 5,
    leading: 16,
    spare: everyday,
  }),
  // A quick grown-up hand, and a child's capitals that will not stand in line.
  lean: { ...everyday, space: 3, glyph: leaning(everyday.glyph) },
  child: { ...everyday, space: 4, leading: 12, glyph: loud, hop: (n) => [0, 1, 0, 0, 1, 2, 1][n % 7] },
}

/** How high a line is, and how far apart two lines lie. */
export const sizeOf = (font = 'plain') => fonts[font]

const widths = new Map()
/** How wide a line of text is in pixels. `font` is `plain`, `lean`, `child`, `small`, `bold` or `voice`. */
export function measure(text, font = 'plain') {
  const key = font + text
  let wide = widths.get(key)
  if (wide === undefined) {
    const { space, glyph } = fonts[font]
    wide = -1
    for (const letter of text) wide += letter === ' ' ? space : glyph(letter).wide + 1
    wide = Math.max(0, wide)
    if (widths.size > 2000) widths.clear()
    widths.set(key, wide)
  }
  return wide
}

// A word longer than a whole line is cut where the line ends. A comma may hang over.
function split(word, width, font) {
  const parts = []
  let part = ''
  for (const letter of word) {
    if (part && !/[.,;:!?…]/.test(letter) && measure(part + letter, font) > width) {
      parts.push(part)
      part = ''
    }
    part += letter
  }
  return [...parts, part]
}

const wrapped = new Map()
/** The lines a text falls into when it may be `width` pixels wide. Line breaks in it are kept. */
export function wrap(text, width = Infinity, font = 'plain') {
  const key = font + width + text
  const known = wrapped.get(key)
  if (known) return known
  const lines = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(' ')) {
      const longer = line ? line + ' ' + word : word
      if (measure(longer.replace(/[.,;:!?…]$/, ''), font) <= width) {
        line = longer
        continue
      }
      if (line) lines.push(line)
      const parts = split(word, width, font)
      line = parts.pop()
      lines.push(...parts)
    }
    lines.push(line)
  }
  if (wrapped.size > 500) wrapped.clear()
  wrapped.set(key, lines)
  return lines
}

/** The same letters with their halves slid apart. Only the handheld shows them whole. */
export const broken = (text) =>
  text.toUpperCase().replace(/[A-Z0-9]/g, (letter) => String.fromCharCode(letter.charCodeAt(0) + apart))

/** What a text says, broken or not, for whoever listens instead of looking. */
export const whole = (text) =>
  text.replace(/[\ue000-\ue07f]/g, (letter) => String.fromCharCode(letter.charCodeAt(0) - apart))

const isBroken = (text) => /[\ue000-\ue07f]/.test(text)

const images = new Map()
const most = 400

function drawn(text, color, font) {
  const key = font + color + text
  let image = images.get(key)
  if (image) return image
  const { height, below, space, glyph, hop } = fonts[font]
  image = canvas(Math.max(1, measure(text, font)), height + below)
  const ctx = image.getContext('2d')
  ctx.fillStyle = color
  let x = 0
  for (const [n, letter] of [...text].entries()) {
    if (letter === ' ') {
      x += space
      continue
    }
    const { wide, rows } = glyph(letter)
    const down = hop?.(n) ?? 0
    for (const [y, row] of rows.entries()) {
      for (let i = 0; i < wide; i++) {
        const from = i
        while (row[i] === '#') i++
        if (i > from) ctx.fillRect(x + from, y + down, i - from, 1)
      }
    }
    x += wide + 1
  }
  if (images.size >= most) images.delete(images.keys().next().value)
  images.set(key, image)
  return image
}

// Letter by letter: what lies in the light of the handheld is whole.
function mending(ctx, line, x, y, color, font, clear) {
  const { space, height } = fonts[font]
  for (const letter of line) {
    if (letter === ' ') {
      x += space
      continue
    }
    const wide = measure(letter, font)
    const shown = clear(x + wide / 2, y + height / 2) ? whole(letter) : letter
    ctx.drawImage(drawn(shown, color, font), x, y)
    x += wide + 1
  }
}

/**
 * Writes text and returns how high it became. `y` is the top of the capitals;
 * `x` is the left edge, the middle or the right edge, as `align` says.
 *
 * @param {any} b a brush or a canvas context
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {{ color?: string, width?: number, align?: 'left' | 'center' | 'right',
 *   font?: 'plain' | 'lean' | 'child' | 'small' | 'bold' | 'voice', shade?: string, leading?: number, shown?: number,
 *   clear?: ((x: number, y: number) => boolean) | null }} [options]
 *   `width` wraps, `shade` is a second colour one pixel below, `shown` stops after so many
 *   letters, `clear` tells where broken letters are seen whole
 */
export function write(b, text, x, y, options = {}) {
  const {
    color = cream,
    width,
    align = 'left',
    font = 'plain',
    shade,
    shown = Infinity,
    clear,
  } = options
  const ctx = b.ctx ?? b
  const { height, below } = fonts[font]
  const leading = options.leading ?? fonts[font].leading
  const lines = wrap(text, width, font)
  let left = shown
  for (const [n, line] of lines.entries()) {
    if (left <= 0) break
    const wide = measure(line, font)
    const at = Math.round(align === 'left' ? x : align === 'right' ? x - wide : x - wide / 2)
    const top = Math.round(y) + n * leading
    const seen = left < line.length ? measure(line.slice(0, left), font) : wide
    left -= line.length + 1
    if (!seen) continue
    if (clear && isBroken(line)) {
      mending(ctx, line, at, top, color, font, clear)
      continue
    }
    const tall = height + below
    const press = (tone, dy) =>
      ctx.drawImage(drawn(line, tone, font), 0, 0, seen, tall, at, top + dy, seen, tall)
    if (shade) press(shade, 1)
    press(color, 0)
  }
  return (lines.length - 1) * leading + height
}

/** Where the handheld looks at broken words near a place, or null when it does not. */
export function seer(w, x, y) {
  const { hero } = w
  if (!hero?.old || Math.hypot(hero.x - x, hero.y - y) > 260) return null
  return w.gear.tools.handheld.sees
}
