import { drawn } from '../kit/text/pages.js'
import drawings from './drawings.js'
import { papers as words } from './texts.js'

/** Every paper of the land: its words, and what is drawn beside them. @type {Record<string, any>} */
export const papers = drawn(words, drawings)
