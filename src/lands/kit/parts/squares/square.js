import { speck } from '../../paint/raster.js'
import { kind } from './kind.js'

const side = 16

const noteOf = (id = '') => Math.floor(speck(id.length, id.charCodeAt(id.length - 1) || 0, 88) * 5)

/**
 * A loose square of the page. It keeps away from whoever runs, hides behind things or in the
 * ground, plays dead when somebody lands beside it or something bangs, and comes to her when she
 * sits still (Down). From then on it follows her in a line, can be lifted with E and set down, and
 * leaps into its hole as soon as it comes near it: event 'square', kept in the save.
 *
 *   s: square({ id: 'moss-3', from: 'grass', home: 'gap-3' })
 *
 * - `id` is needed, `home` is the `id` of its `hole` (`'land/id'` in another land)
 * - `from` ground, grass, brick, water, sea, night, snow, window, fire, coin, wheat, dusk, gold, blank
 *   or `letter:W`. It goes on doing its work: water pours, night is dark, snow heaps up, fire and
 *   windows shine (fire is hot for `w.lit`), and any of them set down is a step of one square
 * - `roam` how far it potters about by itself, in pixels; with 0 it only hops where it is
 * - `tame` comes at once, without her sitting down
 * - `trust` signals or `(w, it) => bool`: until then it never comes, however still she sits
 * - `note` 0 to 4, its own note of the five
 */
export const square = (own) => ({
  kind,
  w: side,
  h: side,
  weight: 0.5,
  from: 'grass',
  roam: 40,
  note: noteOf(own.id),
  ...own,
  what: 'square:' + (own.from ?? 'grass'),
})

/** The loose square of a kind lying, waiting or carried near a place, or null: `squareAt(w, x, y, 'snow')`. */
export const squareAt = (w, x, y, from, reach = 26) =>
  w.awake.find(
    (it) =>
      it.kind === kind &&
      it.from === from &&
      it.mode !== 'home' &&
      Math.hypot(it.x - x, it.y - 8 - y) < reach,
  ) ?? null
