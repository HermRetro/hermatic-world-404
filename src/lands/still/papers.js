import { note } from '../kit/parts/notes/note.js'
import { drawn, register } from '../kit/text/pages.js'
import drawings from './drawings.js'
import { papers as words } from './texts.js'

const sheets = drawn(words, drawings)
const paper = (id, name, look) =>
  register({ id: 'still-' + id, title: sheets[name].title, look, leaves: [sheets[name]] })

// The papers of this land that somebody hands her or that come to her by themselves.
export const columnFour = paper('column-four', 'columnFour', 'notice')
export const steward = paper('steward', 'steward', 'ledger')
export const cushion = paper('cushion', 'cushion', 'torn')

// What lies or hangs somewhere to be found.
export const guestList = () =>
  note({
    id: 'still-guests',
    title: sheets.guests.title,
    leaves: sheets.guests,
    look: 'letter',
    lies: 'pinned',
    era: 'then',
  })
export const sixthPlace = () =>
  note({
    id: 'still-sixth-place',
    title: sheets.sixthPlace.title,
    leaves: sheets.sixthPlace,
    look: 'postcard',
    lies: 'pinned',
  })
