import { folk } from './folk.js'
import { pattern } from './figure.js'
import { tones } from '../../paint/oldpage.js'

// She swept here before. On the old page she still does, in the four colours it
// had, and she is drawn the way things were drawn then.
const [a, b2, c, e] = tones
const four = { K: a, D: b2, M: c, W: e }
const body = pattern(
  -8,
  -29,
  [
    '....KKKKKKKK....',
    '...KWWWWWWMMK...',
    '..KWWMWWMWWMMK..',
    '..KWWWWWWWWMDK..',
    '..KKKKKKKKKKKK..',
    '..KDKWWWWWWWKK..',
    '..KDKWWWWWWWK...',
    '..KDKWWWWWWWK...',
    '..KKKWWWWWWWK...',
    '.KWKKKWWWWWK....',
    '.KWWK.KKKKK.....',
    '..KK.KDDDDDK....',
    '....KDDWWWDDK...',
    '...KDDMWWWMDDK..',
    '...KDDMWWWMDDK..',
    '...KDDMWWWMDDK..',
    '...KKKMWWWMKKK..',
    '...KDDMWWWMDDK..',
    '..KDDDMWWWMDDDK.',
    '..KDDDMWMWMDDDK.',
    '..KDDDMWMWMDDDK.',
    '.KDDDDMWMWMDDDDK',
    '.KDDDDMMMMMDDDDK',
    '.KKKKKKKKKKKKKKK',
    '....KDDK.KDDK...',
    '....KDDK.KDDK...',
    '....KKKKKKKKKK..',
    '...KMMMK.KMMMK..',
    '...KKKKK.KKKKK..',
  ],
  four,
)

const sweep = [0, 3, 6, 8, 8, 5, 2, 0]

export const keeper = folk({
  size: [72, 60],
  steps: 8,
  pace: 5,
  tall: 36,
  voice: 5,
  draw(b, p) {
    const drop = p.step !== undefined && p.step % 2 ? 1 : 0
    body(b, 0, drop)
    const v = -23 + (p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0) + drop
    for (const x of p.turn ? [-2, 1] : [0, 3]) b.d(a, x, p.blink ? v + 1 : v, 1, p.blink ? 1 : 2)
    if (p.mouth) b.d(a, p.turn ? -1 : 1, -20 + drop, 2)
    const x = p.act === 'work' ? sweep[p.n] : 2
    const hand = p.act === 'ask' ? [14, -14] : [8 + (x >> 2), -13]
    if (p.act !== 'ask') {
      b.line(a, 6, -27, 9 + x, -7, 3)
      b.line(e, 7, -27, 10 + x, -7, 1)
      for (let i = 0; i < 7; i++) {
        const wide = 4 + i
        b.d(a, 9 + x - (wide >> 1), -7 + i, wide + 2)
        b.d(i % 2 ? c : e, 10 + x - (wide >> 1), -7 + i, wide)
      }
    }
    b.line(a, 3, -16, hand[0] - 1, hand[1] - 2, 5)
    b.line(b2, 4, -15, hand[0], hand[1] - 1, 3)
    b.d(a, hand[0] - 1, hand[1] - 2, 5, 5)
    b.d(e, hand[0], hand[1] - 1, 3, 3)
  },
  // Dust, by the pixel.
  live({ d }, p, t, w) {
    if (p.act !== 'work' || p.n < 2 || p.n > 5 || w.reduced) return
    for (let i = 0; i < 3; i++) d(tones[2], 21 + i * 4 + p.n, -1 - ((p.n + i) % 4) * 2, 2, 2)
  },
})
