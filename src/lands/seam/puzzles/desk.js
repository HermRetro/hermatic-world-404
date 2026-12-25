import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { signs } from '../texts.js'
import { ball, sink } from '../parts/ball.js'
import { book } from '../parts/book.js'
import { deskCat } from '../parts/deskcat.js'
import { forms, tall } from '../parts/forms.js'
import { giant, pass } from '../parts/giant.js'
import { stand } from '../parts/stand.js'
import { tank } from '../parts/tank.js'
import { until } from '../parts/until.js'
import { weight } from '../parts/weight.js'
import { whale, whaleComes } from '../parts/whale.js'

// Puzzle 7. What goes into the small tank on the front desk (columns 48 to 57, its top at row 35) arrives in the
// sea next door, five times as large. With the lid at its third notch the paperweight breaks the roof of the
// castle; the book from there, thin as it is, becomes a whale.

/** What went under in the tank is something else on the other side. */
function sinks(w, land, sunk) {
  const { title, notch, load } = sunk
  if (title === 'weight') return sink(land, w, sunk)
  if (title === 'whales' || title === 'sequel') {
    whaleComes(land, w, notch, load, title === 'sequel')
    // That one is not a book any more.
    land.state.sunk = null
    return
  }
  // The other four are fish next door as well, and she has them out again before long.
  pass(land, sunk)
}

export const desk = [
  at(52, 34, forms({ dx: 8 })),
  at(50, 34, weight({ id: 'paperweight', dx: -8, dy: -tall, free: true })),
  at(53, 34, tank()),
  at(54, 34, deskCat({ dx: 14, dy: -tall - 1, sinks })),
  ball({ sets: 'castle' }),
  giant(),
  whale({ id: 'great-whale', sets: 'whale' }),
  whale({ id: 'other-whale', sets: 'whale-two', first: false }),
  at(184, 37, stand({ id: 'stand' }), label({ text: signs.castle, look: 'brass', dx: -44, up: 24 })),
  at(184, 37, until('whale', book({ id: 'whales', title: 'whales', dy: -30, free: true }))),
]
