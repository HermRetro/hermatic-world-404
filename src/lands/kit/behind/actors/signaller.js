import { airs } from '../tones.js'
import { halo, once } from '../marks.js'
import { toward } from '../../numbers.js'
import { behindOf, groundAt } from '../stage.js'
import { house } from './gardener.js'

const ink = '#0f1229'
const R = Math.round
const S = Math.sin

const claps = new Set(['thud', 'knock', 'bell', 'crack', 'pop', 'whistle', 'splash'])
const dot = 0.42

/**
 * A little watch house with a lamp. Whoever is in it answers: as often as something sounded near her,
 * so often the lamp blinks, a moment later. After an answer of exactly `count` it is satisfied, stays
 * lit and `sets` is set. With a `hint` its beam swings there while she sits still. `high` is how tall
 * the house is.
 */
export function signaller({
  count = 0,
  high = 52,
  air = airs.dusk.mid,
  lamp = '#ffe08a',
  ...rest
} = {}) {
  const own = once(60, high + 50, (b) => {
    b.ctx.translate(30, high + 34)
    house(b, air, 18, high - 16, 0)
    const { d } = b
    d(ink, -13, -high + 14, 27, 4)
    d(air.rim, -13, -high + 14, 25)
    d(ink, -9, -high - 4, 19, 19)
    for (const x of [-9, -1, 8]) d(air.body, x, -high - 3, 2, 17)
    for (let j = 0; j < 10; j++) d(air.shade, -1 - j * 1.35, -high - 14 + j, 3 + j * 2.7)
    d(air.rim, -13, -high - 5, 14)
    d(ink, 0, -high - 20, 1, 7)
    for (let y = -high + 20; y < 0; y += 5) d(air.shade, -4, y, 7, 2)
  })
  return {
    act: {
      name: 'signaller',
      start(it, w) {
        it.heard = it.asked = 0
        it.clock = 0
        it.beam = 0
        it.happy = w.kept(it)
        it.keeps = true
      },
      hear(it, name) {
        if (!claps.has(name) || it.asked) return
        it.heard = Math.min(9, it.heard + 1)
        it.clock = 0
      },
      step(it, w, dt) {
        it.beam = toward(it.beam, it.hint && w.quiet >= 1 ? 1 : 0, dt * 0.7)
        it.clock += dt
        if (it.heard && it.clock > 1.3) {
          it.asked = it.heard
          it.heard = it.clock = 0
        }
        // On, off, on, off: long enough to be counted.
        if (!it.asked || it.clock < it.asked * 2 * dot + 0.6) return
        if (count && it.asked === count) it.happy = it.done = true
        it.asked = 0
      },
      lit: (it) =>
        it.asked
          ? it.clock < it.asked * 2 * dot && Math.floor(it.clock / dot) % 2 === 0
          : it.happy || it.beam > 0,
      paint(it, { ctx, d }, s) {
        const x = R(it.x)
        const foot = R(groundAt(it, it.x))
        const y = foot - high + 5
        ctx.drawImage(own(), x - 30, foot - high - 34)
        d('#4d3b3a', x - 4, y - 5, 9, 8)
        if (!this.lit(it)) return d('#8d6a4a', x - 1, y - 2, 3, 3)
        if (it.beam > 0) {
          const goal = behindOf(it, s.w, it.hint)
          const far = Math.min(260, Math.hypot(goal.x - x, goal.y - y)) * it.beam
          const a = Math.atan2(goal.y - y, goal.x - x)
          for (let j = 8; j < far; j += 3)
            d(
              lamp + (j < far * 0.6 ? '30' : '18'),
              x + Math.cos(a) * j - 2,
              y + S(a) * j - 2 - j * 0.05,
              3,
              4 + j * 0.1,
            )
        }
        halo(ctx, x, y - 1, 26, lamp)
        d(lamp, x - 4, y - 5, 9, 8)
        d('#fff3bb', x - 2, y - 4, 5, 5)
        s.shine(x, y, 38, lamp, 0.9)
      },
    },
    ...rest,
  }
}
