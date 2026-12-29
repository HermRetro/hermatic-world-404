import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { book } from '../parts/book.js'
import { catalogue, lastDrawer } from '../parts/catalogue.js'
import { stand, topOfStand } from '../parts/furniture.js'
import { libraryCard, owl, pipeOf } from '../parts/owl.js'

// Puzzle 2. BALLOONS is late, and the owl that takes late books sits where nobody can climb. The book goes up by
// itself once it is a fish; then it is the sea that has to leave.
export const overdue = (papers) => [
  at(67, 37, stand('trolley', { id: 'trolley' })),
  at(67, 37, book({ title: 'balloons', dx: -11, dy: -topOfStand('trolley'), free: true })),
  at(
    67,
    37,
    note({ id: 'overdue', ...leafOf(papers.overdue), stays: true, dx: 14, dy: -topOfStand('trolley'), reach: 3, free: true }),
  ),
  at(90, 27, owl({ id: 'owl', dx: 4 })),
  at(85, 33, pipeOf({ id: 'pipe', dx: 4 })),
  at(
    85,
    37,
    libraryCard({
      id: 'library-card',
      dx: 4,
      sets: 'card',
      fall: 62,
      out: (w) => w.found.has('seam/owl'),
    }),
  ),
  // What every book does in the sea, for whoever looks it up.
  at(
    80,
    37,
    catalogue({
      id: 'catalogue',
      cards: [
        papers.balloons,
        papers.potatoes,
        papers.moths,
        papers.hermits,
        papers.whales,
        papers.otherSide,
        papers.library,
        papers.tank,
      ],
    }),
  ),
  at(82, 37, lastDrawer({ id: 'thirteen', dx: 13, card: { look: 'notice', leaves: [papers.visitor] } })),
]

const leafOf = ({ title, text }) => ({ title, look: 'notice', leaves: [{ text }] })
