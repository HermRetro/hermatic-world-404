import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Whoever is on the way somewhere. They have no names, but one can say which hat was theirs.
const shoes = { y: -13, wide: 4, cloth: ['#3a3656', '#22243f'], boot: ['#603449', '#372946'] }
const upright = [
  [-5, -23],
  [4, -23],
]

const travel = ['#6d7a98', '#b9c0cf', '#3a3656', cream, dyes.s]
const straw = pattern(-11, -5, [
  '.....KKKKKKKKKKK......',
  '....KYYYYYYYYGGGK.....',
  '....KYYYYYYYYGGGK.....',
  '....KrrrrrrrrrRRK.....',
  '.KKKKKKKKKKKKKKKKKKKK.',
  'KYYYYYYYYYYYYYYGGGGGGK',
  '.KKKKKKKKKKKKKKKKKKKK.',
])
export const gentleman = folk({
  tall: 45,
  voice: -2,
  parts: {
    body: sewn('cardigan', travel, { Y: '#efa855' }),
    face: head({
      hair: hairs.rust,
      top: -38,
      worn(b) {
        // The moustache arrives first.
        b.d(ink, -1, 7, 13, 3)
        b.d('#a5524f', 0, 7, 11, 2)
        b.d(ink, 11, 5, 2, 3)
      },
      hat: (b) => straw(b, 1, 0),
    }),
    sleeve: sleeveOf(travel),
    cuff: cream,
    work: 'reads',
    hip: -14,
    legs: shoes,
    shoulders: upright,
  },
})

const plumCoat = ['#8a5a86', '#d596b4', '#543751', dyes.G, dyes.o]
const feathered = pattern(-13, -9, [
  '..KKKK..................',
  '.KMMTTKK................',
  'KMTTTTTTK...KKKKK.......',
  '.KKKMTTTTKKRrrrrRKK.....',
  '....KKMTTTRrrrrrRRRK....',
  '......KKTTKRRRRRRRRBK...',
  '..KKKKKKKKKKKKKKKKKKKKK.',
  '.KRrrrrrrrrrRRRRRRRRRBBK',
  '..KKKKKKKKKKKKKKKKKKKKK.',
])
export const lady = folk({
  tall: 42,
  voice: 4,
  parts: {
    body: sewn('dress', plumCoat),
    face: head({ skin: skins.dark, hair: hairs.raven, top: -30, hat: (b) => feathered(b, 0, 3) }),
    sleeve: sleeveOf(plumCoat),
    skin: skins.dark,
    cuff: peach,
    work: 'drinks',
    long: true,
    lap: ['#8a5a86', '#543751'],
  },
})

const navy = ['#3f5c8a', '#8fb1cf', '#22243f', cream, dyes.s]
const collar = pattern(-9, -21, [
  '...KKKKKKKKKKKK....',
  '..KNNCNNNNNCNNNK...',
  '..KNCNCCCCCNCNNK...',
  '...KKKCNNNCKKKK....',
  '......KCCCK........',
  '.......KKK.........',
])
const round = pattern(-8, -4, [
  '....KKKKKKKKK...',
  '..KKwwwwwwCCsKK.',
  '.KwwwCCCCCCCCssK',
  '.KKKKKKKKKKKKKK.',
])
export const sailor = folk({
  tall: 38,
  voice: 0,
  parts: {
    body: sewn('jacket', navy, { B: '#22243f', x: cream }),
    face: head({
      skin: skins.umber,
      hair: hairs.copper,
      top: -31,
      worn(b) {
        b.d(ink, -2, 8, 10, 4)
        b.d('#dc7145', -1, 9, 8, 2)
      },
      hat: (b) => round(b, -1, 1),
    }),
    sleeve: sleeveOf(navy),
    skin: skins.umber,
    cuff: cream,
    work: 'ropes',
    legs: { cloth: [cream, dyes.s], wide: 5, boot: ['#3a3656', '#22243f'] },
    over: (b) => collar(b),
  },
})

const crape = ['#4a4468', '#857d96', '#22243f', '#3a3656', '#22243f']
const veil = pattern(-11, -4, [
  '......KKKKKKKKKK.....',
  '....KKgVVVVPPPPKK....',
  '...KgVVVPPPPPPPPNK...',
  '..KKKKKKKKKKKKKKKKK..',
  '..KVPK...............',
  '..KVPPK..............',
  '..KVPPK..............',
  '.KVPPPK..............',
  '.KVPPPK..............',
  '.KVPPPPK.............',
  'KVPPPPPK.............',
  'KVPPPPPPK............',
  'KVPPPPPPK............',
  'KVPPPPPPK............',
  '.KKKKKKK.............',
])
export const widow = folk({
  tall: 38,
  voice: 2,
  parts: {
    body: sewn('robe', crape),
    face: head({ skin: skins.pale, hair: hairs.silver, top: -30, hat: (b) => veil(b, 0, 1) }),
    sleeve: sleeveOf(crape),
    skin: skins.pale,
    cuff: dyes.G,
    work: 'knits',
    long: true,
    lap: ['#4a4468', '#22243f'],
  },
})
