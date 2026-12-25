import { ink, peach, cream } from '../../../art/brush.js'
import * as art from '../../kit/parts/rides/art.js'
import { pour } from '../../kit/parts/currents/pour.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { speck } from '../../kit/paint/raster.js'
import { prompts } from '../../words.js'
import { afterwards, birds, ground, landmark, plank, prop } from './landmark.js'
import { rill, water } from './water.js'

// The aqueduct. Its second arch is gone, and Nell has shut the channel with a board so that nobody waits under it for
// nothing. Whole again it carries water: that falls beside the lift, runs along the road as far as the old wheel, and
// everything beside it grows green. A leaf that has blown into it carries whoever climbs on.
const R = Math.round
const { wood } = art
/** The channel, and what of the vaults may be painted over. */
const channel = { left: 2740, right: 2978, top: ground(2978) - 126 }
const spout = 3006
const [from, to] = [3000, 3618]
const [quay, wheel] = [3052, 3600]

/** She walks along its bank: the water shows in the cut of the road, under the grass. */
const level = (x) => ground(x) + 4

const arch = landmark('seam', {
  mend: (it, w) => w.noise('pour', spout, channel.top, { size: 1.6 }),
  step(it, w) {
    if (it.at === null) return
    w.hold('water', { id: it.name, x: spout, y: it.y - 44, range: 380, gain: 0.25, pitch: 0 })
  },
  x: 2990,
  y: ground(2990),
  w: 700,
  h: 220,
  broken: {
    paint(it, b) {
      for (const [x, lean] of [
        [2884, 4],
        [2912, 0],
        [2946, -3],
      ])
        prop(b, x, 6, ground(x), lean)
      plank(b, 2872, 2, 86)
      // The board at the end of the channel, with her rag.
      const [x, y] = [channel.right, channel.top]
      b.d(ink, x - 1, y - 8, 7, 26)
      b.d(wood.dark, x, y - 7, 5, 24)
      b.d(wood.face, x, y - 7, 3, 24)
      b.d('#ffcc87', x, y - 7, 1, 24)
      b.d('#c8434f', x + 4, y - 3, 6, 5)
      b.d('#c8434f', x + 6, y + 2, 3, 6)
      b.d('#e98a70', x + 4, y - 3, 6, 1)
    },
  },
  whole: {
    paint(it, b, w, t, age) {
      const { left, right, top } = channel
      // It fills from the west, where a pipe comes up the first pier.
      const full = left + Math.min(1, age / 1.6) * (spout - left)
      const foot = ground(left - 18)
      b.d(ink, left - 22, top - 6, 9, foot - top + 8)
      b.d(art.brass.dark, left - 21, top - 5, 7, foot - top + 6)
      b.d(art.brass.face, left - 21, top - 5, 3, foot - top + 6)
      for (let y = top + 20; y < foot; y += 34) {
        b.d(ink, left - 24, y, 13, 5)
        b.d(art.brass.light, left - 23, y + 1, 11, 2)
      }
      b.d(ink, left - 22, top - 8, 26, 8)
      b.d(art.brass.face, left - 21, top - 7, 24, 5)
      b.d(art.brass.light, left - 21, top - 7, 24, 1)
      // Boards for the last piece of the way, on two irons in the wall of the channel.
      b.line(ink, right + 2, top + 26, spout + 4, top + 8, 3)
      b.d(ink, right - 3, top + 1, spout - right + 12, 9)
      b.d(wood.dark, right - 2, top + 2, spout - right + 10, 7)
      b.d(wood.face, right - 2, top + 2, spout - right + 10, 4)
      b.d(peach, right - 2, top + 2, spout - right + 10, 1)
      rill(b, left, R(full), () => top - 3, 4, w.reduced ? 0 : t)
      for (let n = 0; n < 9; n++) {
        const x = left + 12 + n * 27
        b.d('#4d7a5e', x, top + 3, 3, 3 + R(speck(n, 8) * 9))
        b.d('#91ac76', x + 1, top + 3, 1, 2 + R(speck(n, 9) * 6))
      }
    },
    // What grows beside it, before the old walls and under her feet.
    atop(it, b, w, t, age) {
      const grown = Math.min(1, age / 5)
      rill(b, from, from + R((to - from) * Math.min(1, age / 3)), level, 7, w.reduced ? 0 : t)
      for (let x = from + 4, n = 0; x < to; n++, x += 5 + R(speck(n, 21) * 6)) {
        const high = R((3 + speck(n, 22) * 9) * grown)
        const y = ground(x) + 2
        const wind = w.reduced ? 0 : R(Math.sin(t * 1.3 + x * 0.04) * 0.8)
        b.d('#35604f', x, y - high, 2, high)
        b.d('#91ac76', x + wind, y - high, 1, Math.max(1, high - 3))
        if (n % 6 || grown < 1) continue
        const tone = ['#f7e6b5', '#e98a70', '#b198ff'][(n / 6) % 3]
        b.d(tone, x - 1 + wind, y - high - 2, 4, 2)
        b.d(cream, x + wind, y - high - 3, 2, 2)
      }
      for (const x of [3130, 3292, 3505]) reeds(b, x, grown, w.reduced ? 0 : t)
    },
  },
})

function reeds({ d }, x, grown, t) {
  for (let n = 0; n < 5; n++) {
    const u = x + n * 5
    const y = ground(u) + 5
    const high = R((16 + speck(n, x) * 15) * grown)
    const wind = R(Math.sin(t * 1.1 + n + x) * 1)
    d('#35604f', u, y - high, 2, high)
    d('#4d7a5e', u, y - high, 1, high)
    d(ink, u + wind - 1, y - high - 7, 4, 8)
    d('#a45658', u + wind, y - high - 6, 2, 6)
  }
}

const hull = art.sprite(52, 26, (b) => {
  for (let u = 3; u < 49; u++) {
    const k = Math.abs(u - 25) / 23
    const top = 17 - R(9 * k ** 3)
    b.d(ink, u, top - 1, 1, 8 - R(4 * k))
    b.d('#a45658', u, top, 1, 6 - R(4 * k))
    b.d('#d97a63', u, top, 1, 2)
    b.d(peach, u, top, 1, 1)
    if (u % 7 === 3) b.d('#7a3f52', u, top + 2, 1, 3)
  }
  // The stalk is its mast.
  b.line(ink, 46, 9, 50, 1, 3)
  b.line('#d48a59', 46, 9, 50, 1)
})
const leaf = ride({
  w: 48,
  h: 22,
  word: prompts.climbOn,
  call: prompts.whistle,
  stance: 'sit',
  seat: { y: 3 },
  bore: null,
  atop: true,
  pull: 0.2,
  brisk: 1.1,
  run: 'pour',
  stride: 220,
  track: () => {},
  step(it, w) {
    it.dy = w.reduced ? 0 : Math.sin(w.time * 2 + it.travel * 0.03) * 1.2
    if (w.reduced || it.v < 60 || w.ticks % 5) return
    const { light, skin } = water
    w.puff({
      x: it.x + it.way * 24,
      y: it.y + 2,
      count: 1,
      vy: -50,
      spread: 40,
      gravity: 260,
      colors: [light, skin],
    })
  },
  paint: (it, b) =>
    hull(b.ctx, it.x, it.y + 5, { flip: it.way < 0, slope: it.ty / Math.max(0.5, it.tx) }),
})

const course = []
for (let x = quay + 40; x < wheel; x += 40) course.push({ x, y: ground(x), bend: 20 })
const boat = leaf({
  id: 'leaf',
  x: quay,
  y: ground(quay),
  free: true,
  to: [...course, { trail: '', x: wheel }],
})

export const seam = [
  arch,
  birds('seam', 2916, -60),
  afterwards('seam', [
    pour({ id: 'aqueduct-fall', x: spout, y: channel.top + 12, wide: 12, from: 'left', style: 'wood' }),
    boat,
  ]),
]
