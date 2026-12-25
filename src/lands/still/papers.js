import { drawn, register } from '../kit/text/pages.js'
import drawings from './drawings.js'
import { papers as words } from './texts.js'

const sheets = drawn(words, drawings)
const paper = (id, name, look) =>
  register({ id: 'still-' + id, title: sheets[name].title, look, leaves: [sheets[name]] })

// The papers of this land that somebody hands her or that come to her by themselves.
export const columnFour = paper('column-four', 'columnFour', 'notice')
export const steward = paper('steward', 'steward', 'ledger')
