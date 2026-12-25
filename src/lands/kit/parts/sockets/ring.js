import { ink, plum, violet, peach } from '../../../../art/brush.js'
import { still } from '../../paint/decor.js'
import { mouthX, mouthY } from '../../gear/cable.js'
import { brass } from './tones.js'
import { jack, settle, follow } from './flow.js'

const R = Math.round

const rings = {
  ...jack,
  ring: true,
  sign: { x: 0, y: 56 },
  step(it, w, dt) {
    if (!it.settled) settle(it, w)
    follow(it, w)
    w.gear.tools.cable.strain(it)
    const held = w.gear.tools.cable.hanging === it
    const lean = held ? Math.max(-3, Math.min(3, (w.hero.x - mouthX(it)) / 22)) : 0
    it.lean = (it.lean ?? 0) + (lean - (it.lean ?? 0)) * Math.min(1, dt * 9)
    if (held === it.fed) return
    it.fed = held
    if (it.sets) w.set(it.land, it.sets, held, it.keeps)
  },
  hear: null,
  light: null,
  prompt: (it, w) => w.gear.tools.cable.offer(it, w.hero),
  paint(it, b, w) {
    const { stand, side = 1 } = it
    const x = R(it.x)
    const y = R(it.y)
    if (stand) gallows(b, x, y, stand, side)
    else if (!it.on) eyebolt(b.ctx, x, y + 9)
    hoop(b, R(mouthX(it) + (w.reduced ? 0 : (it.lean ?? 0))), R(mouthY(it)))
  },
}
rings.use = jack.use

const eyebolt = still(18, 9, (b) => {
  b.d(ink, 1, 0, 16, 4)
  b.d(plum, 2, 0, 14, 3)
  b.d(violet, 2, 0, 14, 1)
  b.d(peach, 4, 1, 1, 1)
  b.d(peach, 13, 1, 1, 1)
  b.d(ink, 6, 3, 6, 6)
  b.d(violet, 7, 3, 4, 5)
  b.d('#8d88a8', 7, 3, 1, 5)
})

function hoop(b, x, y) {
  b.d(ink, x - 5, y - 7, 10, 14)
  b.d(ink, x - 7, y - 5, 14, 10)
  b.d(brass[1], x - 4, y - 6, 8, 12)
  b.d(brass[1], x - 6, y - 4, 12, 8)
  b.d(peach, x - 4, y - 6, 7, 1)
  b.d(brass[0], x - 6, y - 4, 1, 6)
  b.d(brass[3], x - 3, y + 5, 7, 1)
  b.d(brass[3], x + 5, y - 2, 1, 6)
  b.d(ink, x - 3, y - 4, 6, 8)
  b.d(ink, x - 4, y - 3, 8, 6)
  b.d('#1b2242', x - 2, y - 3, 4, 6)
  b.d('#1b2242', x - 3, y - 2, 6, 4)
}

// A mast with an arm, for places without a roof.
function gallows(b, x, y, tall, side) {
  b.d(ink, x - 9, y - 5, 18, 6)
  b.d('#6d3945', x - 8, y - 4, 16, 4)
  b.d(peach, x - 8, y - 4, 16, 1)
  b.d(ink, x - 4, y - tall, 8, tall - 4)
  b.d('#694459', x - 3, y - tall + 1, 6, tall - 5)
  b.d('#9f514b', x - 3, y - tall + 1, 2, tall - 5)
  b.d(peach, x - 4, y - tall, 8, 1)
  for (let v = 26; v < tall - 20; v += 31) {
    b.d(ink, x - 5, y - v, 10, 4)
    b.d('#ee9b68', x - 5, y - v, 10, 1)
  }
  const l = side > 0 ? x - 6 : x - 30
  b.d(ink, l, y - tall + 5, 36, 7)
  b.d('#6d3945', l + 1, y - tall + 6, 34, 5)
  b.d('#9f514b', l + 1, y - tall + 6, 34, 2)
  b.d(peach, l + 1, y - tall + 6, 34, 1)
  for (let i = 0; i < 13; i++) {
    b.d(ink, x + side * (4 + i) - 1, y - tall + 25 - i, 4, 3)
    b.d('#9f514b', x + side * (4 + i), y - tall + 25 - i, 2, 2)
  }
  b.d(ink, x + side * 24 - 2, y - tall + 11, 4, 5)
  b.d(violet, x + side * 24 - 1, y - tall + 11, 2, 5)
}

/**
 * A ring to swing from: E throws the cable over it, from up to 142 px below.
 *
 * It hangs from the roof. With `stand: 150` it hangs from the arm of a mast that high instead,
 * on the right of it, or on the left with `side: -1`. `on` bolts it under something that moves.
 * `sets` is a signal that is on while she hangs there, so her weight can pull something.
 *
 * How far she comes, in squares, when she lets go near the end of a swing. `far` is counted from
 * right under the ring to where her feet are back at the height they have hanging still, `up` is
 * how high above that they get on the way:
 *
 *   cable px     once back and forth     swung up fully (5 s)
 *         48     far  6.7   up  2.3      far  7.5   up  4.1
 *         72     far  8.4   up  3.2      far  9.4   up  5.5
 *         96     far 10.9   up  4.3      far 11.7   up  7
 *        120     far 12.5   up  5.2      far 13.7   up  8.5
 *        144     far 14.6   up  6.3      far 15.7   up 10
 *
 * Hanging still her feet are cable + 42 px under the ring. A second ring is caught from anywhere
 * within 142 px, so two of them 20 squares apart make a good leap. An umbrella adds 2.3 squares
 * for every square she still has to fall when it opens.
 * @param {any} [options]
 */
export function ring({ stand = 0, side = 1, ...more } = {}) {
  const { on } = more
  return {
    kind: rings,
    w: 14,
    h: stand || 14,
    reach: 150,
    hang: !stand && !on,
    ...(on && { free: true }),
    stand,
    side,
    mouth: stand ? [side * 24, 20 - stand] : [0, on ? 7 : 13],
    ...more,
  }
}
