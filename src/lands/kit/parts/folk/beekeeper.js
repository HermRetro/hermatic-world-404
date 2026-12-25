import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, legs, arm, skins, hairs, dyes } from './figure.js'

const smock = pattern(-9, -21, [
  '....KKKKKKKKKKK....',
  '..KKwwCCCCCCCssKK..',
  '.KwwCCCCCCCCCCssK..',
  '.KwCCCsCCCCCCsssK..',
  'KwwCCsCCCCCCCCssK..',
  'KwCCCsCCGGGCCCsgK..',
  'KwCCCsCCGoGCCCsgK..',
  'KwCCCsCCCCCCCCsgK..',
  'KLLLLLLLLYYLLLLBK..',
  'KwCCCsCCCCCCCCsgK..',
  'KwCCCsCCCCCCCCsgK..',
  'KwCCCsCCCCsCCCsgK..',
  'KsCCCsCCCCsCCssgK..',
  '.KsssssssssssggK...',
  '..KKKKKKKKKKKKK....',
])
const straw = pattern(-15, -6, [
  '..........KKKKKKKKK...........',
  '........KKCYYYYYGGGKK.........',
  '.......KCYYYYYYGGGGGoK........',
  '.......KYYYGYYYGGGGooK........',
  '.......KrrrrrrrrrrrrrK........',
  '..KKKKKKKYYYYYYYYYYYGKKKKKKK..',
  '.KCCYYYYYYYGGYYGGYYGGGGGGGooK.',
  '.KKooGGooGGooGGooGGooGGoorrKK.',
  '...KKKKKKKKKKKKKKKKKKKKKKKK...',
])

// Behind the net only two eyes are certain.
function net(b) {
  for (let y = 0; y < 13; y++) {
    b.d(ink, -12, 1 + y)
    b.d(ink, 13, 1 + y)
  }
  b.d('#4b4a68', -11, 2, 24, 13)
  for (let y = 0; y < 13; y++) for (let x = (y % 2) * 2; x < 24; x += 4) b.d('#7c7893', -11 + x, 2 + y)
  b.d(ink, -11, 14, 24, 1)
  b.d(dyes.s, -11, 13, 24, 1)
}

const face = head({
  skin: skins.umber,
  hair: hairs.copper,
  top: -31,
  eyes: false,
  hat(b, p) {
    net(b)
    const v = p.gaze > 0 ? 5 : p.gaze < 0 ? 8 : 6
    for (const x of [1, 6])
      b.d(p.blink ? '#7c7893' : cream, x, v + (p.blink ? 1 : 0), 2, p.blink ? 1 : 3)
    if (p.mouth) b.d(peach, 3, 11, 3, 1)
    straw(b)
  },
})
const sleeve = [cream, dyes.s]

function smoker(b, x, y, squeeze) {
  b.d(ink, x - 6 + squeeze, y - 4, 7 - squeeze, 10)
  b.d('#a45658', x - 5 + squeeze, y - 3, 5 - squeeze, 8)
  b.d('#e17c50', x - 5 + squeeze, y - 3, 1, 8)
  b.d(ink, x, y - 6, 9, 13)
  b.d('#857d96', x + 1, y - 2, 7, 8)
  b.d(cream, x + 2, y - 1, 1, 6)
  b.d('#555073', x + 6, y - 2, 2, 8)
  b.d('#857d96', x + 2, y - 5, 5, 2)
  b.line(ink, x + 5, y - 6, x + 11, y - 9, 4)
  b.line('#857d96', x + 5, y - 5, x + 11, y - 8, 2)
}

const pumping = (p) => p.act === 'work' && p.n < 6

/** @type {any} */
const working = {
  size: [84, 68],
  steps: 10,
  pace: 4,
  tall: 40,
  voice: -1,
  parts: {
    body: smock,
    face,
    sleeve,
    skin: skins.umber,
    cuff: peach,
    legs: { cloth: [dyes.s, dyes.g], wide: 5, boot: ['#4a9392', '#30546a'] },
    lap: [cream, dyes.s],
    shoulders: [
      [-6, -17],
      [4, -17],
    ],
  },
  draw(b, p) {
    legs(b, p, { cloth: [dyes.s, dyes.g], wide: 5, boot: ['#4a9392', '#30546a'] })
    if (p.act !== 'ask') arm(b, [-6, -17], [-9, -12], [-6, -8], sleeve, skins.umber, peach)
    smock(b)
    face(b, p)
    if (p.act === 'ask') return arm(b, [4, -17], [10, -13], [17, -15], sleeve, skins.umber, peach)
    const squeeze = pumping(p) && p.n % 2 ? 2 : 0
    const y = p.act === 'work' ? -13 : -10
    smoker(b, 14, y, squeeze)
    arm(b, [4, -17], [7, -12], [10 + squeeze, y + 1], sleeve, skins.umber, peach)
  },
  // Smoke, and whoever has not gone home yet.
  live({ d }, p, t, w) {
    if (p.act === 'work' && !w.reduced)
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.45 + i / 3) % 1
        const size = u < 0.3 ? 2 : u < 0.8 ? 3 : 2
        d(
          u < 0.5 ? '#c5b6b1' : '#857d96',
          26 + u * 9 + Math.sin(u * 7 + i) * 2,
          -23 - u * 17,
          size,
          size,
        )
      }
    for (let i = 0; i < 4; i++) {
      const a = (w.reduced ? 0 : t) * (1.1 + i * 0.23) + i * 1.7
      const x = Math.round(Math.sin(a) * (19 + i * 3))
      const y = Math.round(-25 + Math.sin(a * 1.7 + i) * 11)
      d(ink, x - 1, y, 4, 2)
      d(peach, x, y)
      d('#efa855', x + 1, y)
      d(cream, x, y - 1 - (Math.floor(t * 9 + i) % 2 && !w.reduced ? 1 : 0), 2, 1)
    }
  },
}
export const beekeeper = folk(working)

// Hob has put a chimney on his: a hat that is lit keeps the ones off that did not read the sign.
const chimney = pattern(-3, -19, [
  '.KKKKKK.',
  'KgsssgVK',
  'KKKKKKKK',
  '.KgsgVK.',
  '.KgsgVK.',
  '.KgsgVK.',
  '.KgsgVK.',
  '.KoGooK.',
  '.KKKKKK.',
])
const lit = (b, p) => {
  chimney(b, p.turn ? 1 : 0, -26 + (p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0))
  face(b, p)
}
export const hob = folk({
  ...working,
  tall: 48,
  draw(b, p) {
    chimney(b, 0, -26 + (p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0))
    working.draw(b, p)
  },
  parts: { ...working.parts, face: lit, chin: -19 },
  live(b, p, t, w) {
    working.live(b, p, t, w)
    if (p.act === 'lie') return
    const low = p.seat === undefined ? 0 : 9 - p.seat
    for (let i = 0; i < 4; i++) {
      const u = w.reduced ? i / 4 : (t * 0.3 + i / 4) % 1
      const size = u < 0.3 ? 2 : u < 0.75 ? 4 : 3
      const x = 1 - u * 13 + Math.sin(u * 6 + i) * 2
      b.d(u < 0.5 ? '#c5b6b1' : '#857d96', x, -46 - u * 18 + low, size, size)
    }
  },
})
