import { cream, ink } from '../../../art/brush.js'
import { sewn, sleeveOf } from '../../kit/parts/folk/clothes.js'
import { dyes, hairs, head, skins } from '../../kit/parts/folk/figure.js'
import { folk } from '../../kit/parts/folk/folk.js'

// The two of the Serial. They have lived in this kitchen for more evenings than either of them has counted.
const wool = ['#a86a4a', '#e0a06c', '#6d3b46', '#ffdc92', '#d48a59']
export const reader = folk({
  tall: 43,
  voice: -3,
  parts: {
    body: sewn('cardigan', wool, { Y: '#ffdc92', C: cream }),
    face: head({
      skin: skins.pale,
      hair: hairs.silver,
      top: -38,
      worn(b) {
        // Glasses, and a moustache that has caught the tea.
        b.d(ink, 1, 2, 5, 4)
        b.d('#fff5d9', 2, 3, 3, 2)
        b.d(ink, 7, 2, 4, 4)
        b.d('#fff5d9', 8, 3, 2, 2)
        b.d('#ac8a8a', 2, 7, 8, 2)
        b.d('#fce2bb', 3, 7, 6, 1)
      },
    }),
    sleeve: sleeveOf(wool),
    skin: skins.pale,
    cuff: cream,
    work: 'reads',
    hip: -14,
    legs: { y: -13, wide: 4, cloth: ['#5c344a', '#2c1a2e'], boot: ['#c57351', '#694459'] },
    shoulders: [
      [-5, -23],
      [4, -23],
    ],
  },
})

const print = ['#9f514b', '#d48a59', '#5c344a', '#fff5d9', '#e8c9a0']
export const cook = folk({
  tall: 40,
  voice: 3,
  parts: {
    body: sewn('dress', print),
    face: head({
      skin: skins.pale,
      hair: hairs.rust,
      top: -30,
      hat(b) {
        // A bun, with a wooden spoon through it.
        b.disk(ink, -5, -2, 5, 4)
        b.disk('#a5524f', -5, -2, 4, 3)
        b.line(ink, -13, -5, 2, 0, 3)
        b.line('#efa855', -12, -5, 1, 0)
        b.d('#efa855', -14, -7, 3, 3)
      },
    }),
    sleeve: sleeveOf(print),
    skin: skins.pale,
    cuff: dyes.w,
    work: 'stirs',
    long: true,
    lap: ['#9f514b', '#5c344a'],
  },
})
