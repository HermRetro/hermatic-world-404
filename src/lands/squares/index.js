import { cuttings } from './art/index.js'
import { great as pieces } from './art/great.js'
import { greats, squares } from './list.js'
import { greatViews } from './views.js'

const each = (list, more) =>
  Object.fromEntries(Object.entries(list).map(([art, one]) => [art, { ...one, ...more(art) }]))

/**
 * All squares of the world as the kit wants them, each with its picture. `loose` are the sixty-four and
 * `great` the eight, both by their ids. A great one also has the view through its hole and the signal that
 * says it is home.
 */
export const allSquares = {
  loose: each(squares, (art) => ({ picture: cuttings[art] })),
  great: each(greats, (art) => ({
    picture: pieces[art],
    view: greatViews[art],
    sets: 'road/home-' + art,
  })),
}
