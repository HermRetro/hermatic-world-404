import { ink, plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { collect, register } from '../../text/pages.js'
import { stoppedAt } from '../../text/cut.js'
import { prompts } from '../../../words.js'

const covers = {
  red: [red, '#d9655a', '#763853'],
  teal: ['#30546a', '#4a9392', '#223a55'],
  violet: [violet, '#857d96', plum],
  brown: ['#98544e', '#c57351', '#603449'],
}

function openBook(b, x, y, [body, lit, shade]) {
  b.d(ink, x - 15, y - 8, 31, 9)
  b.d(shade, x - 14, y - 2, 29, 2)
  b.d(body, x - 14, y - 7, 1, 6)
  b.d(lit, x + 14, y - 7, 1, 6)
  for (const side of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const u = side > 0 ? x + 1 + i : x - 1 - i
      const v = y - 7 - (i > 1 && i < 8 ? 1 : 0)
      b.d(ink, u, v - 1)
      b.d(side > 0 ? cream : '#f3e0bb', u, v, 1, 5)
      b.d('#cfa982', u, y - 3)
    }
  for (const v of [-6, -4]) {
    b.d('#857d96', x - 11, y + v, 7)
    b.d('#857d96', x + 4, y + v, 7 + v)
  }
  b.d(shade, x, y - 7, 1, 5)
}

function shutBook(b, x, y, [body, lit, shade]) {
  b.d(ink, x - 10, y - 7, 20, 7)
  b.d(body, x - 9, y - 6, 18, 2)
  b.d(lit, x - 9, y - 6, 15)
  b.d(cream, x - 7, y - 4, 16, 2)
  b.d('#cfa982', x - 7, y - 3, 16)
  b.d(shade, x - 9, y - 4, 2, 3)
  b.d(shade, x - 9, y - 2, 18)
  b.d(peach, x + 3, y - 2, 2, 3)
}

function lectern(b, x, y) {
  b.d(ink, x - 9, y - 4, 18, 4)
  b.d('#6d3945', x - 8, y - 3, 16, 2)
  b.d(rose, x - 8, y - 3, 13)
  b.d(ink, x - 3, y - 20, 6, 17)
  b.d('#9f514b', x - 2, y - 20, 4, 17)
  b.d(rose, x - 2, y - 20, 1, 17)
  b.d(ink, x - 4, y - 12, 8, 3)
  b.d(peach, x - 3, y - 11, 5)
  b.d(ink, x - 15, y - 24, 30, 6)
  b.d('#9f514b', x - 14, y - 23, 28, 4)
  b.d(peach, x - 14, y - 23, 25)
  b.d('#6d3945', x - 14, y - 20, 28)
}

/**
 * A whole book that stays where it is. It falls open where she left off.
 *
 * - `id`, `title`, `leaves`, `look` as for `note`; `leaves` may be `(w) => […]` for a book that is still
 *   being written
 * - `on` 'lectern' (open on a stand) or 'shelf' (shut, lying on whatever is under it: move it with `dy`)
 * - `cover` 'red', 'teal', 'violet' or 'brown'
 * @param {{ id: string, leaves: any, title?: string, look?: string, on?: string, cover?: string, [more: string]: any }} options
 */
export function book({
  id,
  title,
  leaves,
  look = 'letter',
  on = 'lectern',
  cover = 'brown',
  sets,
  ...more
}) {
  const written = typeof leaves === 'function' ? leaves : () => leaves
  const page = register({ id, title, look, leaves })
  const face = still(36, 36, (b, w, h) => {
    if (on !== 'lectern') return shutBook(b, w >> 1, h, covers[cover])
    lectern(b, w >> 1, h)
    openBook(b, w >> 1, h - 23, covers[cover])
  })
  return {
    ...more,
    id,
    w: 22,
    h: on === 'lectern' ? 33 : 8,
    kind: {
      layer: 0,
      reach: 13,
      start(it) {
        it.open ??= null
      },
      prompt: (it, w) => (w.meets(it) ? prompts.read : null),
      use(it, w) {
        collect(w, page)
        if (sets) w.set(it.land, sets, true, true)
        w.read({ ...page, leaves: written(w), place: it.open ? stoppedAt(it.open) : undefined })
        it.open = w.paper
        return 'read'
      },
      paint(it, b, w) {
        if (w.meets(it)) face(b.ctx, it.x, it.y)
      },
    },
  }
}
