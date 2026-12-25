// Everything there is to find here: the squares and where they belong, Luz's clip, the leaf from the visitors'
// book, the envelope, and on the old page the Room with whoever lived in it.
import { at } from '../kit/place.js'
import { girlThen } from '../kit/parts/finds/girl.js'
import { odd } from '../kit/parts/finds/odd.js'
import { page } from '../kit/parts/finds/page.js'
import { note } from '../kit/parts/notes/note.js'
import { hole } from '../kit/parts/squares/hole.js'
import { square } from '../kit/parts/squares/square.js'
import { drawn } from '../kit/text/pages.js'
import { odds } from '../odds.js'
import drawings from './drawings.js'
import { house, wire } from './look/places.js'
import { farLantern } from './parts/far-lantern.js'
import { furniture } from './parts/room.js'
import { evening } from './parts/evening.js'
import { papers } from './texts.js'

const { envelope } = drawn(papers, drawings)

// It is put on the sill while she is away: not on the day the Stamp gets its tooth back, but the next time she
// comes. The day is kept as a signal, because the leaves of the book need all the room among what is kept.
const day = (n) => 'mended-' + n
const postman = {
  always: true,
  start(it) {
    it.land.state.post = false
  },
  step({ land }, w) {
    if (w.ticks % 30 || land.state.post || !w.found.has('home:blank-1')) return
    const today = Math.max(1, w.visits(land.id))
    const days = Array.from({ length: today }, (_, n) => n + 1).filter((n) => w.on(land, day(n)))
    if (!days.length) w.set(land, day(today), true, true)
    land.state.post = days.some((n) => n < today)
  },
}
const posted = (w, { land }) => land.state.post
/** Whether E means this before the table or after it, where both are in reach. */
const than = (spec, first) => ({ ...spec, kind: { ...spec.kind, first: () => first } })

const letter = note({
  id: 'envelope',
  look: envelope.look,
  title: envelope.title,
  leaves: envelope,
  when: posted,
  free: true,
  reach: 30,
  dx: 6,
  dy: 2,
})

export const finds = [
  // Black teeth on white, on the ridge of the House, and the place they are missing from.
  at(118, house.ridge - 1, square({ art: 'blank-1', roam: 24 })),
  at(140, 37, hole({ art: 'blank-1', view: 'page' })),
  // One of the birds on the Wire is square.
  at(144, wire.row - 1, square({ art: 'blank-2', roam: 8 })),
  // One pane of the House is a hole, and through it it is evening.
  at(120, 52, hole({ art: 'waterworks-3', view: 'dusk' }), evening({ id: 'evening', free: true })),
  // Something red holds the edge of the sheet.
  at(100, 27, odd({ ...odds.blank, free: true, dx: -4 })),
  at(115, 53, than(page({ id: 'page:visitors-10', pinned: true, dx: 9, dy: 2, reach: 30 }), -1)),
  at(119, 52, { kind: postman, id: 'postman', free: true }),
  at(119, 53, than(letter, 12)),
  farLantern,
  // The old page: a child's room in the evening. She stands at the window with her back to nobody.
  ...furniture,
  at(43, 55, girlThen({ id: 'girl:blank', does: 'look', face: -1, says: null })),
]
