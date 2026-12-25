import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn } from './clothes.js'
import { hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Lift man. Thin, and always at lunch: the lift has waited for the end of this sandwich for years.
const cloth = ['#40679a', '#7fa6c9', '#2c4a72', cream, '#c5b6b1']
const cap = pattern(-9, -6, [
  '....KKKKKKKKK......',
  '..KKYYGGGGGGoKK....',
  '.KYYGGGGGGGGGooK...',
  '.KYGGGoGGGGGoooK...',
  '.KGGGooooooooooBKKK',
  '.KBBBBBBBBBBBBBBBBK',
  '..KKKKKKKKKKKKKKKK.',
])
const face = head({
  skin: skins.pale,
  hair: hairs.rust,
  top: -36,
  worn(b) {
    // Two crumbs that have been there since noon.
    b.d(ink, 1, 8, 7, 2)
    b.d('#a5524f', 1, 8, 6)
    b.d(peach, 8, 10)
  },
  hat: (b) => cap(b),
})

function sandwich(b, x, y, bitten) {
  b.d(ink, x - 1, y - 6, 10, 9)
  b.d(cream, x, y - 5, bitten ? 6 : 8, 2)
  b.d('#99e3ca', x, y - 3, bitten ? 7 : 8, 1)
  b.d('#d9655a', x, y - 2, bitten ? 7 : 8, 1)
  b.d(peach, x, y - 1, 8, 2)
  b.d('#e8a86e', x, y + 1, 8, 1)
}

function lunch(n, at) {
  const up = n === 3 || n === 4
  const [u, v] = up ? [8, -8] : n > 4 && n < 8 ? [9, 2] : [9, 5]
  return {
    near: [6, up ? 0 : 7, u, v],
    far: up ? undefined : [-4, 8, 5, 8],
    gaze: up ? 0 : undefined,
    prop: (b) => sandwich(b, ...at(u - 1, v), n > 3),
  }
}

export const toma = folk({
  steps: 14,
  pace: 3,
  tall: 42,
  voice: 2,
  parts: {
    body: sewn('cardigan', cloth, { Y: '#efa855' }),
    face,
    sleeve: [cream, '#c5b6b1'],
    skin: skins.pale,
    work: lunch,
    hip: -11,
    legs: { y: -12, wide: 3, cloth: ['#40679a', '#2c4a72'] },
    shoulders: [
      [-5, -23],
      [4, -23],
    ],
  },
})
