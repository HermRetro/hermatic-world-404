import { solHat } from '../../../../art/keepsakes.js'
import { ink, peach } from '../../../../art/brush.js'
import { hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Listens to four channels at once under a blanket full of stars. `wears: 'nightcap'` is how Sol slept in
// the basin.
const blanket = pattern(
  -12,
  -21,
  [
    '......KKKKKKKKKKKK......',
    '....KKaaaAAAAAAAADKK....',
    '...KaaAAAAAAACAAAADDK...',
    '..KaaAACAAAAAAAAAAADDK..',
    '..KaAAAAAAAAAAAAACADDK..',
    '.KaAAAAAAACAAAAAAAADDDK.',
    '.KaAACAAAAAAADAAAAADDDK.',
    '.KAAAAAADAAAADAACAAADDK.',
    '.KAAAAAADACAADAAAAAADDK.',
    'KaAAACAADAAAADAAAAAADDDK',
    'KaAAAAADAAAAAADAACAADDDK',
    'KAAAAAADAAACAADAAAAAADDK',
    'KAACAAADAAAAAADAAAAAADDK',
    'KAAAAAADAAAAAAADAACAADDK',
    'KAAAADAAAACAAAADAAAAADDK',
    'KAAAADAAAAAAAAAADAAAADDK',
    'KYGYGYGYGYGYGYGYGYGYGYGK',
    '.K.K.K.K.K.K.K.K.K.K.K..',
  ],
  { A: '#63548a', a: '#a285be', D: '#3f3760' },
)
const nightcap = pattern(-14, -10, solHat)
const band = pattern(-9, -2, [
  '....KKKKKKKKKKK...',
  '..KKMMMMMTTTTTKK..',
  '.KMMKKKKKKKKKKTTK.',
  '.KMK..........KTK.',
  '.KMK...........K..',
])
const face = head({
  skin: skins.tan,
  hair: hairs.silver,
  top: -31,
  worn(b, p) {
    const cap = p.wears?.includes('nightcap')
    if (cap) nightcap(b)
    // The same headphones as hers, and a pencil behind them.
    if (!cap) band(b)
    b.line(ink, -11, -1, -5, 3, 3)
    b.line(peach, -10, 0, -5, 3)
    b.d(ink, -7, 2, 6, 8)
    b.d('#4a9392', -6, 3, 4, 6)
    b.d('#99e3ca', -6, 3, 2, 6)
  },
})

// A dial, turned by hairs. Then a number, and a line through it.
function listens(n, at) {
  const writes = n > 8
  const u = [0, 0, 1, 1, 1, 0, 0, 0, 1][n] ?? 0
  return {
    near: writes ? [6 + (n % 3), 6] : [9, 3 + u],
    far: [3, 10],
    gaze: writes ? -1 : 0,
    prop(b) {
      const [x, y] = at(5, 8)
      b.d(ink, x - 1, y - 13, 15, 14)
      b.d('#98544e', x, y - 12, 13, 12)
      b.d(peach, x, y - 12, 13)
      b.d('#22243f', x + 6, y - 10, 6, 4)
      b.d('#efa855', x + 7 + u * 2, y - 9, 1, 3)
      b.disk(ink, x + 4, y - 4, 3)
      b.disk('#efa855', x + 4, y - 4, 2)
      b.d(ink, x + 4 + u, y - 6, 1, 2)
    },
  }
}

export const sol = folk({
  steps: 12,
  pace: 3,
  tall: 38,
  voice: 2,
  parts: {
    body: blanket,
    hem: 11,
    face,
    sleeve: ['#63548a', '#3f3760'],
    skin: skins.tan,
    work: listens,
    long: true,
    lap: ['#63548a', '#3f3760'],
    shoulders: [
      [-6, -17],
      [5, -17],
    ],
  },
})
