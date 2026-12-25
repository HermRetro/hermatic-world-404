import { ink, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, legs, arm, skins, hairs, dyes } from './figure.js'

const shirt = pattern(-6, -14, [
  '...KKKKKKK...',
  '..KMMTTTTtK..',
  '.KCCCCCCCssK.',
  '.KMMTTTTTttK.',
  '.KCCCCCCCssK.',
  '.KMMTTTTTttK.',
  '.KCCCCCCCssK.',
  '.KLoLLLLLLBK.',
  '.KLoLLBLLLBK.',
  '.KKKKKKKKKKK.',
])
const cap = pattern(-14, -6, [
  '.......KKKKKKKKK.....',
  '.....KKoYYoooorrKK...',
  '....KoYYooooooorrrK..',
  '....KoYoooooooorrrK..',
  'KKKKKKKoooooooorrrK..',
  'KRRRRRRKKKKKKKKKKKKK.',
  '.KKKKKKK.............',
])
const face = head({
  skin: skins.pale,
  hair: hairs.copper,
  top: -25,
  hat(b) {
    b.d('#e69468', 1, 8)
    b.d('#e69468', 4, 9)
    b.d('#e69468', 8, 8)
    cap(b)
  },
})
const sleeve = [cream, dyes.s]

// Hoop and bag, wherever the stick ends. Hung up, the bag falls; clapped on
// the ground it stands over whatever might be under it.
function net(b, x, y, X, Y, hangs) {
  b.line(ink, x - 1, y - 1, X - 1, Y - 1, 3)
  b.line('#e69468', x, y, X, Y)
  const u = X + Math.sign(X - x) * 6
  const way = hangs ? 1 : -1
  const deep = hangs ? 17 : 10
  const ring = (rx, ry, color) => {
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2
      b.d(color(a), u + Math.round(Math.cos(a) * rx), Y + Math.round(Math.sin(a) * ry))
    }
  }
  for (let i = 0; i < deep; i++) {
    const wide = Math.round(6 * Math.sqrt(1 - (i / deep) ** 2))
    const drift = hangs ? Math.round(i * i * 0.012) : 0
    for (let k = -wide; k <= wide; k++) {
      const edge = Math.abs(k) === wide
      if (edge || (k + i) % 3 === 0) b.d(edge ? '#c5b6b1' : '#857d96', u + k + drift, Y + way * i)
    }
  }
  ring(8, 3, () => ink)
  ring(7, 2, (a) => (Math.sin(a) < 0 ? '#ffcc87' : '#e17c50'))
}

// Wait, wait, wait, now. Then a long look at nothing.
const swing = [
  [-16, -33],
  [-16, -34],
  [-17, -34],
  [-17, -33],
  [6, -42],
  [19, -14],
  [20, -3],
  [20, -3],
  [20, -3],
  [-10, -36],
]

export const netboy = folk({
  size: [84, 68],
  steps: 10,
  pace: 4,
  tall: 32,
  voice: 7,
  parts: {
    body: shirt,
    face,
    sleeve,
    skin: skins.pale,
    legs: {
      y: -7,
      wide: 3,
      cloth: [skins.pale.F, skins.pale.f],
      boot: ['#a45658', '#603449'],
      toe: 2,
    },
    lap: ['#98544e', '#603449'],
    hip: -7,
    reach: 0.85,
    shoulders: [
      [-4, -11],
      [3, -11],
    ],
  },
  draw(b, p) {
    const [x, y] = p.act === 'work' ? swing[p.n] : [-16, -32]
    const down = x > 10
    const front = x > 0
    if (!front) net(b, 2, -10, x, y, true)
    legs(b, p, {
      y: -7,
      wide: 3,
      cloth: [skins.pale.F, skins.pale.f],
      boot: ['#a45658', '#603449'],
      toe: 2,
    })
    if (p.act !== 'ask') arm(b, [-4, -11], [-6, -8], [-3, -6], sleeve, skins.pale)
    shirt(b)
    face(b, down && !p.seen ? { ...p, gaze: Math.max(-1, p.gaze - 1) } : p)
    if (front) net(b, 5, -10, x, y, y < -20)
    const hand = p.act === 'ask' ? [13, -12] : front ? [8, -11] : [4, -9]
    arm(b, [3, -11], [7, -8], hand, sleeve, skins.pale)
  },
})
