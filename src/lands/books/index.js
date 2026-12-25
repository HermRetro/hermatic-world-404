import { hands, journal, register } from '../kit/text/pages.js'
import * as texts from './texts.js'

// All papers that belong to the world and not to one land: the five books, loose notes and the letters.
// Nothing imports this file but `stream/`, which fetches it when the first page is near. The words stand in
// `texts.js`. A land places a page with `page({ id: 'page:nell-1' })` and needs nothing from here.

const books = {
  nell: "Nell's Mending Ledger",
  cal: "Cal's Timetable",
  kit: "Kit's Repairs",
  crayon: 'Crayon Drawings',
  visitors: "The Visitors' Book",
}
for (const [id, title] of Object.entries(books))
  journal(id, { title, look: hands[id], pages: texts[id] })

const papers = { 'sol-1': 'slate', 'sol-2': 'slate', 'sleeper-letter': 'letter' }
for (const [id, look] of Object.entries(papers)) register({ id, look, leaves: [texts.loose[id]] })

for (const [who, letter] of Object.entries(texts.letters))
  register({ id: 'letter:' + who, look: 'letter', leaves: [letter] })
