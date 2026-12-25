import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, legs, arm, skins, hairs } from './figure.js'

const jacket = pattern(
  -8,
  -19,
  [
    '....KKKKKKKKK...',
    '...KaaAXCCXAAK..',
    '..KaAAAXXXAAADK.',
    '..KaAAADXAAAADK.',
    '..KAAAADDAAAADK.',
    '..KAAGAADAAGADK.',
    '..KAAAAADAAAADK.',
    '..KDAAAADAAADDK.',
    '..KBBBBBGYBBBBK.',
    '..KXXXXXXXXXXXK.',
    '..KXXTXXXXXTXXK.',
    '..KKKKKKKKKKKKK.',
  ],
  { a: '#ff9467', A: '#ba4e5d', D: '#763853', X: '#30546a' },
)
const cap = pattern(-9, -5, [
  '......KKKKKKK.....',
  '....KKMMTTTTtKK...',
  '...KMMTTTTTTTttK..',
  '..KMTTTTTTTTTtttK.',
  '..KttttttttttttNK.',
  '..KYGGYGGYGGYGGoK.',
  '...KKKKKKKKKKKKK..',
])
const face = head({
  skin: skins.umber,
  hair: hairs.silver,
  hat(b, p) {
    for (const x of [1, 6]) {
      b.disk('#efa855', x, 6, 3)
      b.disk(p.blink ? skins.umber.F : cream, x, 6, 2)
      if (!p.blink) b.d(ink, x, 5 + (p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0), 2, 3)
    }
    cap(b)
  },
})
const sleeve = ['#ba4e5d', '#763853']

// Rope over one shoulder, enough for whatever comes apart next.
function coil(b) {
  const turns = [ink, '#d48a59', '#d48a59', ink, '#98544e', ink]
  for (const [i, c] of turns.entries()) b.disk(c, -9, -13, 7 - i, 9 - i)
  b.disk('#763853', -9, -13, 1, 3)
  for (let i = 0; i < 5; i++) b.d(peach, -14 + i * 2, -20 + (i % 2), 1, 2)
  b.line(ink, -6, -21, 4, -9, 3)
  b.line('#d48a59', -5, -21, 4, -9)
}

export const mender = folk({
  size: [76, 64],
  steps: 10,
  pace: 4,
  tall: 36,
  voice: 1,
  parts: {
    body: jacket,
    face,
    over: coil,
    sleeve,
    skin: skins.umber,
    legs: { y: -8, cloth: ['#30546a', '#22243f'] },
    hip: -8,
    shoulders: [
      [-5, -15],
      [4, -15],
    ],
  },
  draw(b, p) {
    const busy = p.act === 'work'
    legs(b, p, { y: -8, cloth: ['#30546a', '#22243f'] })
    if (p.act !== 'ask') arm(b, [-5, -15], [-8, -10], busy ? [4, -10] : [-5, -8], sleeve, skins.umber)
    jacket(b)
    coil(b)
    face(b, busy && !p.seen ? { ...p, gaze: Math.max(-1, p.gaze - 1) } : p)
    if (p.act === 'ask') return arm(b, [4, -15], [10, -12], [17, -14], sleeve, skins.umber)
    if (!busy) return arm(b, [4, -15], [8, -10], [6, -7], sleeve, skins.umber)
    // Over, under, through, and pull.
    const pull = [0, 1, 2, 4, 6, 6, 3, 1, 0, 0][p.n]
    const [x, y] = [11 + pull, -12 - (pull > 3 ? 2 : 0)]
    b.line(ink, 4, -10, x, y, 3)
    b.line('#d48a59', 4, -9, x, y + 1)
    b.disk(ink, 7, -10, 3)
    b.disk('#d48a59', 7, -10, pull > 3 ? 1 : 2)
    b.line('#d48a59', 6, -8, 5, -1)
    arm(b, [4, -15], [9, -14], [x, y], sleeve, skins.umber)
  },
})
