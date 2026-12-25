import { cream, ink } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, head, pattern } from './figure.js'
import { folk } from './folk.js'

// Three that would rather be in a wood, and have dressed for it.

// The bear thinks it is dinner. The napkin has been on since the last one.
const brown = { M: '#98544e', m: '#d48a59', D: '#603449', C: '#f3bd6b', s: '#d48a59' }
const bruin = [
  '.KKKK........KKKK..',
  'KmMMMKKKKKKKKmMMDK.',
  'KmDMMmmmmmmmMMDMDK.',
  '.KmMMMMMMMMMMMMDK..',
  '.KmMMMMMMMMMMMMDK..',
  '.KmMMMMMMMMMMMMMK..',
  '.KmMMMMMMMMCCCKKKK.',
  '.KMMMMMMMCCCCCKKKK.',
  '.KMMMMMMMCCCCCCsK..',
  '..KDMMMMMMCCCCsK...',
  '...KKKKKKKKKKKK....',
]
export const bear = folk({
  tall: 42,
  voice: -9,
  parts: {
    body: sewn('stout', [brown.M, brown.m, brown.D, brown.C, brown.s], { Y: brown.C }),
    face: head({ rows: bruin, colors: brown, top: -29, eyes: { x: [-1, 5], y: 4 }, mouth: [4, 9] }),
    sleeve: [brown.M, brown.D],
    skin: { F: brown.m, f: brown.D, h: brown.D },
    work: 'drinks',
    legs: { y: -8, wide: 6, cloth: [brown.M, brown.D], boot: [brown.M, brown.D], toe: 2 },
    lap: [brown.M, brown.D],
    over(b) {
      b.d(ink, -5, -20, 13, 3)
      for (let i = 0; i < 9; i++) {
        b.d(ink, -4 + (i >> 1), -18 + i, 11 - (i & ~1))
        b.d(i % 3 === 1 ? '#d9655a' : cream, -3 + (i >> 1), -19 + i, 9 - (i & ~1))
      }
    },
    shoulders: [
      [-8, -15],
      [7, -15],
    ],
  },
})

// Miss Marten: tweed, a cream throat and a hat for looking under other hats.
const sable = { M: '#7b4350', m: '#c0705a', D: '#4b2a42', C: '#ffe9b0', s: '#d5bd86' }
const sharp = [
  '...KK......KK.....',
  '..KmMK....KmMK....',
  '..KmMMKKKKmMMDK...',
  '.KmMMMMMMMMMMMK...',
  '.KmMMMMMMMMMMMMK..',
  'KmMMMMMMMMMMMMMMK.',
  'KmMMMMMMMMMMMMCKKK',
  'KMMMMMMMMMCCCCCCKK',
  '.KMMMMMCCCCCCCsK..',
  '..KDDCCCCCCCsKK...',
  '...KKKKKKKKKK.....',
]
const tweed = ['#a8864e', '#e8c27a', '#603449', sable.C, sable.s]
const deer = pattern(
  -9,
  -5,
  [
    '.....KKKKKKK......',
    '...KKaaaBaaBKK....',
    '..KaBaaBaaaBaBK...',
    '.KKBBBBBBBBBBBKKK.',
    'KaBaBKKKKKKKBaBaBK',
    '.KKKK.......KKKKK.',
  ],
  { a: '#e8c27a', B: '#a8664e' },
)
export const marten = folk({
  tall: 43,
  voice: 5,
  parts: {
    body: sewn('coat', tweed),
    face: head({
      rows: sharp,
      colors: sable,
      top: -30,
      eyes: { x: [1, 6], y: 4 },
      mouth: [6, 8],
      hat: (b) => deer(b, 0, 2),
    }),
    sleeve: sleeveOf(tweed),
    skin: { F: sable.m, f: sable.M, h: sable.D },
    work: 'writes',
    legs: { cloth: [sable.M, sable.D], wide: 3 },
    lap: ['#a8864e', '#603449'],
    // A tail that has already found out.
    behind(b) {
      b.line(ink, -6, -8, -16, -5, 7)
      b.line(ink, -16, -5, -21, -17, 8)
      b.line(sable.M, -5, -7, -15, -4, 5)
      b.line(sable.M, -15, -4, -20, -16, 6)
      b.line(sable.m, -17, -7, -20, -16, 2)
      b.d(sable.C, -20, -17, 5, 4)
    },
  },
})

// The stout rabbit, who had one lunch too many for this tunnel.
const buff = { M: '#d5b495', m: '#fff0cf', D: '#98705f', p: '#f39b9b' }
const longEars = [
  '...KKK..KKK.....',
  '..KmMDKKmMDK....',
  '..KmpDKKmpDK....',
  '..KmpDKKmpDK....',
  '..KmpDKKmpDK....',
  '..KmpDKKmpDK....',
  '..KmMMKKmMDK....',
  '..KKmMMMMMMKK...',
  '.KmmMMMMMMMMMK..',
  'KmMMMMMMMMMMMMK.',
  'KmMMMMMMMMMMMMpK',
  'KmMMMMMMMMMMmmK.',
  '.KMMMMMMMMMmmK..',
  '..KDDMMMMMMDK...',
  '...KKKKKKKKK....',
]
export const rabbit = folk({
  tall: 42,
  voice: -1,
  parts: {
    body: sewn('stout', ['#6b9a68', '#a8ca83', dyes.t, buff.m, buff.M]),
    face: head({ rows: longEars, colors: buff, top: -33, eyes: { x: [0, 5], y: 8 }, mouth: [3, 12] }),
    sleeve: ['#6b9a68', dyes.t],
    skin: { F: buff.m, f: buff.M, h: buff.D },
    work: 'polishes',
    legs: { y: -8, wide: 5, cloth: [buff.M, buff.D], boot: [buff.m, buff.D], toe: 4 },
    lap: [buff.M, buff.D],
    behind(b) {
      b.disk(ink, -12, -9, 5)
      b.disk(cream, -12, -9, 4)
    },
    shoulders: [
      [-8, -15],
      [7, -15],
    ],
  },
})
