import { ink, red, peach, cream } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'
import { still } from '../../paint/decor.js'
import { write } from '../../text/write.js'
import { collect, register } from '../../text/pages.js'
import { sizeOfText, mention } from './shared.js'

const R = Math.round

const prints = {
  // The night train, on time.
  rail: {
    tones: ['#2c3f68', '#5a86b8', '#1b2a55', '#ffcc87'],
    art({ d, disk }, w, h) {
      disk('#fff3bb', w - 11, 11, 6)
      disk('#ffcc87', w - 10, 12, 4)
      for (let i = 0; i < 9; i++) d('#fff3d6', 3 + speck(i, 1) * (w - 8), 3 + speck(i, 2) * (h - 22))
      for (let x = 0; x < w; x++) d('#1b2142', x, h - 13 - 4 * Math.abs(Math.sin(x * 0.17)), 1, 17)
      for (const [i, u] of [2, 13, 24].entries()) {
        d(ink, u - 1, h - 15, 12, 9)
        d(i < 2 ? red : '#e17c50', u, h - 14, 10, 6)
        d(peach, u, h - 14, 10)
        for (const x of [2, 6]) d(cream, u + x, h - 12, 2, 2)
        d(ink, u + 1, h - 7, 3, 3)
        d(ink, u + 6, h - 7, 3, 3)
      }
      d('#e69468', 0, h - 4, w)
      for (let x = 2; x < w; x += 9) d(ink, x, h - 3, 2, 3)
    },
  },
  lost: {
    tones: ['#f3e0bb', '#fff6dc', '#cfa982', '#a45658'],
    art({ d }, w, h) {
      // One glove, left.
      const [x, y] = [(w >> 1) - 1, h - 2]
      for (const [u, tall] of [
        [-7, 19],
        [-3, 23],
        [1, 22],
        [5, 17],
      ]) {
        d(ink, x + u - 1, y - tall - 1, 5, tall)
        d('#4a9392', x + u, y - tall, 3, tall - 5)
        d('#99e3ca', x + u, y - tall, 1, tall - 6)
      }
      d(ink, x - 8, y - 14, 17, 14)
      d('#4a9392', x - 7, y - 13, 15, 10)
      d(ink, x + 8, y - 13, 6, 6)
      d('#4a9392', x + 8, y - 12, 5, 4)
      d('#fff3d6', x - 7, y - 4, 15, 3)
      for (let i = -6; i < 8; i += 2) d('#cfa982', x + i, y - 4, 1, 3)
      d('#a45658', x - 2, y - 10, 4, 3)
      d('#e8955f', x - 1, y - 9, 1, 1)
    },
  },
  show: {
    tones: ['#763853', '#d9655a', '#4b2440', '#ffcc87'],
    art({ d, disk }, w, h) {
      disk('#efa855', w >> 1, h - 10, 14, 13)
      disk('#ffcc87', w >> 1, h - 10, 11, 10)
      // A frog, about to be famous.
      const x = w >> 1
      d(ink, x - 8, h - 13, 17, 11)
      d(ink, x - 7, h - 17, 5, 6)
      d(ink, x + 3, h - 17, 5, 6)
      d('#4a9392', x - 7, h - 12, 15, 9)
      d('#99e3ca', x - 6, h - 16, 3, 5)
      d('#99e3ca', x + 4, h - 16, 3, 5)
      d(ink, x - 5, h - 15, 1, 2)
      d(ink, x + 5, h - 15, 1, 2)
      d('#99e3ca', x - 7, h - 12, 15)
      d(ink, x - 4, h - 9, 9)
      d(red, x - 3, h - 8, 7, 3)
      d(ink, 0, h - 2, w, 2)
      for (const side of [-1, 1])
        for (let i = 0; i < h - 2; i++) {
          const wide = 8 - R(5 * Math.sin((i / h) * Math.PI))
          d(i % 9 < 6 ? red : '#5f2c40', side < 0 ? 0 : w - wide, i, wide)
        }
      for (let i = 0; i < w; i++) d('#d9655a', i, 0, 1, 3 + R(Math.abs(Math.sin(i * 0.4)) * 2))
    },
  },
  tea: {
    tones: ['#d48a59', '#ffcc87', '#98544e', '#4b2a42'],
    art({ d, disk }, w, h) {
      const x = w >> 1
      disk('#e8a86e', x, h - 12, 16, 14)
      disk(ink, x, h - 10, 11, 9)
      disk('#30546a', x, h - 10, 10, 8)
      disk('#4a9392', x - 2, h - 12, 7, 5)
      d('#99e3ca', x - 7, h - 15, 4)
      d(ink, x + 9, h - 13, 6, 4)
      d(ink, x + 13, h - 17, 4, 6)
      d('#30546a', x + 10, h - 12, 5, 2)
      d('#30546a', x + 14, h - 16, 2, 5)
      d(ink, x - 15, h - 15, 6, 10)
      d('#e8a86e', x - 13, h - 13, 3, 6)
      d(ink, x - 5, h - 20, 11, 3)
      d('#efa855', x - 1, h - 22, 3, 3)
      for (let i = 0; i < 8; i++) d(cream, x + 16 + R(Math.sin(i * 0.9) * 2), h - 20 - i, 2)
    },
  },
  sea: {
    tones: ['#e17c50', '#ffcc87', '#a45658', '#fff3d6'],
    art({ d, disk }, w, h) {
      disk('#fff3bb', w - 13, h - 12, 9)
      d('#30546a', 0, h - 11, w, 11)
      for (let i = 0; i < 12; i++)
        d(i % 3 ? '#4a9392' : '#ffcc87', speck(i, 3) * (w - 9), h - 10 + ((i * 5) % 10), 7)
      d(ink, 6, h - 12, 20, 5)
      d(cream, 8, h - 11, 16)
      d('#98544e', 9, h - 10, 14, 2)
      d(ink, 15, h - 31, 2, 20)
      for (let i = 0; i < 16; i++) {
        d(cream, 14 - (i >> 1), h - 30 + i, (i >> 1) + 1)
        d('#c5b6b1', 17, h - 28 + i, i >> 2)
      }
    },
  },
}

/**
 * A printed poster on the wall: 'rail', 'lost', 'show', 'tea', 'sea', or your own `art(b, w, h)`.
 *
 * - `title` over the picture, `text` in small letters under it
 * - `tones` `[paper, light, shade, letters]` for a print of your own
 * - `worn` a corner has come loose and something is missing from the edge (true by itself)
 * - `leaves` if there is more to read with E, `paper` on which paper, as for `note`
 * - `up` how high its lower edge hangs above the ground
 * @param {Record<string, any>} [options]
 */
export function poster({
  look = 'rail',
  title = '',
  text = '',
  art,
  tones,
  width = 50,
  tall = 36,
  worn = true,
  leaves,
  paper = 'notice',
  up = 24,
  ...more
} = {}) {
  const print = prints[look]
  const [face, lit, shade, letters] = tones ?? print.tones
  const room = width - 8
  const head = title ? sizeOfText(title, 'plain', room).h + 6 : 2
  const foot = text ? sizeOfText(text, 'small', room).h + 6 : 3
  const height = head + tall + foot
  const draw = still(width + 6, height + 6, (b, w, h) => {
    b.ctx.translate(3, h - height - 3)
    b.d(ink, -1, -1, width + 2, height + 2)
    b.d(face, 0, 0, width, height)
    b.d(lit, 0, 0, width)
    b.d(shade, 0, height - 1, width)
    b.d(shade, width - 1, 0, 1, height)
    if (title) write(b, title, width >> 1, 4, { color: letters, align: 'center', width: room })
    b.ctx.save()
    b.ctx.translate(3, head)
    b.ctx.beginPath()
    b.ctx.rect(0, 0, width - 6, tall)
    b.ctx.clip()
    ;(art ?? print.art)(b, width - 6, tall)
    b.ctx.restore()
    if (text)
      write(b, text, width >> 1, head + tall + 3, {
        color: letters,
        align: 'center',
        width: room,
        font: 'small',
      })
    for (const x of [1, width - 3]) b.d('#c5b6b1', x, 1, 2, 2)
    if (!worn) return
    // The lower corner has given up, and a mouse has had an opinion.
    for (let i = 0; i < 6; i++) {
      b.ctx.clearRect(width - 5 + i, height - i - 1, 7 - i, 2)
      b.d(i % 2 ? lit : '#c5b6b1', width - 6 + i, height - i - 2, 2)
      b.d(ink, width - 6 + i, height - i - 1, 2)
    }
    b.ctx.clearRect(-1, height * 0.6, 3, 4)
    b.d(ink, 2, height * 0.6, 1, 4)
  })
  const page =
    leaves && register({ id: more.id, title: title || text, look: paper, leaves: [leaves].flat() })
  return {
    ...more,
    w: width,
    h: height + up,
    kind: {
      layer: -2,
      reach: 4,
      start: (it) => (it.beside = false),
      step: (it, w) => mention(it, w, [title, text].filter(Boolean).join('. ')),
      prompt: () => (page ? 'Read' : null),
      use(it, w) {
        collect(w, page)
        w.read(page)
        return 'read'
      },
      paint: (it, b) => draw(b.ctx, it.x, it.y - up + 3),
    },
  }
}
