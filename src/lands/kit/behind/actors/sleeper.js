import { airs } from '../tones.js'
import { limb, poses } from '../marks.js'
import { toward } from '../../numbers.js'
import { behindOf } from '../stage.js'

const S = Math.sin
const R = Math.round

/**
 * A face in the rock, asleep. It breathes, always. Something loud near it opens one eye, which looks at
 * her, or at the `hint`, and falls shut again. Stands on the ground of its layer.
 */
export function sleeper({ air = airs.dusk.mid, ...rest } = {}) {
  const face = poses(
    190,
    178,
    (b, open) => {
      const { d, disk, rnd, line } = b
      const edge = (v) =>
        74 * Math.sqrt(Math.max(0, 1 - ((v + 58) / 104) ** 2)) +
        3 * S(v * 0.11) +
        2 * S(v * 0.27) +
        S(v * 0.7)
      for (let v = -161; v < 0; v++) {
        const w = edge(v) + (v > -14 ? (v + 14) * 1.2 : 0)
        if (w < 2) continue
        d(air.shade, -w, v, 2 * w)
        d(air.body, -w, v, w * (1.55 + 0.1 * S(v * 0.1)))
        if (rnd() < 0.75) d(air.rim, -w, v, v < -140 ? 3 : 2)
      }
      // Beds of the rock run through the face as if it had always lain there.
      for (const v of [-128, -107, -34, -17])
        for (let x = -66; x < 50; x++)
          if (S(x * 0.11 + v) > -0.55) d(air.shade, x, v + 3 * S(x * 0.05 + v))
      for (const side of [-1, 1]) {
        limb(b, air.shade, [
          [side * 10 - 6, -92, 2],
          [side * 28 - 6, -99, 4],
          [side * 47 - 6, -90, 2],
        ])
        for (let x = -14; x <= 14; x++) {
          const bow = R(5 - (x * x) / 40)
          d(air.shade, side * 28 - 6 + x, -78 - bow, 1, bow * 2 + 2)
          d(air.rim, side * 28 - 6 + x, -79 - bow)
        }
      }
      if (open) {
        disk('#8a5a48', 22, -77, 11, open)
        disk('#cf9860', 22, -77, 8, open - 1)
      }
      for (const [x, y, c] of [
        [-2, -88, air.shade],
        [-9, -88, air.rim],
      ])
        for (let v = 0; v < 34; v++) d(c, x - (c === air.rim ? v * 0.24 : -v * 0.28), y + v, 3)
      disk(air.shade, -6, -50, 15, 6)
      disk(air.body, -7, -53, 13, 6)
      d(air.rim, -17, -57, 9)
      for (const x of [-14, 2]) disk('#0f1229', x, -48, 3, 2)
      for (let x = -26; x < 20; x++) {
        const v = -31 + R(3 * Math.cos((x + 3) * 0.08))
        d('#0f1229', x, v, 1, 2)
        d(air.rim, x, v + 5)
      }
      for (let n = 0; n < 6; n++) line(air.shade, -60 + n * 3, -60 - n * 8, -52 + n * 4, -54 - n * 7)
      // Moss grows over its brow and hangs down on both sides.
      for (let n = 0; n < 46; n++) {
        const x = -60 + rnd() * 104
        const top = -58 - 104 * Math.sqrt(1 - (Math.min(73, Math.abs(x)) / 74) ** 2)
        const long = 3 + (Math.abs(x) / 60) * 16 * rnd() + rnd() * 6
        for (let v = 0; v < long; v++)
          d(v < 3 ? '#35646c' : '#2a4f5e', x + S(v * 0.4 + x), top + v, v < 3 ? 3 : 1)
      }
    },
    176,
  )
  return {
    act: {
      name: 'sleeper',
      hear(it, name) {
        if (['thud', 'bell', 'crack', 'roar', 'knock'].includes(name)) it.woken = 5
      },
      begin(it) {
        it.woken = it.lid = 0
      },
      step(it, w, dt) {
        it.woken = Math.max(0, it.woken - dt)
        it.lid = toward(it.lid, it.woken ? 6 : 0, dt * 5)
      },
      paint(it, b, s) {
        const { ctx, d } = b
        // Four seconds in, four seconds out. The whole hill rises by two pixels.
        const breath = S(s.t * 0.78)
        const y = it.y + 5
        const lid = R(it.lid / 2) * 2
        const { x } = it
        face(ctx, x, y - R(1 + breath), lid)
        d(air.shade, x - 92, y - 3, 184, 4)
        if (lid > 2) {
          const goal = it.hint ? behindOf(it, s.w, it.hint) : behindOf(it, s.w, s.w.hero)
          const look = Math.max(-4, Math.min(4, (goal.x - x) / 26))
          const up = y - 78 - R(1 + breath)
          b.disk('#0f1229', x + 22 + look, up, 3, Math.min(5, lid - 1))
          d('#ffe4a0', x + 19 + look, up - lid + 2, 2, 2)
          s.shine(x + 22, up, 18, '#ffcc87', 0.4)
        }
        // Warm breath rolls out over the ground and thins.
        const out = (s.t * 0.78 + Math.PI / 2) % (Math.PI * 2)
        for (let n = 0; n < 6; n++) {
          const age = (out - n * 0.16) / Math.PI
          if (age <= 0 || age > 1) continue
          const u = 12 + age * 58 + n * 5
          d(
            air.rim + (age < 0.55 ? '70' : '34'),
            x - 6 - u,
            y - 44 + age * 26 + 3 * S(n * 2 + age * 4),
            9 - n * 0.6,
            3,
          )
        }
      },
    },
    ...rest,
  }
}
