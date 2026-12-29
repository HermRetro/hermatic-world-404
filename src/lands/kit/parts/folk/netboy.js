import { ink, cream } from '../../../../art/brush.js'
import { folk } from './folk.js'
import { pattern, head, skins, hairs, dyes } from './figure.js'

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
  [13, -42],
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
    work(n, at) {
      const [x, y] = swing[n]
      // The pole passes behind the cap on the backswing and into
      // the near hand as the hoop comes down.
      if (x < 0) {
        const [hx, hy] = at(-13, 2)
        return { far: [-13, 2], behind: (b) => net(b, hx, hy, x, y, true) }
      }
      const v = y < -20 ? -3 : 1
      const [hx, hy] = at(6, v)
      return {
        near: [6, v],
        gaze: x > 14 ? -1 : 1,
        prop: (b) => net(b, hx, hy, x, y, y < -20),
      }
    },
  },
})
