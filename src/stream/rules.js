// Keep simulations and the MCP adapter independent of the rendering library.
import * as voyage from '../frontier/journey.js'
import * as country from '../lands/index.js'
import * as burrows from '../lands/burrows/index.js'
import * as books from '../lands/books/index.js'

const content = { burrows, books }
export const rules = () => voyage
export const lands = () => country
export const landPack = (id) => content[id]
