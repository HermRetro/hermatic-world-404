import { ink, peach } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { sheets } from '../../text/paper.js'
import { collect, has, register } from '../../text/pages.js'
import { beckon } from './shared.js'
import { prompts } from '../../../words.js'

// How a paper is found. Each is drawn with the middle of its foot at 0, 0; `lift`
// is a corner that the draught turns up.
const found = {
  flat(b, [face, lit, shade], [, second], lift) {
    b.d(ink, -8, -4, 16, 4)
    b.d(ink, -6, -5, 13, 5)
    b.d(shade, -7, -2, 14)
    b.d(face, -7, -3, 14)
    b.d(face, -5, -4, 11)
    b.d(lit, -5, -4, 8)
    b.d(second, -3, -3, 5)
    if (!lift) return
    b.d(ink, 3, -8, 6, 5)
    b.d(lit, 4, -7, 3, 3)
    b.d(shade, 6, -6, 2, 2)
  },
  pinned(b, tones, inks, lift) {
    slip(b, tones, inks, -7, -44, 14, 17, lift)
    b.d('#e17c50', -1, -43, 3, 3)
    b.d(peach, -1, -43)
  },
  // Pushed into a gap between two stones, about where a hand reaches.
  crack(b, [face, lit, shade], [, second], lift) {
    b.d(ink, -10, -27, 7, 2)
    b.d(ink, -5, -26, 14, 3)
    b.d(ink, 6, -24, 6, 2)
    for (let i = 0; i < 9; i++) {
      const y = -34 + i
      b.d(ink, -5 + (i >> 2), y, 11)
      b.d(face, -4 + (i >> 2), y, 9)
      b.d(shade, 4 + (i >> 2), y)
    }
    b.d(ink, -5, -35, 11)
    b.d(lit, -4, -34, 8)
    b.d(second, -2, -31, 5)
    b.d(second, -1, -29, 4)
    if (lift) b.d(lit, 3, -36, 3, 3)
  },
  bottle(b, [face, lit]) {
    b.d(ink, -9, -8, 14, 8)
    b.d(ink, -10, -7, 16, 6)
    b.d(ink, 5, -6, 7, 5)
    b.d('#30546a', -9, -7, 14, 6)
    b.d('#4a9392', 5, -5, 4, 3)
    b.d(face, -6, -5, 9, 3)
    b.d(lit, -6, -5, 9)
    b.d('#99e3ca', -8, -7, 10)
    b.d('#d48a59', 9, -5, 2, 3)
  },
  // Somebody had time to fold.
  boat(b, [face, lit, shade], [, second]) {
    for (let i = 0; i < 5; i++) {
      b.d(ink, -11 + i, -5 + i, 22 - 2 * i)
      if (i < 4) b.d(i < 2 ? face : shade, -10 + i, -5 + i, 20 - 2 * i)
    }
    for (let i = 0; i < 9; i++) {
      const half = (i * 3) >> 2
      b.d(ink, -half - 1, -14 + i, 2 * half + 3)
      b.d(face, -half, -14 + i, half + 1)
      b.d(shade, 1, -14 + i, half)
    }
    b.d(lit, -10, -5, 5)
    b.d(lit, 6, -5, 4)
    b.d(second, -3, -7, 3)
  },
}

function slip(b, [face, lit, shade], [ink1, second], x, y, w, h, lift) {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(face, x, y, w, h)
  b.d(lit, x, y, w)
  b.d(shade, x, y + h - 1, w)
  b.d(second, x + 3, y + 5, w - 7)
  for (let v = 7; v < h - 2; v += 2) b.d(ink1, x + 2, y + v, w - 5 - ((v * 5) % 4))
  if (!lift) return
  b.d(ink, x + w - 5, y + h - 4, 7, 6)
  b.d(lit, x + w - 4, y + h - 4, 4, 3)
  b.d(shade, x + w - 2, y + h - 3, 3, 3)
}

const highs = { flat: 9, pinned: 46, crack: 38, bottle: 10, boat: 15 }

/**
 * Something small to read: a page, a letter, a torn note. She finds it, reads it with E and keeps it
 * for good in her book. While she sits still it glints, also from two screens away.
 *
 * - `id` its name for the save and the book. A page made with `journal` already has one
 * - `leaves` a text, a leaf or a list of them. A leaf is `{ title, text, by, art(pen, w, h), tall, shows }`:
 *   `art` draws with the pen of `text/sketch.js`, `tall` px high, and `shows` tells it to whoever cannot see it
 * - `look` the paper: letter, torn, postcard, map, tape, ledger, child, slate, night, cookery, notice, blue, old
 * - `lies` 'flat', 'pinned' to the wall, stuck in a 'crack' of it, in a 'bottle' or folded into a 'boat'
 * - `stays` she reads it where it is and leaves it there
 * - `sets` a signal once it has been read, for good
 * - `when` it is only there while that holds
 * @param {{ id: string, leaves?: any, look?: string, lies?: string, [more: string]: any }} options
 */
export function note({
  id,
  title,
  leaves,
  look = 'letter',
  lies = 'flat',
  stays = false,
  sets,
  of,
  ...more
}) {
  const draw = found[lies]
  if (!draw) throw Error(id + ' cannot lie like ' + lies)
  const page = register({ id, title, look, of, leaves: [leaves].flat() })
  const { tones, inks } = sheets[look]
  const faces = [false, true].map((lift) =>
    still(30, 50, (b, w, h) => {
      b.ctx.translate(w >> 1, h)
      draw(b, tones, inks, lift)
    }),
  )
  const there = (it, w) => w.meets(it) && (stays || !has(w, id))
  return {
    ...more,
    id,
    w: 16,
    h: highs[lies],
    kind: {
      layer: 0,
      reach: 13,
      always: !stays,
      start: (it) => (it.glints = 0),
      step: (it, w) => !stays && there(it, w) && beckon(it, w),
      prompt: (it, w) => (there(it, w) ? prompts.read : null),
      use(it, w) {
        if (!stays && !has(w, id))
          w.puff({ x: it.x, y: it.y - it.h + 6, count: 4, colors: [tones[1], '#c5b6b1'], speed: 20 })
        collect(w, page)
        if (sets) w.set(it.land, sets, true, true)
        w.read(page)
        return 'read'
      },
      paint(it, b, w, t) {
        if (!there(it, w)) return
        // Two short breaths of wind, then a long nothing.
        const u = (t + it.homeX * 0.13) % 4.6
        const lift = w.reduced || u < 0.35 || (u > 0.6 && u < 0.85)
        faces[Number(lift)](b.ctx, it.x, it.y)
      },
    },
  }
}
