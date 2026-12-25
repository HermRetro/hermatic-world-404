import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// People with a house and hours of their own.
const shoes = { y: -13, wide: 4, cloth: ['#3a3656', '#22243f'], boot: ['#603449', '#372946'] }
const upright = [
  [-5, -23],
  [4, -23],
]

// Steward of a house where time runs the other way. His tie and his coat tails fall upwards.
const suit = ['#857d96', '#c5b6b1', '#555073', cream, dyes.s]
export const otis = folk({
  tall: 45,
  voice: -3,
  parts: {
    body: sewn('cardigan', suit, { Y: '#555073' }),
    face: head({
      skin: skins.pale,
      hair: hairs.silver,
      top: -38,
      worn(b) {
        // Whiskers down to the chin, and a parting as straight as a table.
        b.d('#ac8a8a', -5, 7, 3, 4)
        b.d('#fce2bb', -5, 7, 2, 3)
        b.d('#ac8a8a', 2, 1, 1, 2)
      },
    }),
    sleeve: sleeveOf(suit),
    skin: skins.pale,
    cuff: cream,
    work: 'reads',
    hip: -14,
    legs: { ...shoes, cloth: ['#857d96', '#555073'], boot: ['#cf554a', '#863d49'], toe: 2 },
    shoulders: upright,
    behind(b) {
      for (const [x, y] of [
        [-13, -27],
        [-9, -23],
      ]) {
        b.line(ink, x + 5, y + 13, x, y, 5)
        b.line('#555073', x + 6, y + 13, x + 1, y + 1, 3)
        b.d('#857d96', x + 1, y, 2, 2)
      }
    },
    over(b) {
      b.line(ink, 2, -24, 11, -31, 4)
      b.line('#cf554a', 2, -23, 11, -30, 2)
      b.d(peach, 11, -31, 2)
    },
  },
})

// Alone since a while, and busy. Yellow, with the sleeves up and the washing over one shoulder.
const lemon = ['#efa855', '#ffe98f', '#a8664e', cream, dyes.s]
export const odile = folk({
  tall: 41,
  voice: 3,
  parts: {
    body: sewn('dress', lemon),
    face: head({
      skin: skins.umber,
      hair: hairs.silver,
      top: -30,
      hat(b) {
        // A knot on top, and two pegs in it because that is where they are found again.
        b.disk(ink, -1, -3, 5, 4)
        b.disk('#ac8a8a', -1, -3, 4, 3)
        b.disk('#fce2bb', -2, -4, 2, 1)
        for (const x of [-4, 3]) {
          b.d(ink, x - 1, -9, 3, 7)
          b.d(peach, x, -8, 1, 5)
        }
      },
    }),
    // Bare arms.
    sleeve: ['#c77a56', '#904754'],
    skin: skins.umber,
    work: 'waters',
    long: true,
    lap: ['#efa855', '#a8664e'],
    over(b) {
      b.d(ink, -9, -21, 7, 12)
      b.d(cream, -8, -20, 5, 10)
      b.d('#d9655a', -8, -17, 5)
      b.d('#d9655a', -8, -13, 5)
      b.d(dyes.s, -4, -20, 1, 10)
    },
  },
})

// Shows with his whole arm where it will rain, and holds an umbrella in case he is right.
const checks = ['#4a9392', '#99e3ca', dyes.t, cream, dyes.s]
export const forecaster = folk({
  tall: 44,
  voice: 2,
  steps: 8,
  pace: 3,
  parts: {
    body: sewn('cardigan', checks, { Y: peach }),
    face: head({
      skin: skins.pale,
      hair: hairs.straw,
      top: -38,
      worn(b) {
        b.d(ink, 0, 8, 9, 2)
        b.d('#f3bd6b', 1, 8, 7)
      },
      hat(b) {
        // The hair has its own weather.
        b.line(ink, -3, 0, -8, -3, 4)
        b.line('#f3bd6b', -3, 1, -7, -2, 2)
      },
    }),
    sleeve: sleeveOf(checks),
    skin: skins.pale,
    cuff: cream,
    work: (n, at) => ({
      near: [7, 0 - (n & 2), 14, -8 + (n % 4) * 3],
      far: [-11, 5, -9, 9],
      gaze: n < 4 ? 0 : 1,
    }),
    hip: -14,
    legs: shoes,
    shoulders: upright,
    behind(b) {
      b.line(ink, -13, -32, -13, -3, 5)
      b.line('#cf554a', -12, -30, -12, -8, 3)
      b.line(peach, -12, -30, -12, -8)
      b.line(peach, -12, -7, -12, -3)
      b.d(ink, -16, -34, 6, 3)
      b.d(peach, -15, -33, 4)
    },
  },
})

// He has the questions on cards, and more answers than questions.
const tails = ['#a45658', '#f39b72', '#603449', cream, dyes.s]
const tie = pattern(-5, -26, ['KKK.KKK', 'KYYKYGK', 'KYGKGGK', 'KKK.KKK'])
export const quizmaster = folk({
  tall: 46,
  voice: -1,
  parts: {
    body: sewn('cardigan', tails, { Y: peach }),
    face: head({
      skin: skins.tan,
      hair: hairs.raven,
      top: -38,
      worn(b, p) {
        if (!p.mouth) b.d(cream, 2, 8, 5)
        b.d(ink, 0, 7, 9)
      },
      hat(b) {
        // Hair like a loaf.
        b.d(ink, -7, -5, 15, 6)
        b.d('#29223e', -6, -4, 13, 5)
        b.d('#7d6a8e', -4, -4, 9)
        b.d('#52405e', -5, -3, 10)
      },
    }),
    sleeve: sleeveOf(tails),
    cuff: cream,
    work: (n, at) => ({
      near: [6, 5, 11, n === 7 ? -2 : 3],
      far: [-2, 8, 7, 8],
      gaze: n > 5 ? 0 : -1,
      prop(b) {
        const [x, y] = at(8, n === 7 ? -2 : 4)
        b.d(ink, x, y - 4, 10, 8)
        b.d(cream, x + 1, y - 3, 8, 6)
        b.d('#98544e', x + 2, y - 1, 5)
        b.d('#98544e', x + 2, y + 1, 3)
      },
    }),
    hip: -14,
    legs: shoes,
    shoulders: upright,
    over: (b) => tie(b, 1),
  },
})

// Whispers behind a bush, always a little moved. Leaves on the hat, and a microphone that is a mitten.
const moss = ['#6b9a68', '#a8ca83', dyes.t, dyes.L, dyes.B]
const thicket = pattern(-13, -9, [
  '......KK....KKK.KK......',
  '...KKKTMKKKKTTMKTMKK....',
  '..KMMTTTTMMTTTTTTTTMK...',
  '.KTTTtTTTTTtTTMMTTttTKK.',
  'KMTTttTTMTTTTttTTTTTTTMK',
  'KTttTTTTTttTTTTTttTTttTK',
  '.KKtttKtttttKtttttKtttK.',
  '...KKK.KKKKKKKKKKK.KKK..',
])
export const presenter = folk({
  tall: 41,
  voice: 1,
  parts: {
    body: sewn('jacket', moss),
    face: head({ skin: skins.pale, hair: hairs.rust, top: -30, hat: (b) => thicket(b, 1, 2) }),
    sleeve: sleeveOf(moss),
    skin: skins.pale,
    work: (n, at) => ({
      near: [6, 3, 9, -1],
      far: [-10, 6, -8, 9],
      gaze: n === 7 ? -1 : 0,
      prop(b) {
        const [x, y] = at(9, -1)
        b.d(ink, x, y - 7, 7, 9)
        b.d('#857d96', x + 1, y - 6, 5, 7)
        b.d(cream, x + 1, y - 6, 4, 2)
      },
    }),
    legs: { cloth: ['#603449', '#372946'], wide: 4 },
  },
})
