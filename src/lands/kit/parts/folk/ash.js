import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Forester. Slow, dry, leaves gaps. Where the green hat sat there is a pale stripe; `wears: 'hat'` brings it
// back, feather and all.
const cloth = ['#4c8570', '#a8ca83', dyes.t, dyes.o, '#a45658']
const bark = { H: '#a9543f', h: '#5d2f48' }
const beard = pattern(
  -4,
  7,
  [
    'h.........h',
    'hH..HHHH..hK',
    'KhHHHhhHHHhK',
    'KhHHHHHHHhhK',
    '.KhHHhHHhhK.',
    '.KhHhHHhHhK.',
    '..KhHHhHhK..',
    '..KhHhHhK...',
    '...KhHhK....',
    '....KKK.....',
  ].map((row) => row.padEnd(12, '.')),
  bark,
)
const felt = pattern(-12, -8, [
  '....KK..................',
  '...KGoK....KKKKKKK......',
  '...KrGoKKKKMMTTTTTK.....',
  '....KroKMTTTTTTTTttK....',
  '.....KroKTTTTTTTTttK....',
  '.....KTroKTTTTTTttttK...',
  '....KTTTooKtttttttttK...',
  '....KBBBBoGGGBBBBBBBK...',
  '..KKTTTTTTTTTTTTTTtttKK.',
  '.KMMTTTTTTTTTTTTTTTTTTtK',
  '..KKttttttttttttttttKKK.',
  '....KKKKKKKKKKKKKKKK....',
])
const face = head({
  skin: skins.tan,
  hair: bark,
  top: -30,
  worn(b, p) {
    if (!p.wears) {
      // Hair that kept the shape of it, and the skin the sun never saw.
      b.d('#ffda9e', -1, 1, 8, 2)
      b.d('#fff5d9', 1, 1, 6, 1)
      b.d(ink, -9, 2, 2, 3)
      b.d(bark.H, -8, 1, 3, 2)
    }
    beard(b)
  },
  hat: (b, p) => p.wears?.includes('hat') && felt(b),
})

export const ash = folk({
  steps: 8,
  pace: 3,
  tall: 39,
  voice: -5,
  parts: {
    body: sewn('coat', cloth),
    face,
    chin: -14,
    sleeve: sleeveOf(cloth),
    skin: skins.tan,
    work: 'sweeps',
    legs: { cloth: ['#603449', '#372946'], wide: 5 },
    lap: [dyes.t, '#22243f'],
    // A bundle of split pine, always some for tonight.
    behind(b) {
      for (const x of [-16, -12]) {
        b.line(ink, x, -24, x + 4, -10, 6)
        b.line(dyes.L, x + 1, -23, x + 5, -10, 4)
        b.d(peach, x + 1, -23, 4, 2)
        b.d(dyes.o, x + 2, -23)
      }
      b.d(dyes.G, -15, -16, 9, 2)
    },
    over(b) {
      // The felt collar, turned up on both sides.
      b.d(ink, -8, -22, 5, 6)
      b.d('#6b9a68', -7, -21, 4, 4)
      b.d(ink, 6, -21, 4, 5)
      b.d(dyes.t, 6, -20, 3, 3)
      b.d(cream, -7, -21, 3)
    },
  },
})
