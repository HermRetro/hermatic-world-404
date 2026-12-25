import { ink } from '../../../art/brush.js'
import { notesOf, colorOf, markOf } from '../tunes.js'
import { tones } from './oldpage.js'

// The small console she finds, drawn from outside: its case, its cartridges and buttons, and what it makes of
// a sound. What its screen shows is painted by oldpage.js.
const shell = { light: '#e4dfe2', face: '#a9a3b2', shade: '#6d6782', dark: '#403c58' }

/**
 * The grey case around the picture. `lamp` is the little light, `labels` the
 * calls in her case and `chosen` which of them is in the slot.
 */
export function casing(b, { x, y, w, h }, { lamp, labels, chosen }) {
  const { d } = b
  // Four bars, so that the picture stays free.
  const bar = (color, u, v, p, q) => d(color, x + u, y + v, p, q)
  bar(ink, -4, -5, w + 8, 1)
  bar(ink, -5, -4, 1, h + 16)
  bar(ink, w + 4, -4, 1, h + 16)
  bar(ink, -4, h + 12, w + 8, 1)
  bar(shell.light, -4, -4, w + 8, 1)
  bar(shell.light, -4, -4, 1, h + 14)
  bar(shell.face, -3, -3, w + 6, 2)
  bar(shell.face, -3, -3, 2, h + 14)
  bar(shell.face, w + 1, -3, 2, h + 14)
  bar(shell.shade, w + 3, -3, 1, h + 15)
  bar(shell.face, -3, h + 1, w + 6, 10)
  bar(shell.shade, -4, h + 11, w + 8, 1)
  bar(ink, -1, -1, w + 2, 1)
  bar(ink, -1, 0, 1, h)
  bar(ink, w, 0, 1, h)
  bar(shell.light, -1, h, w + 2, 1)
  // A lamp, and four slits for the sound.
  bar(ink, 2, h + 4, 4, 4)
  bar(lamp, 3, h + 5, 2, 2)
  for (let i = 0; i < 4; i++) bar(shell.dark, w - 14 + i * 3, h + 4 + (i % 2), 1, 4)
  const middle = x + (w >> 1)
  for (const [i, call] of labels.entries()) {
    const step = i - chosen
    if (!step || Math.abs(step) > 3) continue
    const u = middle + step * 7 + Math.sign(step) * 2
    d(ink, u - 3, y + h + 5, 6, 5)
    d(shell.dark, u - 2, y + h + 6, 4, 3)
    d(colorOf(call), u - 2, y + h + 6, 4, 1)
  }
  if (labels.length) label(b, labels[chosen], middle, y + h + 13)
}

/** A cartridge with its label, eleven wide and twelve tall, standing on `y`. */
export function label(b, call, x, y) {
  const { d } = b
  d(ink, x - 6, y - 12, 12, 12)
  d(shell.face, x - 5, y - 12, 10, 11)
  d(shell.light, x - 5, y - 12, 10, 1)
  d(ink, x - 4, y - 10, 9, 9)
  d(colorOf(call), x - 4, y - 10, 9, 9)
  mark(b, call, x - 3, y - 9, ink)
}

/** The seven by seven picture of a tune or a sound. */
function mark(b, call, x, y, color) {
  for (const [v, row] of markOf(call).entries())
    for (let u = 0; u < 7; u++) if (row[u] === '#') b.d(color, x + u, y + v)
}

/** The console itself, eight by twelve, as it lies in a hand. `lit` is its screen. */
export function handset(b, x, y, lit) {
  const { d } = b
  d(ink, x - 5, y - 12, 10, 13)
  d(shell.face, x - 4, y - 11, 8, 11)
  d(shell.light, x - 4, y - 11, 8, 1)
  d(shell.light, x - 4, y - 11, 1, 10)
  d(ink, x - 3, y - 10, 6, 5)
  d(lit ? tones[3] : tones[1], x - 2, y - 9, 4, 3)
  d(shell.dark, x - 3, y - 3, 3, 1)
  d(shell.dark, x - 2, y - 4, 1, 3)
  d('#a45658', x + 1, y - 2)
  d('#a45658', x + 2, y - 3)
}

/** A round button to press, over something that only answers through the screen. */
export function button(b, x, y, t) {
  const { d, disk } = b
  const down = Math.sin(t * 5) > 0.3 ? 1 : 0
  disk(ink, x, y + 1, 6)
  disk(tones[1], x, y, 5)
  disk(tones[3], x, y - 1 + down, 4)
  for (const [u, v, w, h] of [
    [-1, -3, 3, 1],
    [-2, -2, 1, 4],
    [2, -2, 1, 4],
    [-1, -1, 3, 1],
  ])
    d(tones[0], x + u, y + v + down, w, h)
}

/** A circle of dots: how far a sound has come. */
export function ring(b, x, y, radius, color) {
  const dots = Math.max(12, Math.round(radius * 0.55))
  for (let i = 0; i < dots; i++) {
    const a = (i / dots) * 2 * Math.PI
    b.d(color, x + radius * Math.cos(a), y + radius * Math.sin(a), 1 + ((i & 3) === 0 ? 1 : 0), 1)
  }
}

/**
 * The notes of a call, rising one after another as they are heard: high ones
 * higher, long ones with a tail. `age` is the time since the call began, `most`
 * how many of its notes are played.
 */
export function rising(b, call, x, y, age, still = false, most = Infinity) {
  const color = colorOf(call)
  for (const [i, note] of notesOf(call).entries()) {
    const old = age - note.at
    if (i >= most || old < 0 || old > note.long + 0.7) continue
    const u = x + i * 9 - 8
    const v = y - 4 - note.degree * 3 - (still ? 0 : Math.round(old * 9))
    const { d } = b
    if (old > note.long + 0.35) {
      d(color, u, v)
      continue
    }
    d(ink, u - 3, v - 2, 6, 5)
    d(ink, u + 1, v - 8, 3, 8)
    d(color, u - 2, v - 1, 4, 3)
    d(color, u + 2, v - 7, 1, 8)
    if (note.long > 0.6) d(color, u + 3, v - 6, 2, 1)
  }
}
