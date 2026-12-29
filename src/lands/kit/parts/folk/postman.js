import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, skins, hairs, dyes } from './figure.js'

// Everything that was ever sent to nobody, on one back.
const pack = pattern(-24, -40, [
  '......KKKKKKK........',
  '.....KoYYYYooK.KKKK..',
  '.....KoYoooorKKwwCK..',
  '..KKKKKKKKKKKKKwCwK..',
  '.KwwCCwwsKYGGGGKsCK..',
  '.KCCKKCCsKYGrGoKKKKK.',
  '.KCKrrKCsKGGrGoKMTTtK',
  '.KCCKKCCsKrrrrrKTTttK',
  'KKKKKKKKKKKKKKKKKKKKK',
  'KGGooooooooooooorrrrK',
  'KGoLLLLLLLLLLLLLLLBrK',
  'KooLLoLLLoLLLoLLLLBrK',
  'KooLLLLLLLLLLLLLLLBrK',
  'KooLoLLLoLLLoLLLoLBrK',
  'KorLLLLLLLLLLLLLLLBrK',
  'KorLLoLLLKKKKoLLLLBrK',
  'KorLLLLLKYYGGKLLLLBrK',
  'KorLoLLLKYGGoKLLLLBBK',
  'KrrLLLLLLKKKKLLLLLBBK',
  'KrBBBBBBBBBBBBBBBBBBK',
  '.KKKKKKKKKKKKKKKKKKK.',
])
const coat = pattern(
  -7,
  -21,
  [
    '....KKKKKKKKK...',
    '...KaAAAAAAADK..',
    '..KaAAAAAAAADDK.',
    '..KaAADAAAAADDK.',
    '..KAAADAAYAADDK.',
    '..KAAADAAAAADDK.',
    '..KAADDAAYAADDK.',
    '..KBBBBBBBBBBBK.',
    '..KAADAAAAAADDK.',
    '..KAADAAYAAADDK.',
    '..KAADAAAAAADDK.',
    '..KDDDAAAAADDDK.',
    '...KKKKKKKKKKK..',
  ],
  { a: '#a285be', A: '#70558c', D: '#46375f' },
)
const cap = pattern(
  -9,
  -6,
  [
    '.....KKKKKKKKKK.....',
    '...KKaaAAAAAAAAKK...',
    '..KaaAAAAAAAADDDDK..',
    '..KAAAAAAAAADDDDDK..',
    '..KYGGGGGGGGGGGGoK..',
    '..KKKKKKKKDDDDDDDDK.',
    '.........KKKDDDDDDDK',
    '............KKKKKKK.',
  ],
  { a: '#a285be', A: '#70558c', D: '#46375f' },
)
const face = head({
  skin: skins.pale,
  hair: hairs.straw,
  top: -31,
  x: 3,
  hat(b) {
    b.d('#e69468', 8, 6, 3, 3)
    b.d(ink, 9, 9, 3)
    b.d(ink, 11, 6, 1, 3)
    cap(b)
    // The small lamp he reads addresses by.
    b.d(ink, 5, -5, 6, 6)
    b.d(peach, 6, -4, 4, 4)
    b.d(cream, 8, -3, 2, 2)
  },
})
const sleeve = ['#70558c', '#46375f', '#9976a5']

function letter(b, x, y) {
  b.d(ink, x - 1, y - 1, 11, 8)
  b.d(cream, x, y, 9, 6)
  b.d(dyes.s, x, y + 5, 9)
  b.d(dyes.s, x + 1, y + 1)
  b.d(dyes.s, x + 7, y + 1)
  b.d(dyes.r, x + 4, y + 2, 2, 2)
}

function straps(b) {
  b.line(ink, -4, -20, 6, -11, 4)
  b.line('#98544e', -4, -20, 6, -11, 2)
  // A scarf somebody else finished.
  b.d(ink, -5, -22, 14, 5)
  b.d(dyes.o, -4, -21, 12, 3)
  b.d(peach, -4, -21, 12)
  b.d(ink, -7, -20, 5, 11)
  b.d(dyes.o, -6, -19, 3, 9)
  for (const y of [-17, -13]) b.d(cream, -6, y, 3)
}

export const postman = folk({
  size: [76, 68],
  steps: 12,
  pace: 3,
  tall: 38,
  voice: 0,
  lamp: { x: 11, y: -33, radius: 38, power: 0.7 },
  parts: {
    body: (b, dx, dy, upTo) => coat(b, dx + 1, dy, upTo),
    face,
    behind: (b) => pack(b),
    over: straps,
    sleeve,
    skin: skins.pale,
    legs: { cloth: ['#3a3656', '#22243f'], wide: 4 },
    shoulders: [
      [-5, -17],
      [5, -17],
    ],
    work(n, at) {
      // Lift the envelope just below eye level, then tuck it away.
      if (n < 2 || n >= 10) return {}
      const lift = n === 2 || n === 9 ? 6 : n > 4 && n < 8 ? 0 : 3
      const u = lift === 6 ? 5 : 8
      const [x, y] = at(u, lift)
      return {
        near: [u, lift],
        gaze: n > 2 && n < 9 ? -1 : 0,
        prop: (b) => letter(b, x, y - 5),
      }
    },
  },
})
