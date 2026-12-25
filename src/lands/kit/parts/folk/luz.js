import { cream, ink, peach } from '../../../../art/brush.js'
import { dyes, hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Grinds lenses. Broad, burnt forearms, one pair of spectacles to see with and one to look for it.
const body = pattern(-10, -20, [
  '.....KKKKKKKKKKK.....',
  '...KKMMTLTTTLTttKK...',
  '..KMMTTLTTTTLTTttK...',
  '.KMTTTLLLLLLLLTtttK..',
  '.KMTTLoLLLLLLLLtttK..',
  '.KTTTLoLLLLLLLBtttK..',
  '.KTTTLoLLLLLLLBtttK..',
  '.KTBBBBBBBBBBBBBttK..',
  '.KTTLoLLLLLLLLLBttK..',
  '.KTTLoLLKYGKLLLBttK..',
  '.KTtLoLLKKKKLLLBttK..',
  '.KTtLoLLLLLLLLLBttK..',
  '.KttLLLLLLLLLLBBttK..',
  '..KKBBBBBBBBBBBBKK...',
  '....KKKKKKKKKKKK.....',
])
const wrap = pattern(-10, -8, [
  '.......KKKKKKKK.....',
  '.....KKwwwwwwCsKK...',
  '...KKwwCCCCCCCsCsK..',
  '..KwwCwwwwwwwssCCCsK',
  '.KwwCCCCCssCCCCCCCsK',
  '.KCCCCssCCCCCCCssssK',
  'KCwwssCCCCCwwssgggK.',
  'KCwsCCCwwwwsssggKK..',
  'KCsswwwsssgggKKK....',
  'KsCssgggKKKKK.......',
  'KssggKK.............',
  'KggsK...............',
  'KCsgK...............',
  'KssgK...............',
  'KCsgK...............',
  'KCssK...............',
  'KssgK...............',
  '.KKK................',
])
const lens = (b, x, y, lid) => {
  b.d(ink, x - 1, y - 1, 6, 6)
  b.d('#efa855', x, y, 4, 4)
  b.d(lid ? skins.umber.F : '#99e3ca', x + 1, y + 1, 2, 2)
}
const face = head({
  skin: skins.umber,
  hair: hairs.raven,
  top: -30,
  worn(b, p) {
    for (const x of [0, 5]) {
      b.d('#efa855', x - 1, 4, 4)
      b.d('#efa855', x - 1, 9, 4)
      b.d('#efa855', x - 2, 5, 1, 4)
      if (!p.blink) b.d(cream, x + 2, 5)
    }
  },
  hat(b, p) {
    wrap(b)
    for (const x of [-1, 5]) lens(b, x, -3, false)
    // The blue bead at her ear.
    b.disk(ink, -5, 11, 2)
    b.disk('#4a72ae', -5, 11, 1)
    b.d(p.blink ? '#4a72ae' : '#99e3ca', -5, 10)
  },
})

// Round, and round, and hold it to the light: nearly.
function grinds(n, at) {
  if (n > 8)
    return {
      near: [7, -2, 11, -11],
      gaze: 1,
      front(b) {
        const [x, y] = at(12, -13)
        b.disk(ink, x, y - 3, 5)
        b.disk('#4a9392', x, y - 3, 4)
        b.disk('#99e3ca', x - 1, y - 4, 2)
        b.d(cream, x - 2, y - 6, 2, 2)
      },
    }
  const [u, v] = [
    [9, 6],
    [11, 5],
    [13, 6],
    [11, 7],
  ][n % 4]
  return {
    near: [6, 4, u, v],
    far: [-2, 7, u - 5, v + 1],
    gaze: -1,
    prop(b) {
      const [x, y] = at(8, 9)
      b.d(ink, x - 5, y - 1, 16, 5)
      b.d('#656985', x - 4, y, 14, 3)
      b.d('#efc49a', x - 4, y, 14, 1)
    },
    front(b) {
      const [x, y] = at(u, v)
      b.d(ink, x - 4, y + 1, 9, 3)
      b.d('#99e3ca', x - 3, y + 2, 7, 1)
      if (n % 4 === 2) b.d(peach, x + 6, y, 2)
    },
  }
}

export const luz = folk({
  steps: 13,
  pace: 5,
  tall: 38,
  voice: 0,
  parts: {
    body,
    face,
    // Rolled up to the shoulder: what one sees is arm.
    sleeve: [skins.umber.f, '#6d3349'],
    skin: skins.umber,
    work: grinds,
    legs: { y: -7, wide: 5, gap: 2, cloth: [dyes.t, dyes.N] },
    hip: -8,
    lap: ['#98544e', '#603449'],
    shoulders: [
      [-7, -16],
      [5, -16],
    ],
  },
})
