import { cream, ink, peach } from '../../../../art/brush.js'
import { dyes, hairs, head, pattern, skins } from './figure.js'
import { folk } from './folk.js'

// Small, broad, red wool, a rope over one shoulder and on her head the hood she climbed Frostveil in.
const wool = pattern(
  -11,
  -19,
  [
    '.....KKKKKKKKKKK.....',
    '...KKaaaAAAAAADDKK...',
    '..KaaAACAACAACAADDK..',
    '.KaaAACACACACACAADDK.',
    '.KaAAAACAACAACAAADDK.',
    'KaAAAAAAAAAAAAAAADDDK',
    'KaACAACAACAACAACAADDK',
    'KAAACACACACACACACADDK',
    'KAACAACAACAACAACAADDK',
    'KAAAAAAAAAAAAAAAADDDK',
    'KADADADADADADADADADDK',
    '.KDDDDDDDDDDDDDDDDDK.',
    '..KKKKKKKKKKKKKKKKK..',
  ],
  { A: '#cf554a', a: '#ff8767', D: '#8d3346' },
)
const hood = pattern(-11, -9, [
  '........KKKK.........',
  '.......KwwCsK........',
  '.......KCwssK........',
  '.....KKKCsssKKK......',
  '....KMMMTTTTTttKK....',
  '...KMTTTTTTTTTTttK...',
  '..KMTTMTTTMTTTMTttK..',
  '.KMTTMTMTMTMTMTMTttK.',
  '.KTTTTTTTTTTTTTTTTtK.',
  'KTTTTCCCCCCCCCCCCCtK.',
  'KTTCCwwwwCCwwwwCCwsKK',
  'KtCwwCsssssssssssCwsK',
  'KTCwCsKKKKKKKKKKKswCK',
  'KtCwsK...........KCsK',
  'KtCwCK...........KCsK',
  'KttCsK...........KCsK',
  '.KtCCsK.........KCsK.',
  '..KtCCsK.......KssK..',
  '...KtCCsKKKKKKKssK...',
  '....KKCCCCCCCCsKK....',
  '......KKKKKKKKK......',
])
const face = head({ skin: skins.umber, hair: hairs.raven, top: -28, hat: (b) => hood(b) })

function rope(b) {
  b.line(ink, -9, -19, 7, -8, 5)
  b.line('#d48a59', -8, -18, 7, -7, 3)
  for (let i = 0; i < 7; i++) b.d(peach, -7 + i * 2, -17 + Math.round(i * 1.4), 1, 2)
  b.disk(ink, 7, -7, 5, 6)
  b.disk('#d48a59', 7, -7, 4, 5)
  b.disk('#8d3346', 7, -7, 2, 3)
}

export const wyn = folk({
  steps: 8,
  pace: 3,
  tall: 38,
  voice: 1,
  parts: {
    body: wool,
    face,
    over: rope,
    sleeve: ['#cf554a', '#8d3346'],
    skin: skins.umber,
    cuff: cream,
    work: 'waters',
    legs: { y: -8, wide: 5, gap: 2, cloth: [dyes.t, dyes.N], boot: ['#c5b6b1', '#857d96'] },
    hip: -8,
    shoulders: [
      [-7, -15],
      [6, -15],
    ],
  },
})
