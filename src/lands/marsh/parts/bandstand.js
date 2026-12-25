import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { write } from '../../kit/text/write.js'

// Where three frogs sit now, three gentlemen used to stand and play: piccolo, horn and tuba, from high to low.
// They play the same seven notes all day, off a sheet whose notes are lamps on posts.
const R = Math.round
const beat = 0.62
const rest = 3
/** Which note it is just now, or -1 between two times. */
const noteNow = (song, w) => {
  const n = Math.floor((w.time % (song.length * beat + rest)) / beat)
  return n < song.length ? n : -1
}
const [brass, shine, dark] = ['#ffcc87', '#fff3bb', '#8a4a4a']

const figure = (size) =>
  still(44, 52, (b, w, h) => {
    const x = w / 2
    const wide = [6, 8, 11][size]
    const tall = [15, 18, 17][size]
    for (const side of [-1, 1]) {
      b.d(ink, x + side * 4 - 3, h - 13, 6, 13)
      b.d('#694459', x + side * 4 - 2, h - 13, 4, 11)
    }
    // A tailcoat, a white front, a collar, and a face that is mostly moustache.
    b.d(ink, x - wide - 1, h - 12 - tall, 2 * wide + 2, tall + 2)
    b.d('#41234b', x - wide, h - 12 - tall, 2 * wide, tall)
    b.d(ink, x - wide - 3, h - 14, 5, 8)
    b.d('#fff3bb', x - 2, h - 12 - tall, 5, tall - 5)
    const head = h - 12 - tall
    b.d(ink, x - 6, head - 12, 12, 13)
    b.d('#e2c79a', x - 5, head - 11, 10, 11)
    b.d(ink, x - 3, head - 8, 2, 2)
    b.d(ink, x + 2, head - 8, 2, 2)
    b.d(dark, x - 4, head - 5, 9, 2)
    b.d(ink, x - 9, head - 13, 18, 3)
    b.d(ink, x - 6, head - 20, 12, 8)
    b.d('#c57351', x - 6, head - 15, 12, 2)
  })
const figures = [figure(0), figure(1), figure(2)]

function instrument(b, x, y, size, up) {
  if (size === 0) {
    b.d(ink, x + 3, y - 32 - up, 20, 4)
    b.d(shine, x + 4, y - 31 - up, 18, 2)
    for (let n = 0; n < 4; n++) b.d(ink, x + 9 + n * 3, y - 31 - up, 1, 1)
    return
  }
  const [r, bell] = size === 1 ? [7, 8] : [9, 13]
  const [cx, cy] = [x + r + 3, y - (size === 1 ? 24 : 20) - up]
  b.disk(ink, cx, cy, r + 1)
  b.disk(brass, cx, cy, r)
  b.disk('#41234b', cx, cy, r - 3)
  b.d(ink, x + 2, y - 33 - up, 4, 10)
  b.d(brass, x + 3, y - 33 - up, 2, 10)
  // The bell of it: the horn looks aside, the tuba looks up.
  for (let v = 0; v < bell; v++) {
    const half = 2 + R((v / bell) ** 2 * (size === 1 ? 6 : 8))
    if (size === 1) {
      b.d(ink, cx + r + v - 2, cy - half - 1, 1, 2 * half + 2)
      b.d(v > bell - 3 ? shine : brass, cx + r + v - 2, cy - half, 1, 2 * half)
    } else {
      b.d(ink, cx + r - half - 1, cy - v - 3, 2 * half + 2, 1)
      b.d(v > bell - 3 ? shine : brass, cx + r - half, cy - v - 3, 2 * half, 1)
    }
  }
}

const player = {
  step(it, w) {
    const n = noteNow(it.song, w)
    if (n === it.was) return
    it.was = n
    if (!w.hero.old || n < 0 || it.song[n] !== it.note || Math.abs(w.hero.x - it.x) > 200) return
    w.play(it, it.note, { name: 'verse', sound: 'organ', up: 34, range: 160 })
  },
  paint(it, b, w) {
    const n = noteNow(it.song, w)
    const up = n >= 0 && it.song[n] === it.note ? 3 : 0
    const y = it.y - (up ? 1 : 0)
    figures[it.size](b.ctx, it.x, y)
    instrument(b, R(it.x), y, it.size, up)
  },
}

/** `size` 0 plays the piccolo, 1 the horn, 2 the tuba, whenever `note` comes in `song`. */
export const musician = (options) => ({ kind: player, era: 'then', w: 30, h: 50, was: -1, ...options })

// ---- the sheet

const [broad, high] = [76, 58]
const heights = { 0: 7, 2: 14, 4: 21 }
const paper = still(broad + 4, high + 12, (b, w, h) => {
  const x = w / 2
  for (const side of [-1, 1]) b.line(ink, x + side * 12, h - 16, x + side * 20, h - 1, 3)
  b.d(ink, x - broad / 2 - 1, 0, broad + 2, high + 1)
  b.d('#fff9e0', x - broad / 2, 1, broad, high - 1)
  b.d('#c9ab8a', x - broad / 2, high - 3, broad, 2)
})

const sheet = {
  layer: -1,
  start: (it) => (it.beside = false),
  step: (it, w) => mention(it, w, it.text),
  paint(it, b, w) {
    const [x, top] = [R(it.x), it.y - high - 12]
    paper(b.ctx, x, it.y)
    write(b, it.text, x, top + 4, { font: 'small', align: 'center', color: ink, width: broad - 6 })
    // Boards, and on them seven lamps: high, middle and low.
    const foot = top + high - 6
    b.d(ink, x - 35, foot, 70, 2)
    const now = noteNow(it.song, w)
    for (const [n, note] of it.song.entries()) {
      const u = x - 30 + n * 10
      const y = foot - heights[note]
      b.d(ink, u, y, 1, heights[note])
      b.d(ink, u - 2, y - 4, 5, 5)
      b.d(n === now ? ink : '#fff9e0', u - 1, y - 3, 3, 3)
    }
  },
}
/** The sheet they play from: `text` over `song`, whose notes are 0, 2 and 4 for low, middle and high. */
export const music = (options) => ({
  id: 'music',
  kind: sheet,
  era: 'then',
  w: broad,
  h: high,
  ...options,
})
