import { ink, peach, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, legs, arm, skins, hairs, dyes } from './figure.js'

const reed = pattern(-16, -9, [
  '..............KKKKK..............',
  '............KKCYYGoKK............',
  '..........KKCYYGYGGooKK..........',
  '........KKCYYGYYGGGGoooKK........',
  '......KKCYYGYYGYGGoGGGoooKK......',
  '....KKCYYGYYGYYGGGGoGGoGoorKK....',
  '..KKCYYGYYGYYGYGGoGGGoGGoGoorKK..',
  '.KYYGYYGYYGYYGYYGGoGGoGGoGGoorrK.',
  'KBrroorroorroorroorroorroorrrrBBK',
  '.KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.',
])
// A long coat that has been wet since spring, mended at the hem.
const coat = pattern(-8, -21, [
  '...KKKKKKKKKKK...',
  '..KMTTTTTTTTttK..',
  '.KMTTTtKTTTTTttK.',
  '.KMTTttKTTTTTttK.',
  '.KTTTttKTTTTtttK.',
  '.KTTTttKTTTTtttK.',
  '.KBBBBBBBBBGGBBK.',
  '.KTTTttKTTTYYttK.',
  '.KTTTttKTTTTtttK.',
  'KMTTTttKTTTTtttK.',
  'KTTTTttKTTTTTttK.',
  'KTTToottKTTTTtttK',
  'KTTToYttKTTTTtttK',
  'KTTTTtttKTTTTTttK',
  'KTTTTtttKtTTTTttK',
  'KttttttNKNttttttK',
  '.KKKKKKK.KKKKKKK.',
])
const beard = pattern(1, 8, [
  'ss....ss',
  'KCCCCCsK',
  '.KCCCsK.',
  '.KCCssK.',
  '..KCsK..',
  '..KCsK..',
  '...KK...',
])

const face = head({
  skin: skins.umber,
  hair: hairs.silver,
  top: -32,
  hat(b) {
    beard(b)
    reed(b, 0, -1)
  },
})
const sleeve = [dyes.T, dyes.t]

function pole(b, x, lift, lean = 0) {
  b.line(ink, x - 1 + lean, -52 + lift, x - 1, -3 + lift, 4)
  b.line('#98544e', x + lean, -52 + lift, x, -2 + lift, 2)
  b.line('#e69468', x + lean, -52 + lift, x, -2 + lift, 1)
  for (const y of [-38, -14]) b.d(peach, x + Math.round((lean * -y) / 54), y + lift, 2, 2)
}

function lantern(b, x, y) {
  b.d(ink, x - 1, y - 4, 9, 2)
  b.d('#98544e', x, y - 4, 7)
  b.d(ink, x + 5, y - 2, 1, 2)
  b.d(ink, x + 1, y, 9, 11)
  b.d('#603449', x + 2, y + 1, 7, 9)
  b.d('#efa855', x + 3, y + 3, 5, 5)
  b.d(cream, x + 4, y + 4, 2, 3)
  b.d(peach, x + 2, y + 1, 7)
}

// He sounds the ground wherever he stands: up, up, down, and he listens.
const sound = [-2, -5, -7, -7, 0, 0, 0, 0]

export const ferryman = folk({
  size: [80, 76],
  tall: 42,
  pace: 4,
  voice: -4,
  lamp: { x: 16, y: -42, radius: 46, power: 0.8 },
  parts: {
    body: coat,
    face,
    sleeve,
    skin: skins.umber,
    legs: { cloth: ['#603449', '#372946'], gap: 1, wide: 5 },
    lap: sleeve,
    shoulders: [
      [-5, -18],
      [3, -17],
    ],
  },
  draw(b, p) {
    const lift = p.act === 'work' ? sound[p.n] : 0
    const x = 12
    const hand = p.act === 'ask' ? [16, -15] : [x + 1, -20 + Math.round(lift * 0.7)]
    legs(b, p, { cloth: ['#603449', '#372946'], gap: 1, wide: 5 })
    if (p.act !== 'ask') arm(b, [-5, -18], [-8, -13], [-4, -10], sleeve, skins.umber)
    coat(b)
    pole(b, x, lift, p.act === 'work' && lift ? 1 : 0)
    lantern(b, x + 1, -49 + lift)
    face(b, p)
    arm(b, [3, -17], p.act === 'ask' ? [9, -12] : [9, -13], hand, sleeve, skins.umber)
    if (p.act === 'ask') return
    arm(b, [3, -17], [8, -10], [x + 1, -11 + Math.round(lift * 0.8)], sleeve, skins.umber)
  },
})
