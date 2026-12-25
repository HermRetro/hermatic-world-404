import { airs } from '../tones.js'
import { poses } from '../marks.js'
import { groundAt, sound } from '../stage.js'

const S = Math.sin
const ink = '#0f1229'
const R = Math.round

/**
 * A door far away, open a little more each time she comes back. After `stages` visits it stands wide
 * open with somebody in it, who looks, and at that moment `sets` is set.
 */
export function door({ stages = 4, air = airs.dusk.mid, lamp = '#ffcc87', ...rest } = {}) {
  const w = 30
  const h = 46
  const arch = (y) => (y > w / 2 ? w / 2 : Math.sqrt((w / 2) ** 2 - (w / 2 - y) ** 2))
  const show = poses(
    150,
    132,
    (b, n) => {
      const { d, rnd } = b
      // The rock it is let into, and three steps.
      for (let x = -62; x < 62; x++) {
        const top = 82 * Math.sqrt(1 - (x / 64) ** 2) ** 0.7 + 4 * S(x * 0.2) + 2 * S(x * 0.53)
        // It goes down into the hill, deepest in the middle.
        const root = 24 * Math.sqrt(1 - (x / 64) ** 2) + 2 * S(x * 0.31)
        d(air.body, x, 0, 1, root)
        d(air.shade, x, -top, 1, top + 4 + 3 * S(x * 0.4))
        d(air.body, x, -top, 1, x < 18 ? top * (0.8 + 0.1 * S(x * 0.3)) : 9 + 3 * S(x * 0.4))
        if (rnd() < 0.85) d(air.rim, x, -top, 1, x < 0 ? 2 : 1)
      }
      for (const [i, j] of [
        [-46, -30],
        [-38, -52],
        [30, -44],
        [38, -22],
        [-30, -70],
      ])
        d(air.shade, i, j, 11 + rnd() * 8, 2)
      for (let y = -h - 5; y < 0; y++) {
        const r = Math.min(
          w / 2 + 5,
          Math.sqrt(Math.max(0, (w / 2 + 5) ** 2 - Math.max(0, w / 2 - y - h) ** 2)),
        )
        d(ink, -r, y, 2 * r)
        d(y % 9 ? air.rim : air.shade, -r + 1, y, 3)
        d(y % 9 ? air.body : air.shade, r - 4, y, 3)
      }
      for (let i = 0; i < 3; i++) {
        d(air.body, -w / 2 - 5 - i * 4, i * 3, w + 10 + i * 8, 3)
        d(air.rim, -w / 2 - 5 - i * 4, i * 3, w + 8 + i * 8)
      }
      const gap = Math.round((w * n) / stages)
      for (let y = 0; y < h; y++) {
        const r = R(arch(y))
        for (let x = -r; x < r; x++) {
          if (x < -w / 2 + gap) d(y < 12 ? '#fff3bb' : lamp, x, y - h)
          else d((x + 40) % 7 === 0 ? ink : '#54344a', x, y - h)
        }
        // The leaf seen from its edge.
        const edge = -w / 2 + gap
        if (n && edge < r && edge > -r) d('#a8604f', edge, y - h, 2)
      }
      if (n < stages) {
        d(air.rim, Math.min(w / 2 - 4, 8), -h / 2, 2, 3)
        for (const v of [-h + 14, -10]) if (gap < w / 2) d(ink, gap - w / 2 + 2, v, w / 2 - gap + 8, 2)
        return
      }
      // Whoever lives here has come to the door.
      b.disk(ink, 0, -23, 4)
      for (let y = -20; y < 0; y++) d(ink, -4 - (y + 20) * 0.12, y, 9 + (y + 20) * 0.24)
      d(lamp, -2, -24)
      d(lamp, 1, -24)
    },
    96,
  )
  return {
    act: {
      name: 'door',
      visits: () => stages + 1,
      start(it) {
        it.stage = 0
      },
      step(it, world) {
        if (!it.near) return
        const stage = Math.min(stages, it.visits - 1)
        if (stage > it.stage && it.stage) sound(it, world, 'creak', { volume: 0.7 })
        it.stage = Math.max(it.stage, stage)
        it.done = it.stage === stages
      },
      paint(it, { ctx, d }, s) {
        const x = R(it.x)
        const foot = R(groundAt(it, it.x)) - 6
        const u = it.stage / stages
        const middle = x - 15 + 15 * u
        show(ctx, x, foot, it.stage)
        if (!u) return
        // On the rock round it, not over whoever stands in it.
        d(lamp + '2a', x - 23, foot - 40, 4, 42)
        if (u > 0.6) d(lamp + '2a', x + 19, foot - 40, 4, 42)
        // The light it lets out lies on the steps and on the ground before them.
        const wide = 30 * u
        for (let j = 0; j < 20; j++)
          d(lamp + (j < 9 ? '3a' : '1e'), x - 15 - j * 1.1, foot + j, wide + j * 1.6)
        s.shine(middle, foot - 22, 16 + 28 * u, lamp, 0.4 + 0.4 * u)
      },
    },
    ...rest,
  }
}
