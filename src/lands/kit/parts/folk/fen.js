import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Watches mushrooms and writes down what they do, which is nothing. The hat joined her.
const cloth = ['#ae5567', '#f39b72', '#543751', '#99e3ca', '#4a9392']
const morel = pattern(-15, -11, [
  '...........KKKKKKKK...........',
  '........KKKooooYRrrKKK........',
  '......KKooYYYoooCCYorrKK......',
  '....KKooYYCCYoooYYooorrrKK....',
  '...KoooYYYYoooooooooYYorrrK...',
  '..KoYYoooooooYYYYooooooYorrK..',
  '.KoYCCYoooooYYCCYYoooYYYYorrK.',
  '.KooYYoooooooYYYYooorrrrrrrBK.',
  'KrrrooooorrrrrrrrrrrrBBBBBBBBK',
  'KBBBrrrrBBBBBBBBBBBBBBBBBBBBBK',
  '.KKKsgCsgCsgCsgCsgCsgCsgCsKKK.',
  '....KKKKKKKKKKKKKKKKKKKKKK....',
])
const face = head({
  skin: skins.pale,
  hair: hairs.silver,
  top: -29,
  worn(b, p) {
    for (const x of [0, 6]) {
      b.d(dyes.t, x - 1, 3, 4)
      b.d(dyes.t, x - 1, 8, 4)
      b.d(dyes.t, x - 2, 4, 1, 4)
      b.d(dyes.t, x + 3, 4, 1, 4)
      if (!p.blink) b.d('#99e3ca', x - 1, 4)
    }
  },
  hat: (b) => morel(b),
})

export const fen = folk({
  steps: 8,
  pace: 4,
  tall: 41,
  voice: 4,
  parts: {
    body: sewn('robe', cloth),
    face,
    sleeve: sleeveOf(cloth),
    skin: skins.pale,
    cuff: peach,
    work: 'writes',
    long: true,
    lap: ['#ae5567', '#543751'],
    // A satchel for whatever wants to be written down later.
    over(b) {
      b.line(ink, -6, -18, 5, -8, 3)
      b.line('#efa855', -5, -18, 5, -8)
      b.d(ink, 2, -9, 9, 7)
      b.d('#98544e', 3, -8, 7, 5)
      b.d(cream, 4, -10, 5, 2)
    },
  },
})
