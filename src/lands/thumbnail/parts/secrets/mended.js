import { cream, ink, peach } from '../../../../art/brush.js'
import { ask } from '../focus.js'

// Two squares that were missing here. The one from the lawn belongs into the pier, and with it the bridge is two
// planks thick: too much for the dark to swallow. The one from the marsh holds the board over the cliff.
const home = (w, art) => w.found.has('home:' + art)

/** The way over to the pier: column, row and how long. */
const planks = { col: 112, row: 56, long: 12 }
const board = [95, 96, 97, 98].map((col) => [col, 16])
const row = '+'.repeat(planks.long)

const lay = (land, w, how) =>
  w.plane.put(land, {
    at: [planks.col, planks.row],
    map: [row, row],
    page: ['now', 'coarse', 'coarse1', 'then', 'then-coarse', 'then-coarse1'],
    ...how,
  })

/** Puts again what had been mended, for `ground` of the land. */
export function mended(land, w) {
  if (home(w, 'thumbnail-1')) lay(land, w, { if: 'let' })
  if (home(w, 'marsh-3')) ask(land, 'board', board)
}

/** Does the same as soon as a square is back in its place. */
export const mending = {
  id: 'mending',
  free: true,
  w: 16,
  h: 16,
  kind: {
    always: true,
    start: (it, w) => (it.laid = home(w, 'thumbnail-1')),
    step(it, w) {
      if (!it.laid && home(w, 'thumbnail-1')) {
        it.laid = lay(it.land, w, { if: 'lift', up: 32 })
        if (it.laid) w.noise('done-mend', it.x, it.y)
      }
      if (home(w, 'marsh-3')) ask(it.land, 'board', board)
    },
  },
}

const mat = (b, x, y, wide) => {
  b.d(ink, x - wide / 2, y - 3, wide, 3)
  b.d('#9a6c56', x - wide / 2 + 1, y - 2, wide - 2, 2)
  for (let u = 2; u < wide - 2; u += 3) b.d(u % 2 ? '#c98446' : '#8a4d45', x - wide / 2 + u, y - 3, 2, 1)
}
/** A doormat at the edge of a cliff, and it faces outwards. */
export const doormat = {
  w: 24,
  h: 4,
  kind: {
    layer: -1,
    paint(it, b) {
      const [x, y] = [Math.round(it.x), Math.round(it.y)]
      mat(b, x, y, 24)
      // Two shoes were wiped here, both pointing east.
      b.d(peach, x + 2, y - 3, 6, 1)
      b.d(peach, x - 7, y - 3, 6, 1)
    },
  },
}

/** What keeps a page from flying off the end of a board. */
export const pageStone = {
  w: 10,
  h: 7,
  dx: 7,
  kind: {
    layer: 2,
    paint(it, b, w) {
      if (!atBoard(w, it)) return
      const [x, y] = [Math.round(it.x), Math.round(it.y)]
      b.d(ink, x - 4, y - 6, 8, 6)
      b.d(ink, x - 5, y - 4, 10, 4)
      b.d('#5d6480', x - 4, y - 4, 8, 3)
      b.d('#8da0c0', x - 3, y - 5, 5, 2)
      b.d(cream, x - 2, y - 5, 2, 1)
    },
  },
}

/** Whether there is light on the end of the board, or it no longer needs any. */
export const atBoard = (w, it) => w.plane.pageAt(it.x, it.y + 8) === 'now'
