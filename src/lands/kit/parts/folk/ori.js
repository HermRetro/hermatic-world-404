import { bodyRise } from './poses.js'
import { cream, ink, peach } from '../../../../art/brush.js'
import { sewn, sleeveOf } from './clothes.js'
import { dyes, hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Glider pilot, landing tomorrow. The goggles live on his forehead and have left two rings round his eyes.
const cloth = ['#ba6745', peach, dyes.L, dyes.M, '#4a9392']
const cap = pattern(-10, -7, [
  '.....KKKKKKKKK......',
  '...KKooooooLLLKK....',
  '..KoooLLLLLLLLLLK...',
  '.KooLLLKKKKKKKKKKKK.',
  '.KoLLKYGGGYKYGGGGYK.',
  '.KoLKGttTMGKGttTMGK.',
  '.KLLKGttTTGKGttTTGK.',
  '.KLLLKGGGGKBKGGGGK..',
  '.KBBBBKKKKBBBKKKKK..',
  '.KLLK...............',
  '.KLYK...............',
  '.KLLLK..............',
  '..KLLK..............',
  '..KLLK..............',
  '...KK...............',
])
const face = head({
  skin: skins.tan,
  hair: hairs.copper,
  top: -36,
  worn(b, p) {
    for (const x of [0, 5]) {
      b.d('#ffda9e', x - 1, 4, 4, 5)
      b.d(ink, x, p.blink ? 7 : 5 + (p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0), 2, p.blink ? 1 : 3)
    }
  },
  hat: (b) => cap(b),
})

// He planes a rib, sights along it and planes it shorter.
function planes(n, at) {
  const sights = n > 7
  const u = sights ? 7 : [3, 6, 9, 12, 10, 7, 5, 3][n]
  return {
    near: sights ? [6, -1, 9, -9] : [5 + (u >> 2), 4, u, 5],
    far: sights ? [2, 3, 5, -4] : [-3, 8, 2, 9],
    gaze: sights ? 0 : -1,
    prop(b) {
      const [x, y] = at(1, sights ? -9 : 9)
      const rise = sights ? 0 : 3
      b.line(ink, x, y - 1, x + 22, y - 1 - rise, 4)
      b.line('#e8a86e', x + 1, y, x + 21, y - rise, 2)
      b.line(cream, x + 1, y, x + 21, y - rise)
      if (sights) return
      const [X, Y] = at(u, 5)
      b.d(ink, X - 3, Y, 10, 5)
      b.d('#98544e', X - 2, Y + 1, 8, 3)
      b.disk(peach, X + 7, Y - 1, 1)
    },
  }
}

export const ori = folk({
  size: [84, 72],
  steps: 12,
  pace: 5,
  tall: 43,
  voice: 3,
  parts: {
    body: sewn('cardigan', cloth, { Y: '#efa855' }),
    face,
    sleeve: sleeveOf(cloth),
    skin: skins.tan,
    cuff: '#603449',
    work: planes,
    hip: -11,
    legs: { y: -12, wide: 3, cloth: ['#555073', '#3a3656'], boot: ['#603449', '#372946'] },
    shoulders: [
      [-5, -23],
      [4, -23],
    ],
  },
  // The scarf is longer than he is, and always knows more about the wind.
  live({ d }, p, t, w) {
    if (p.act === 'lie') return
    const top = -25 + bodyRise(p, -11)
    d(ink, -5, top - 1, 13, 5)
    d('#e8843c', -4, top, 11, 3)
    d(peach, -4, top, 11)
    for (let i = 0; i < 28; i++) {
      const wave = w.reduced ? Math.sin(i * 0.3) * 1.5 : Math.sin(t * 4 - i * 0.35) * i * 0.1
      const y = Math.round(top + 1 + i * 0.22 + wave)
      const hem = i > 22 && i % 3 === 1 ? 2 : 4
      d(ink, -6 - i, y - 1, 1, hem + 2)
      d(i > 23 ? cream : i % 9 < 2 ? '#ba4e5d' : '#e8843c', -6 - i, y, 1, hem)
      d(peach, -6 - i, y)
    }
  },
})
