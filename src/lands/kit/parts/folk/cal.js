import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Conductor of a train that stands still. Long, exact, kind. A pale line on his forehead shows where the
// cap was; `wears: 'cap'` puts it back.
const cloth = ['#555073', '#a285be', dyes.N, dyes.G, '#e17c50']
const grey = { H: '#d8c3b4', h: '#857d96' }
const peaked = pattern(-10, -7, [
  '.....KKKKKKKKKKKKKK.',
  '...KKVVgggggggggggVK',
  '.KKVVVVVVPPPPPPPPPPK',
  'KVVPPPPPPPPPYYPPPNNK',
  'KPPPPPPPPPYCwwCYNNK.',
  '.KPPNNNNNNNNGGNNNNK.',
  '..KNNNNNNNNNNNNNNK..',
  '..KGYYYYYYYYYYYYGKKK',
  '..KBBBBBBNNNNNNNNNNK',
  '...KKKKKKKKKKKKKKKK.',
])
const face = head({
  skin: skins.tan,
  hair: grey,
  top: -39,
  worn(b, p) {
    if (!p.wears) b.d('#ffda9e', 1, 2, 8, 1)
    // A moustache as straight as a rail.
    b.d(grey.h, 1, 8, 8, 1)
    b.d(grey.H, 1, 7, 8, 1)
  },
  hat: (b, p) => p.wears?.includes('cap') && peaked(b),
})

// He winds a watch that says one minute to.
const winds = (n, at) => ({
  near: [6, 6, 10, 4 - (n > 7 ? 5 : 0)],
  far: n > 7 ? undefined : [-2, 8, 7, 7],
  gaze: n > 9 ? 0 : -1,
  front(b) {
    const [x, y] = at(12, 3 - (n > 7 ? 5 : 0))
    b.disk(ink, x + 1, y, 4)
    b.disk('#efa855', x + 1, y, 3)
    b.disk(cream, x + 1, y, 2)
    b.d(ink, x + 1, y - 2, 1, 3)
    b.d(ink, x + 1 + (n % 2), y - 5, 2, 2)
    b.line('#efa855', x - 2, y + 2, x - 10, y + 6)
  },
})

export const cal = folk({
  size: [76, 72],
  steps: 12,
  pace: 4,
  tall: 45,
  voice: -2,
  parts: {
    body: sewn('cardigan', cloth),
    face,
    sleeve: sleeveOf(cloth),
    skin: skins.tan,
    cuff: cream,
    work: winds,
    hip: -14,
    legs: { y: -13, wide: 4, cloth: ['#3a3656', '#22243f'], boot: ['#603449', '#372946'] },
    // The scarf the two of them knitted, a row between each train.
    over(b) {
      b.d(ink, -6, -28, 13, 4)
      b.d('#cf554a', -5, -27, 11, 2)
      b.d(peach, -5, -27, 11, 1)
      b.d(ink, -6, -25, 5, 12)
      for (let y = 0; y < 10; y++) b.d(y % 4 < 2 ? '#4a9392' : '#cf554a', -5, -25 + y, 3)
    },
    shoulders: [
      [-5, -23],
      [4, -23],
    ],
  },
})
