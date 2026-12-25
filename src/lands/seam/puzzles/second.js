import { drawn } from '../../kit/text/pages.js'
import drawings from '../drawings.js'
import { papers as words } from '../texts.js'
import { desk } from './desk.js'
import { exhibit } from './exhibit.js'
import { hearthside } from './hearth.js'
import { otherSide } from './otherside.js'
import { rim } from './rim.js'

/** Puzzles 7 to 11. */
const papers = drawn(words, drawings)

export const second = [desk, hearthside(papers), otherSide, exhibit, rim]
