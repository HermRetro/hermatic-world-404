import { drawn, handOf, journal, register } from '../kit/text/pages.js'
import * as drawings from './drawings/index.js'
import { listened } from './drawings/visitors.js'
import { board, boardSize, card, front, order } from './postcards/index.js'
import * as texts from './texts.js'
import { oppositeBank } from './postcards/opposite.js'

// All papers that belong to the world and not to one land: the five books, loose notes and the letters.
// Nothing imports this file but `stream/`, which fetches it when the first page is near. The words stand in
// `texts.js`, the drawings beside them in `drawings/`. A land places a page with `note({ id: 'page:nell-1' })`
// and needs nothing from here.

/** Pim's board with all his cards, for whoever looks at one: `board(b, x, y, has)` and its `size`. */
export const pinboard = { board, size: boardSize }

const books = {
  nell: "Nell's Mending Ledger",
  cal: "Cal's Timetable",
  kit: "Kit's Repairs",
  crayon: 'Crayon Drawings',
  visitors: "The Visitors' Book",
}
for (const [id, title] of Object.entries(books)) {
  const pages = drawn(texts[id], drawings[id])
  // Once she has been over Same Hill to the end, her ears have been laid down on its leaf as well.
  if (id === 'visitors') {
    const [before, after] = [[pages[6]], [listened({ ...pages[6], ...texts.keptVisitor })]]
    pages[6] = (w) => (w.found.has('on:samehill/kept') ? after : before)
  }
  journal(id, { title, look: handOf(id), pages })
}

const papers = { 'sol-1': 'slate', 'sol-2': 'slate', 'sleeper-letter': 'letter' }
const loose = drawn(texts.loose, drawings.loose)
for (const [id, look] of Object.entries(papers)) register({ id, look, leaves: [loose[id]] })

for (const [who, letter] of Object.entries(texts.letters))
  register({ id: 'letter:' + who, look: 'letter', leaves: [letter] })

const size = [card.w + 16, card.h + 16]
register({
  id: 'page:lower-ebb',
  title: texts.lowerEbb.title,
  look: 'postcard',
  leaves: [
    { card: size, tall: card.h, shows: texts.lowerEbb.front, art: oppositeBank },
    { card: size, text: texts.lowerEbb.back },
  ],
})
// What Pim pins up for every letter that has arrived. Once he has read his
// own letter there is somebody in the window of Nell's card.
const picture = (who, more) => ({
  card: size,
  tall: card.h,
  shows: texts.postcards[who].front,
  art: (b) => front(b, who, more),
})
for (const who of order) {
  const back = { card: size, text: texts.postcards[who].text }
  const leaves = [picture(who), back]
  if (who === 'nell') {
    const { front: small } = texts.postcards.pim
    const whole = picture(who, { pim: true })
    const closed = [{ ...whole, shows: whole.shows + ' ' + small }, back]
    register({
      id: 'card:' + who,
      look: 'postcard',
      leaves: (w) => (w.found.has('sent:pim') ? closed : leaves),
    })
  } else register({ id: 'card:' + who, look: 'postcard', leaves })
}
