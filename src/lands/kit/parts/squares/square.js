import { speck } from '../../paint/raster.js'
import { kind } from './kind.js'
import { squares } from './list.js'

const side = 16

const noteOf = (id = '') => Math.floor(speck(id.length, id.charCodeAt(id.length - 1) || 0, 88) * 5)

function listed(art) {
  if (!art) return {}
  if (!squares[art]) throw Error('There is no square ' + art + ' in squares/list.js')
  const { from, work } = squares[art]
  // Whoever lives in the plain window does not live in every pane that shines.
  return { id: art, face: art, from, work: work ?? (from === 'window' ? null : from) }
}

/**
 * A loose square of the page. It keeps away from whoever runs, hides behind things or in the
 * ground, plays dead when somebody lands beside it or something bangs, and comes to her when she
 * sits still (Down) or `tune:homeward` is played. From then on it follows her in a line, into other
 * lands and through a saved game too, can be lifted with E and set down, and leaps into its hole as
 * soon as it comes near it: event 'square', kept in the save.
 *
 *   s: square({ art: 'marsh-2' })                       one of the sixty-four, see list.js
 *   s: square({ id: 'moss-3', from: 'grass', home: 'gap-3' })    any other
 *
 * - `art` which of the sixty-four it is. That gives its picture, what it does and its one hole.
 *   `square:<art>` is set once she has it, `home:<art>` once it lies in its hole
 * - without `art`: `id` is needed, `home` is the `id` of its `hole` (`'land/id'` in another land)
 * - `from` ground, grass, brick, water, sea, night, snow, window, fire, coin, wheat, dusk, gold, blank
 *   or `letter:W`. It goes on doing its work: water pours, night is dark, snow heaps up, fire and
 *   windows shine (fire is hot for `w.lit`), and any of them set down is a step of one square
 * - `roam` how far it potters about by itself, in pixels; with 0 it only hops where it is
 * - `place(w, it) => [x, y]` holds it on something that moves until she has won it
 * - `runsOff: { way: -1, speed: 230 }` it only ever runs that way, and faster than she can. If it runs
 *   into her it falls flat, and is an ordinary one from then on
 * - `tame` comes at once, without her sitting down
 * - `trust` signals or `(w, it) => bool`: until then it never comes, however still she sits
 * - `note` 0 to 4, its own note of the five
 */
export const square = (own) => {
  const from = own.from ?? listed(own.art).from ?? 'grass'
  const it = {
    kind,
    w: side,
    h: side,
    weight: 0.5,
    roam: own.place ? 0 : 40,
    note: noteOf(own.id ?? own.art),
    face: from,
    work: from,
    ...listed(own.art),
    ...own,
    from,
    what: 'square:' + from,
  }
  return it
}

/**
 * The loose square of a kind, or one of the sixty-four by its id, lying, waiting or carried near a place,
 * or null: `squareAt(w, x, y, 'snow')`, `squareAt(w, x, y, 'sleeper-3')`.
 */
export const squareAt = (w, x, y, from, reach = 26) =>
  w.awake.find(
    (it) =>
      it.kind === kind &&
      (it.from === from || it.art === from) &&
      it.mode !== 'home' &&
      it.mode !== 'away' &&
      Math.hypot(it.x - x, it.y - 8 - y) < reach,
  ) ?? null
