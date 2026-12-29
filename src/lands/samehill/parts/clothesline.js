import { ride } from '../../kit/parts/rides/ride.js'
import { sprite } from '../../kit/parts/rides/art.js'
import { along } from '../../kit/parts/rides/rails.js'
import { sway } from '../../kit/parts/rides/ropeway.js'
import { wood } from '../look/colours.js'

// Somebody hangs up washing here. The line runs from the dead pine over a forked pole and on up into the
// fog. While the tree is small one never sees what holds its other end; when it is tall, it is the tree.
const ink = '#11172f'
const [cord, shine] = ['#a98a94', '#d8c3b4']
const R = Math.round
// The line runs so far above the places her feet pass.
const grip = 50

const hanger = sprite(28, 20, (b) => {
  b.d(ink, 12, 0, 5, 7)
  b.d(wood[4], 13, 1, 3, 1)
  b.d(wood[4], 15, 2, 1, 3)
  b.d(wood[4], 13, 5, 2, 2)
  for (let i = 0; i < 12; i++)
    for (const side of [-1, 1]) {
      const [u, v] = [14 + side * i, 7 + R(i * 0.5)]
      b.d(ink, u - 1, v - 1, 3, 5)
      b.d(wood[3], u, v, 1, 3)
      b.d(wood[4], u, v, 1, 1)
    }
  b.d(ink, 2, 14, 25, 4)
  b.d(wood[3], 3, 15, 23, 2)
  b.d(shine, 3, 15, 23, 1)
})

// Three socks, all of them left ones, pegged to the line where it leaves the fog.
const sock = (tone, band) =>
  sprite(12, 18, (b) => {
    b.d(ink, 2, 0, 7, 12)
    b.d(ink, 0, 9, 9, 7)
    b.d(tone, 3, 1, 5, 11)
    b.d(tone, 1, 10, 7, 5)
    b.d(band, 3, 2, 5, 2)
    b.d(band, 1, 12, 2, 3)
    b.d(shine, 5, 0, 1, 3)
  })
const socks = [sock('#694459', '#ed965b'), sock('#62769a', '#bccbd6'), sock('#8a5f68', '#fff3bb')]

function rope({ d }, x, y) {
  d(ink, x, y - 1, 2, 3)
  d(cord, x, y, 2, 1)
}

/** Where nothing can be seen to hold it, the line goes on the way it came until it is out of sight. */
function onward(b, end, line) {
  const from = line.at(0)
  const to = line.at(80)
  const fall = (to.y - from.y) / (to.x - from.x)
  for (let u = 0; u < 34 * 16; u += 2) rope(b, R(end.x - u), R(end.y - grip - fall * u - u * u * 0.0004))
}

export const clothesline = ride({
  w: 24,
  h: 46,
  reach: 8,
  word: 'Grab',
  call: 'Tug',
  ring: 'creak',
  stance: 'hang',
  seat: { y: 0 },
  sag: 5,
  pull: 1.3,
  brisk: 0.95,
  bore: null,
  run: 'pulley',
  stride: 30,
  step: (it, w, dt) => sway(it, w, dt, 40),
  track(b, it, from, to) {
    along(it.line, from, to, ({ x, y }) => rope(b, R(x), R(y) - grip), 2)
  },
  live(it, b, w, t) {
    // Whoever shakes the pole makes them dance.
    const since = w.time - (it.land.state.shaken ?? -9)
    const dance = w.reduced ? 0 : 5 * Math.max(0, 1 - since / 1.8)
    for (const [n, draw] of socks.entries()) {
      const { x, y } = it.line.at(it.line.length - 250 - n * 24)
      draw(
        b.ctx,
        R(x) + (w.reduced ? 0 : R(Math.sin(t * 1.1 + n) + dance * Math.sin(since * 14 + n))),
        R(y) - grip + 18,
      )
    }
  },
  post(b, end, it) {
    const y = R(end.y) - grip
    if (end.which) {
      // Wound round the trunk of the pine.
      for (let u = 0; u < 16; u += 2) rope(b, R(end.x + u), y + R(6 * (1 - (1 - u / 16) ** 2)))
      for (let i = 0; i < 4; i++) b.d(i % 2 ? cord : shine, end.x + 10, y + 2 + i * 3, 12, 2)
      return
    }
    if (it.land.state.tree !== 'tall') return onward(b, end, it.line)
    // Round the trunk, where the last bough leaves it.
    for (let u = 0; u < 66; u += 2) rope(b, R(end.x - u), y - R(Math.sin((u / 66) * Math.PI) * 2))
    for (let i = 0; i < 3; i++) b.d(i % 2 ? cord : shine, end.x - 78, y - 1 + i * 3, 14, 2)
  },
  near(it, b) {
    // Without the tree the hanger waits where nobody can see it either.
    if (!it.trip && it.s < 1 && it.land.state.tree !== 'tall') return
    hanger(b.ctx, R(it.x - it.dx * 0.6), R(it.y) - grip + 18)
  },
})
