import * as art from '../../kit/parts/rides/art.js'
import { ink } from '../../../art/brush.js'
import { gantry, lift, top, foot } from './shaft.js'

// An endless chain of buckets, driven by the stream from the falls. It never stops, so nobody has to call it:
// she steps into the one that comes by. When motion is reduced it stands still until she is in it.
const { iron } = art
const high = 66
/** The other half of the chain runs on the side where the cupboard is not. */
const aside = -34
const apart = 78
const idle = 34
const wet = ['#a5f3ee', '#5fb7c6']

const pail = art.sprite(28, 40, (b) => {
  b.line(ink, 3, 24, 13, 4, 3)
  b.line(ink, 24, 24, 14, 4, 3)
  b.line(iron.light, 4, 24, 14, 4)
  b.line(iron.face, 24, 24, 15, 4)
  b.d(ink, 1, 23, 26, 6)
  b.d(iron.deep, 2, 24, 24, 5)
})
const side = art.sprite(28, 40, (b) => {
  for (let i = 0; i < 12; i++) {
    const n = i >> 2
    b.d(ink, 1 + n, 27 + i, 26 - 2 * n)
    b.d('#30546a', 2 + n, 27 + i, 24 - 2 * n)
    b.d('#4f9aa0', 2 + n, 27 + i, 6)
    b.d('#22384f', 20, 27 + i, 6 - n)
  }
  b.d('#a5f3ee', 2, 27, 24, 1)
  b.d(iron.light, 4, 33, 20, 1)
})

const mod = (n, by) => ((n % by) + by) % by

export const chain = lift({
  soil: 'teal',
  rooted: true,
  w: 28,
  h: 36,
  bore: { w: 74, x: -15 },
  seat: { y: 4 },
  run: 'chain',
  stride: 26,
  start(it) {
    it.phase = 0
    it.mouth = it.parts.find((part) => part.which === 0)
  },
  step(it, w, dt) {
    // She can reach the bucket by its cord from the foot of the rocks. On
    // the other side leave room to read the notice beside the jetty.
    it.mouth.reach = w.hero.x > it.mouth.x && !w.found.has('road/rocks') ? 34 : it.art.reach
    if (it.trip?.phase === 'go') it.phase = mod(it.y - top(it), apart)
    else if (it.trip?.phase === 'in') {
      // One of them is there as soon as she jumps.
      const gap = mod(it.y - top(it) - it.phase + apart / 2, apart) - apart / 2
      it.phase = mod(it.phase + Math.sign(gap) * Math.min(Math.abs(gap), 260 * dt), apart)
    } else if (!w.reduced) it.phase = mod(it.phase + idle * dt, apart)
  },
  depart(it, w) {
    if (!w.reduced)
      w.puff({ x: it.x, y: it.y, wide: 12, count: 6, spread: 30, gravity: 300, colors: wet })
  },
  live(it, b, w, t) {
    const { x } = it.ends[0]
    const [y, z] = [top(it), foot(it)]
    gantry(b, w, { x: x + aside / 2, y }, high, 38)
    art.chain(b, x, y - high + 8, z, it.phase)
    art.chain(b, x + aside, y - high + 8, z, -it.phase)
    art.wheel(b, x + aside / 2, y - high + 8, 17, it.phase / 17, iron, 8)
    // The water that drives it falls on the far side into whatever hangs there.
    for (let i = 0; i < 3; i++) b.d(wet[i % 2], x + aside - 14 + i, y + 14, 1, z - y - 40)
    const drop = w.reduced ? 0 : (t * 110) % 40
    for (let v = y + 16 + drop; v < z - 34; v += 40) b.d('#dffcf4', x + aside - 13, Math.round(v), 1, 9)
    for (let v = y + it.phase; v <= z + 1; v += apart) {
      if (it.trip?.phase === 'go' && Math.abs(v - it.y) < 3) continue
      if (v > y + 34 || v < y + 6) both(b, x, v)
    }
    for (let v = z - it.phase; v > y + 44; v -= apart) both(b, x + aside, v)
  },
  paint: (it, b) => it.trip?.phase === 'go' && pail(b.ctx, it.x, it.y),
  near: (it, b) => it.trip?.phase === 'go' && side(b.ctx, it.x, it.y),
})

function both(b, x, y) {
  pail(b.ctx, x, y)
  side(b.ctx, x, y)
}
