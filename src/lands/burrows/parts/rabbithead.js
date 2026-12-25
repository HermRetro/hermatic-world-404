import { pose } from '../../kit/parts/creatures/art.js'
import { rabbit } from '../../kit/parts/creatures/index.js'

// What a rabbit shows of itself when it only wants to know who it is.
const colors = { h: '#c98a5e', H: '#98544e', q: '#e6b98a', W: '#fff5d9' }
const calm = [
  '...KK..KK...',
  '..KhhKKhhK..',
  '..KhRKKRhK..',
  '..KhRKKRhK..',
  '..KhRKKRhK..',
  '..KhhKKhhK..',
  '..KhhhhhhKK.',
  '.KhhhhhhhhhK',
  '.KhhhhhKwhhK',
  '.KHhhhhKKhhK',
  '.KHhhhqqqrrK',
  '..KHhhqqqqK.',
  '...KKKKKKK..',
]
const amazed = [
  '.KK......KK.',
  'KhhK....KhhK',
  'KhRhK..KhRhK',
  '.KhRhKKhRhK.',
  '..KhhhhhhK..',
  '..KhhhhhhKK.',
  '.KhhhhhhhhhK',
  '.KhhhhhWWWhK',
  '.KhhhhhWKWhK',
  '.KHhhhhWWWhK',
  '.KHhhhqqqrrK',
  '..KHhhqKKqK.',
  '...KKKKKKK..',
]
const faces = [calm, amazed].map((rows) => pose(rows, { foot: 6, colors }))

/** The head of a rabbit whose chin is at (x, y): `shown` rows of it, from the ears down. */
export const rabbitHead = (b, x, y, { dir = 1, wide = false, shown = 13 } = {}) =>
  shown > 0 && faces[wide ? 1 : 0](b, x, y, dir, rabbit, shown)
