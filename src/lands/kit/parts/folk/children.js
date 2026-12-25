import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Three of them, always. One has a kite's tail, one a pot on the head, one asks.
const little = [
  '...KKKKKKKKKK..',
  '..KHHHHHHhhhHK.',
  '.KHHHhhhhFFFFK.',
  'KHHhhhFFFFffFFK',
  'KhhhfhFFFFFFFFK',
  'KhhFfhFFFFFFFFK',
  '.KhhfFFrrFFFrFK',
  '.KKhffFFFFFFFK.',
  '...KKKKKKKKKK..',
]
const short = { y: -6, wide: 3, boot: ['#98544e', '#603449'] }
/** @param {any} look */
const child = ({ cloth, skin, hair, hat, work, voice, over, behind }) =>
  folk({
    tall: 27,
    voice,
    pace: 6,
    parts: {
      body: sewn('small', cloth),
      face: head({ rows: little, skin, hair, top: -21, eyes: { x: [0, 4], y: 4 }, mouth: [2, 7], hat }),
      sleeve: sleeveOf(cloth),
      skin,
      reach: 0.7,
      hip: -5,
      work,
      legs: { ...short, cloth: ['#555073', '#3a3656'] },
      lap: ['#555073', '#3a3656'],
      shoulders: [
        [-4, -11],
        [3, -11],
      ],
      over,
      behind,
    },
  })

const pot = pattern(-9, -5, [
  '....KKKKKKKKK.....',
  '...KgggsssVVVK....',
  '..KggssVVVVVVPK...',
  '..KggVVVVVVVVPKKKK',
  '..KgVVVVVVVVPPKVVK',
  '.KKKKKKKKKKKKKKKKK',
])
const potted = child({
  cloth: ['#d9655a', peach, '#863d49', cream, dyes.s],
  skin: skins.tan,
  hair: hairs.straw,
  hat: (b) => pot(b, 0, 1),
  work: 'hammers',
  voice: 7,
})

const pigtails = child({
  cloth: ['#4a9392', '#99e3ca', dyes.t, peach, dyes.G],
  skin: skins.dark,
  hair: hairs.raven,
  // Two pigtails that stand off as if somebody had just let go of them.
  hat(b) {
    for (const x of [-12, 7]) {
      b.disk(ink, x + 2, -1, 4, 5)
      b.disk('#52405e', x + 2, -1, 3, 4)
      b.d('#d9655a', x + 1, 2, 3, 2)
    }
  },
  work: (n, at) => ({ near: [6, -2, 9, -8 - (n & 1)], far: [-9, -2, -11, -8 + (n & 1)], gaze: 1 }),
  voice: 9,
})

const kite = child({
  cloth: ['#efa855', '#ffe98f', '#a8664e', cream, dyes.s],
  skin: skins.pale,
  hair: hairs.copper,
  work: 'tunes',
  voice: 8,
  // The paper diamond on the back is taller than the child.
  behind(b) {
    for (let i = 0; i < 27; i++) {
      const wide = i < 13 ? i : 26 - i
      b.d(ink, -13 - (wide >> 1) - 1, -36 + i, wide + 3)
      if (i && i < 26) b.d(i < 13 ? '#d9655a' : '#ba4e5d', -13 - (wide >> 1), -36 + i, wide + 1)
      if (i && i < 13) b.d(peach, -13 - (wide >> 1), -36 + i, wide >> 1)
      if (i && i < 26) b.d(ink, -12, -36 + i)
    }
  },
})
export const children = [potted, pigtails, kite]
