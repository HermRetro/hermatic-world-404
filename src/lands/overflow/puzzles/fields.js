import { at } from '../../kit/place.js'
import { prints } from '../texts.js'
import { cord } from '../parts/cord.js'
import { box, field } from '../parts/field.js'
import { word } from '../parts/words.js'

const { words } = prints

// 4, Low, low, low, dot, tall. Nobody asks what a word means, only how tall it is and where.
export const fields = [
  at(173, 37, field({ id: 'first-field', long: 12 })),
  at(165, 35, box()),
  at(181, 35, box({ dx: 8 })),
  at(188, 37, field({ id: 'second-field', long: 10, trail: true })),
  // Whoever has got up there once need not spell it again.
  at(194, 30, cord({ id: 'ledge-cord', long: 21, own: true })),
]

// The words that lie about for her to read. `is` and `all` stand on the boxes, `moon` and `nobody` where the
// second maker's puzzles are.
export const wordsAbout = [
  at(89, 53, word({ dx: 8, id: 'word-home', text: words.bench, old: true, scattered: true, h: 17 })),
  at(
    30,
    35,
    word({
      id: 'word-snail',
      text: words.marginFrame,
      on: 'picture',
      dx: 17,
      dy: -46,
      free: true,
      w: 26,
      reach: 14,
    }),
  ),
  at(
    88,
    73,
    word({
      id: 'word-nowhere',
      text: words.standingSeaSignpost,
      on: 'post',
      dx: -7,
      dy: -42,
      free: true,
      w: 20,
      reach: 14,
    }),
  ),
]
