import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { load } from '../../kit/parts/loads/load.js'
import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { hound } from '../parts/hound.js'
import { unborn } from '../parts/legs.js'
import { tick } from '../parts/tick.js'
import { labels } from '../texts.js'

// 9. Ask her. The dog has no legs yet, and nobody knows how long they should be. What runs out of its belly is the
// answer. On the page that somebody has pinned up here a small girl stands on a book, and there lies the book.
const book = load({
  name: 'perspective',
  w: 22,
  h: 16,
  weight: 0.8,
  solid: true,
  paint({ d }) {
    d(ink, 0, 0, 22, 16)
    d('#a45658', 1, 1, 20, 3)
    d('#a45658', 1, 12, 20, 3)
    d('#7a3a4c', 1, 1, 4, 14)
    d('#ffcc87', 1, 1, 20, 1)
    d('#ffcc87', 2, 6, 2, 1)
    d('#ffcc87', 2, 9, 2, 1)
    for (const [y, tone] of [
      [4, '#dcd9cf'],
      [5, '#fff5d9'],
      [6, '#dcd9cf'],
      [7, '#fff5d9'],
      [8, '#c5b6b1'],
      [9, '#fff5d9'],
      [10, '#dcd9cf'],
      [11, '#c5b6b1'],
    ])
      d(tone, 5, y, 15, 1)
  },
})

export const askHer = [
  at(94, 53, hound({ id: 'hound', lines: 'dog-lines', dog: 'dog', pencil: 'pencil' })),
  at(94, 53, unborn({ id: 'dog-lines', of: 'hound', dog: 'dog' })),
  at(88, 53, { ...book, id: 'perspective' }),
  at(88, 53, label({ text: labels.book, look: 'card', up: 48 })),
  at(84, 54, note({ id: 'page:crayon-6', lies: 'pinned' })),
  at(95, 47, tick({ id: 'legs', once: (w) => w.found.has('unfinished/hound') })),
]
