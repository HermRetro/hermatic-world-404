import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, legs, arm, skins, hairs, dyes } from './figure.js'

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
const sleeve = ['#70558c', '#46375f']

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
  },
  draw(b, p) {
    const bob = p.step !== undefined && p.step % 2 ? 1 : 0
    pack(b, 0, bob)
    legs(b, p, { cloth: ['#3a3656', '#22243f'], wide: 4 })
    coat(b, 1)
    straps(b)
    face(
      b,
      p.act === 'work' && !p.seen && p.n > 2 && p.n < 9 ? { ...p, gaze: Math.max(-1, p.gaze - 1) } : p,
    )
    if (p.act === 'ask') return arm(b, [5, -17], [10, -13], [17, -15], sleeve, skins.pale)
    const held = p.act === 'work' && p.n > 1 && p.n < 10
    const near = held && p.n > 4 && p.n < 8
    const hand = held ? [13, near ? -19 : -14] : [9, -10]
    arm(b, [5, -17], [10, -11], hand, sleeve, skins.pale)
    if (held) letter(b, 11, hand[1] - 7)
  },
})
