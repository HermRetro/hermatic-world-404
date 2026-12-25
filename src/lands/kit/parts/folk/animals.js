import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, head, pattern } from './figure.js'
import { folk } from './folk.js'

// Animals that buy a ticket.

// The Inspector: an owl. Head and shoulders are one, the cap sits between two tufts that disagree with it.
const plumage = { M: '#a8664e', m: '#f3bd6b', D: '#603449' }
const disc = [
  '.KK.............KK.',
  'KmMKK.........KKmDK',
  'KmMMMKKKKKKKKKMMMDK',
  '.KmMMMMMMMMMMMMMDK.',
  '.KmCCCCCMMMCCCCCDK.',
  '.KCCCCCCCMCCCCCCsK.',
  '.KCCCCCCCGCCCCCCsK.',
  '.KCCCCCCGGoCCCCCsK.',
  '.KmCCCCCMoMCCCCsDK.',
  '..KmMMMMMMMMMMMDK..',
  '...KKKKKKKKKKKKK...',
]
const service = ['#3f5c8a', '#8fb1cf', '#22243f', '#22243f', '#22243f']
const cap = pattern(-8, -5, [
  '...KKKKKKKKKK....',
  '.KKVggggggggVKK..',
  'KVVVVVVVVVVVVPPK.',
  '.KNNNNGGGNNNNNK..',
  '.KKKKKKKKKKKKKKKK',
])
export const inspector = folk({
  tall: 41,
  voice: -4,
  parts: {
    body: sewn('coat', service),
    face: head({
      rows: disc,
      colors: plumage,
      top: -29,
      eyes: false,
      mouth: [0, 9],
      worn(b, p) {
        for (const x of [-4, 4]) {
          b.disk(ink, x, 5, 3)
          // Glasses the colour of the lantern.
          b.disk(p.blink ? '#a8664e' : '#efa855', x, 5, 2)
          if (!p.blink) b.d(ink, x + (p.turn ? -1 : 0), 5 + (p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0), 2, 2)
          if (!p.blink) b.d('#fff5d9', x - 1, 4)
        }
      },
      hat: (b) => cap(b, 0, 1),
    }),
    sleeve: [plumage.M, plumage.D],
    skin: { F: plumage.m, f: plumage.M, h: plumage.D },
    work: 'writes',
    legs: { cloth: [plumage.M, plumage.D], boot: ['#efa855', '#a8664e'], wide: 3, toe: 2 },
    lap: ['#3f5c8a', '#22243f'],
  },
})

// Burl the toad. As wide as his bass, which has a seat of its own. `wears` 'alone' is him without it, 'bare'
// without his hat, 'bare alone' without either.
const wart = { M: '#6b9a68', m: '#a8ca83', D: '#3a6660', C: '#ffe9b0', s: '#d5bd86' }
const grin = [
  '...KKKK.....KKKK....',
  '..KmmmMK...KmmMMK...',
  '..KmMMMKKKKKmMMMK...',
  '.KmmMMMmmmmmMMMMMK..',
  'KmmMMMMMMMMMMMMMMMK.',
  'KmMMMDMMMMMMMMMMMDK.',
  'KDDDDDDDDDDDDDDDDDDK',
  'KCCCCCCCCCCCCCCCCssK',
  '.KCCCCCCCCCCCCCCssK.',
  '..KKKKKKKKKKKKKKKK..',
]
const bass = (b) => {
  b.line(ink, -13, -50, -13, -24, 5)
  b.line('#603449', -12, -49, -12, -24, 3)
  b.d(ink, -16, -53, 8, 5)
  b.d('#98544e', -15, -52, 6, 3)
  for (const [y, r, h] of [
    [-24, 7, 7],
    [-10, 10, 9],
  ]) {
    b.disk(ink, -13, y, r + 1, h + 1)
    b.disk('#98544e', -13, y, r, h)
    b.disk('#c0705a', -15, y - 1, r - 3, h - 3)
  }
  b.line(cream, -13, -48, -13, -8)
}
const waistcoat = ['#8a4a5e', '#d9655a', '#543751', wart.C, wart.s]
const boater = pattern(-9, -6, [
  '...KKKKKKKKKKK...',
  '..KYYYYYYYGGGoK..',
  '..KYYYYYYYGGGoK..',
  '..KrrrrrrrrRRRK..',
  'KKKKKKKKKKKKKKKKK',
  'KYYYYYYYYYGGGGGoK',
  'KKKKKKKKKKKKKKKKK',
])
export const burl = folk({
  tall: 38,
  voice: -8,
  parts: {
    body: sewn('stout', waistcoat),
    face: head({
      rows: grin,
      colors: wart,
      top: -27,
      eyes: false,
      mouth: [4, 6],
      worn(b, p) {
        for (const x of [-6, 4])
          if (p.blink) b.d(wart.D, x, 2, 3)
          else {
            b.d(cream, x - 1, 1, 4, 3)
            b.d(ink, x + 1, 2 + (p.gaze < 0 ? 1 : 0), 2, 2)
          }
      },
      hat: (b, p) => !p.wears?.includes('bare') && boater(b, -1, -1),
    }),
    sleeve: [cream, dyes.s],
    skin: { F: wart.m, f: wart.M, h: wart.D },
    work: (n, at) => ({
      near: [5, 5, 7 + (n % 4), 6 - (n & 2)],
      far: [-14, -6, -13, -12 + (n % 3) * 3],
      gaze: -1,
      prop(b) {
        const [x, y] = at(7 + (n % 4), 6 - (n & 2))
        b.line(ink, x - 1, y - 1, x - 15, y + 1, 3)
        b.line(peach, x, y, x - 14, y + 2)
      },
    }),
    legs: { y: -8, wide: 5, cloth: ['#555073', '#3a3656'], boot: [wart.M, wart.D], toe: 3 },
    behind: (b, p) => !p.wears?.includes('alone') && bass(b),
    lap: ['#555073', '#3a3656'],
    shoulders: [
      [-8, -15],
      [7, -15],
    ],
  },
})

// A mouse's face is two ears with a question between them.
const grey = { M: '#b4a6c0', m: '#e5dbe6', D: '#7b6f93', p: '#f39b9b' }
const ears = [
  '..KKKK....KKKK..',
  '.KmmMMK..KmMMMK.',
  'KmppMMDKKKmppMDK',
  'KmppppDmmmmpppDK',
  '.KmppDmMMMMMpDK.',
  '..KKmMMMMMMMMK..',
  '..KmMMMMMMMMMMK.',
  '..KmMMMMMMMMMMpK',
  '...KDMMMMMMMMKK.',
  '....KKKKKKKKK...',
]
/** @param {any} look */
const mouse = ({ cloth, hat, over, work = 'sews', ...look }) =>
  folk({
    tall: 27,
    voice: 8,
    ...look,
    parts: {
      body: sewn('small', cloth),
      face: head({
        rows: ears,
        colors: grey,
        top: -22,
        eyes: { x: [0, 4], y: 5 },
        mouth: [3, 8],
        hat,
      }),
      sleeve: sleeveOf(cloth),
      skin: { F: grey.p, f: '#c06a78', h: '#863d49' },
      reach: 0.7,
      hip: -5,
      legs: { y: -6, wide: 2, cloth: [grey.M, grey.D], boot: [grey.p, '#c06a78'], toe: 1 },
      lap: [cloth[0], cloth[2]],
      work,
      over,
      behind(b) {
        // The tail does what it likes.
        b.line(ink, -5, -4, -12, -3, 3)
        b.line(ink, -12, -3, -16, -9, 3)
        b.line(grey.p, -4, -3, -11, -2)
        b.line(grey.p, -11, -2, -15, -8)
      },
      shoulders: [
        [-4, -11],
        [3, -11],
      ],
    },
  })
export const pipkin = mouse({
  cloth: ['#ae5567', '#f39b72', '#543751', cream, dyes.s],
  // Reading glasses in the fur, five coats over the arm.
  over(b) {
    b.d(ink, -9, -10, 6, 9)
    for (const [i, color] of ['#4a9392', '#efa855', '#d9655a'].entries())
      b.d(color, -8, -9 + i * 3, 4, 2)
  },
})
const school = pattern(-6, -3, ['...KKKKKK....', '..KTMTTTtK...', '.KTTTYTTttK..', '.KKKKKKKKKKKK'])
export const pupil = mouse({
  cloth: ['#4a9392', '#99e3ca', dyes.t, cream, dyes.s],
  tall: 26,
  voice: 11,
  hat: (b) => school(b, 2, 4),
  work: (n, at) => ({ near: [6, -2, 9, -7 - (n & 1)], far: [-9, -2, -11, -7 + (n & 1)], gaze: 1 }),
})

// The sheep counts, and always gets the same one.
const wool = { W: '#fff5d9', w: '#e0cdb9', M: '#5b4a63', m: '#8d7a92', D: '#3a2f4a' }
const muzzle = [
  '....KKKK.KKKK.....',
  '..KKWWWWKWWWWKK...',
  '.KWWWWWWWWWWWWWK..',
  '.KWWWWWWWWWWWwwK..',
  'KKKKWWWWWWWWwKKKK.',
  'KmMMKmmmmmMMMKMDK.',
  '.KKKmmMMMMMMMMKK..',
  '...KmMMMMMMMMMK...',
  '...KmMMMMMMMMMK...',
  '....KMMMMMMMMDK...',
  '.....KKKKKKKKK....',
]
const fleece = pattern(
  -11,
  -20,
  [
    '....KKKK.KKKKKKK......',
    '..KKWWWWKWWWWWWwKK....',
    '.KWWWWWWWWWWWWWWwwK...',
    'KWWWWwWWWWWWWwWWWwwK..',
    'KWWWWwwWWWWWWwwWWwwwK.',
    '.KWWWWWWWWWWWWWWWwwwK.',
    'KWWWWWWWWwWWWWWWWWwwwK',
    'KWWwWWWWWwwWWWWwWWwwwK',
    'KWWwwWWWWWWWWWWwwWwwwK',
    '.KWWWWWWWWWWWWWWWwwwK.',
    '.KwWWWWwWWWWwWWWwwwwK.',
    '..KwwwwwwwwwwwwwwwwK..',
    '...KKwwKKKwwwKKwwKK...',
    '.....KK...KKK..KK.....',
  ],
  wool,
)
export const sheep = folk({
  tall: 39,
  voice: 0,
  parts: {
    body: fleece,
    face: head({
      rows: muzzle,
      colors: wool,
      top: -30,
      eyes: false,
      mouth: [3, 9],
      worn(b, p) {
        for (const x of [-2, 3]) {
          b.d(p.blink ? wool.D : cream, x, 6, 2, p.blink ? 1 : 2)
          if (!p.blink) b.d(ink, x + 1, 6 + (p.gaze < 0 ? 1 : 0))
        }
      },
    }),
    sleeve: [wool.W, wool.w],
    skin: { F: wool.m, f: wool.M, h: wool.D },
    // One, two, three, on the hoof.
    work: (n, at) => ({ near: [6, 3, 11, n % 2 ? 3 : 0], far: [-1, 7, 7, 6], gaze: n % 2 ? -1 : 0 }),
    legs: { y: -8, wide: 3, cloth: [wool.M, wool.D], boot: [wool.D, ink], toe: 0 },
    lap: [wool.W, wool.w],
  },
})
