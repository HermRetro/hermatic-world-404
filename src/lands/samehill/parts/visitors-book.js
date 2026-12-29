import { still } from '../../kit/paint/decor.js'
import { note } from '../../kit/parts/notes/note.js'
import { glint } from '../../kit/parts/finds/moment.js'
import { cream, peach } from '../../../art/brush.js'
import { lamp } from '../look/colours.js'

// The visitors' book of the last roof before the fog. It hangs from the counter by a string, so that nobody
// takes it along, and stays there when she has read it.
const ink = '#0e1226'
const R = Math.round

const book = still(24, 30, ({ d, line }, w, h) => {
  const [x, y] = [4, h - 13]
  line(ink, 12, 0, 12, y, 1)
  for (let v = 0; v < y; v += 3) d(cream, 12, v, 1, 2)
  d(ink, x, y, 16, 13)
  d(lamp[0], x + 1, y + 1, 14, 11)
  d(lamp[1], x + 1, y + 1, 14, 1)
  d('#694459', x + 1, y + 1, 2, 11)
  // The leaves at its edge, and a sign on the cover: a round hill and one lamp.
  d('#d9cfd0', x + 14, y + 2, 1, 9)
  d(peach, x + 5, y + 8, 7, 1)
  d(peach, x + 6, y + 7, 5, 1)
  d(cream, x + 8, y + 4, 1, 3)
})

const page = note({ id: 'page:visitors-6', lies: 'pinned', stays: true })
export const visitorsBook = {
  ...page,
  h: 24,
  reach: 9,
  dx: -3,
  kind: {
    ...page.kind,
    paint(it, b, w, t) {
      const sway = w.reduced ? 0 : R(Math.sin(t * 0.9) * 0.6)
      book(b.ctx, R(it.x) + sway, R(it.y) - 4)
      if (!w.kept(it)) glint(b, w, R(it.x) + 2, R(it.y) - 8, 10, 12)
    },
  },
}
