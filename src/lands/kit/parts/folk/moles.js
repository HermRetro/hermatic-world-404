import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, head, pattern } from './figure.js'
import { folk } from './folk.js'

// Moles go through life nose first. What each does for a living is on the head.
const fur = { M: '#6b5f8c', m: '#9b8cc0', D: '#443a63', p: '#f39b9b', q: '#c06a78' }
const paws = { F: '#f39b9b', f: '#c06a78', h: '#863d49' }
const snout = [
  '....KKKKKKKK......',
  '..KKmmmmmmMMKK....',
  '.KmmmMMMMMMMMMKK..',
  'KmmMMMMMMMMMMMMMKK',
  'KmMMMMMMMMMMMMMppK',
  'KMMMMMMMMMMMMMMpqK',
  'KMMMMMMMMMMMMDDKK.',
  '.KMMMMMMMMMDDDK...',
  '..KDDDDDDDDDKK....',
  '...KKKKKKKKK......',
]
// Two bright points, since a mole's eyes are otherwise no more than an opinion.
const eyes = (b, p) => {
  for (const x of [1, 6]) b.d(p.blink ? fur.D : cream, x, 4 + (p.gaze < 0 ? 1 : 0), 2, p.blink ? 1 : 2)
}
/** @param {any} look */
const mole = ({ cloth, hat, worn, cut = 'small', big = false, ...look }, parts = {}) => {
  const up = big ? 6 : 0
  return folk({
    tall: 28 + up,
    voice: 1,
    ...look,
    parts: {
      body: sewn(cut, cloth),
      face: head({
        rows: snout,
        colors: fur,
        top: -22 - up,
        eyes: false,
        worn: worn ?? eyes,
        hat,
        mouth: [6, 7],
      }),
      sleeve: sleeveOf(cloth),
      skin: paws,
      reach: big ? 0.9 : 0.75,
      hip: big ? -8 : -5,
      legs: { y: big ? -9 : -6, wide: 3, cloth: [fur.M, fur.D], boot: [paws.F, paws.f], toe: 2 },
      lap: [fur.M, fur.D],
      shoulders: big
        ? [
            [-5, -17],
            [4, -17],
          ]
        : [
            [-4, -11],
            [3, -11],
          ],
      ...parts,
    },
  })
}

const curio = ['#efa855', '#ffe98f', '#a8664e', cream, dyes.s]
// Curator. The spectacles hang on a string, because that way they are nearly always near.
export const curator = mole(
  {
    cloth: ['#a45658', '#f39b72', '#603449', cream, dyes.s],
    voice: 3,
    hat(b) {
      // A tuft that is combed for visitors.
      for (const x of [-3, 0, 3]) {
        b.d(ink, x - 1, -3, 4, 4)
        b.d(cream, x, -2, 2, 3)
      }
    },
  },
  {
    work: 'polishes',
    over(b) {
      b.line(dyes.G, -4, -13, 0, -7)
      b.line(dyes.G, 4, -13, 2, -7)
      for (const x of [-2, 3]) {
        b.disk(ink, x, -6, 2)
        b.disk('#99e3ca', x, -6, 1)
      }
    },
  },
)

const helmet = pattern(-9, -5, [
  '.....KKKKKKK......',
  '...KKYYYGGGoKK....',
  '..KYYYYGGGGGooK...',
  '..KYYGGGGGGGooK...',
  '.KYYGGGGGGGGGoKK..',
  'KKKKKKKKKKKKKKKKK.',
])
export const foreman = mole(
  {
    cloth: ['#4a7d92', '#99c7d2', dyes.t, dyes.o, '#98544e'],
    voice: -2,
    hat: (b) => helmet(b, 1, 1),
  },
  {
    work: 'drinks',
    // The flask is on the back, so that lunch is always behind him and before him.
    behind(b) {
      b.d(ink, -13, -15, 7, 11)
      b.d('#656985', -12, -14, 5, 9)
      b.d('#d9655a', -12, -11, 5, 3)
      b.d(cream, -12, -14, 5)
    },
  },
)

const bonnet = pattern(-11, -6, [
  '.....KKKKKKKKK....',
  '...KKwwwwwwCCKK...',
  '..KwwwwwwwwCCCsK..',
  '.KwwwwCrCwwwCCsK..',
  '.KwwwCrrrCwwCCsK..',
  '.KwwwwCrCwwwCssK..',
  'KwCKKKKKKKKKKKKK..',
  'KwCsK.............',
  'KCCsK.............',
  '.KCCsK............',
  '..KKK.............',
])
export const nurse = mole(
  { cloth: ['#8b98bb', '#d5dced', '#5a5f86', cream, dyes.s], voice: 4, hat: (b) => bonnet(b, 1, 1) },
  { work: 'knits' },
)

// The big one: a tailor's coat, dark glasses, a case. Tunnels do him good.
export const delve = mole(
  {
    cut: 'coat',
    big: true,
    cloth: ['#3a3656', '#857d96', '#22243f', dyes.r, dyes.R],
    voice: -5,
    worn(b, p) {
      // In the dark of a tunnel he takes them off.
      if (p.wears === 'none') return eyes(b, p)
      b.d(ink, -7, 3, 18, 1)
      for (const x of [0, 6]) {
        b.d(ink, x, 3, 5, 4)
        b.d('#99e3ca', x + 1, 4)
      }
    },
  },
  {
    work: 'reads',
    behind(b) {
      b.d(ink, -20, -13, 12, 11)
      b.d('#98544e', -19, -12, 10, 9)
      b.d(peach, -19, -12, 10)
      b.d(ink, -16, -15, 5, 2)
    },
  },
)

// Everybody else down there: small, round and busy, in one of three aprons.
const plain = (cloth, work) => mole({ cloth }, { work })
export const moles = [
  plain(curio, 'sweeps'),
  plain(['#6b9a68', '#a8ca83', dyes.t, cream, dyes.s], 'waters'),
  plain(['#8a5a86', '#d596b4', '#543751', cream, dyes.s], 'hammers'),
]
