import { speck } from '../../kit/paint/raster.js'
import { pattern } from '../../kit/parts/folk/figure.js'

// The seventeenth picture. It is the size of a stamp and closes the hole in the other sixteen: a room at
// night, somebody with a round thing over each ear, and a lamp held up to see who is out there.
export const size = { w: 16, h: 20 }

export const pim = pattern(
  0,
  0,
  [
    'nnnnnnnnnnqqqqqn',
    'nnnTTTTTnqqKKKqq',
    'nnTHHHHHTqKKKKKq',
    'nTHhhhhhHTKYYYKq',
    'nTHhhhhhhTKYCYKq',
    'nHHhhhhhhHKYCYKq',
    'THHhhFhhhHTYYYKq',
    'TTHFFFFFFHTKKKqq',
    'TtHFKFFKFHTtfFqn',
    'TtHFKFFKFHTtFfqn',
    'TtHFFFFFFHTtrrqn',
    'nTHFFrrFFHTrRrnn',
    'nHHhFFFFhHHRrnnn',
    'nHHhhrrhHHRRrnnn',
    'nHHrRGGRrHRrnnnn',
    'nnHrRRRRRRrnnnnn',
    'nnnrRRRRRrnnnnnn',
    'nnnrRRRRRrnnnnnn',
    'BBBBBBBBBBBBBBBB',
    'LLLLLLLLLLLLLLLL',
  ],
  {
    n: '#4a3060',
    q: '#a8604f',
    K: '#1e1734',
    Y: '#ffb84e',
    C: '#fffbe0',
    T: '#99e3ca',
    t: '#4a9392',
    H: '#2a2140',
    h: '#463a64',
    F: '#ffe3c0',
    r: '#a45658',
    f: '#e69468',
    R: '#d9655a',
    G: '#ffcc87',
    B: '#7b4350',
    L: '#e98550',
  },
)

/** What a hole in a card shows: the board it is pinned to. */
export function cork({ d }, x, y, w, h) {
  d('#4b302d', x, y, w, h)
  for (let i = 0; i < (w * h) / 9; i++) {
    const [u, v] = [Math.floor(speck(i, 1, 101) * w), Math.floor(speck(i, 2, 101) * h)]
    d(speck(i, 3, 101) > 0.5 ? '#6a4638' : '#382324', x + u, y + v, Math.min(2, w - u), 1)
  }
  // The card is as thick as a card.
  d('#24171c', x, y, w, 1)
  d('#24171c', x, y, 1, h)
}
