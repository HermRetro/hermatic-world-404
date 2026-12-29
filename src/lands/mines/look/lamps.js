import { groundAt } from '../../kit/behind/stage.js'
import { halo } from '../../kit/behind/marks.js'

// Four lamps go along a ledge a long way off. Who carries them one hardly sees, and nobody relieves them. To
// the song of the night watch they stop and turn round, and then each stands and holds his lamp where he once
// held it for a photograph: that row is a strip of the ledger in the Fifth Cup, as long as there.
const R = Math.round
const S = Math.sin
const [ink, body, edge] = ['#0b0f22', '#1b2047', '#4a4a86']
// Pixels from the first, height of the lamp over the ground, and whether it burns.
const row = [
  { far: 0, high: 1, swings: true },
  { far: 28, high: 11 },
  { far: 68, high: 6, out: true },
  { far: 116, high: 19 },
]
const [poses, listens, pace] = [20, 1.6, 7]
// They walk so far to the west and back again, and all four stay in sight of the ledge outside the cabin.
const beat = 120
const loud = new Set(['bell', 'chime', 'echo'])

export const watchmen = (options) => ({
  act: {
    name: 'watchmen',
    start(it) {
      it.walked = 0
      it.until = it.halt = -1
      it.near = 0
    },
    hear(it, name, w) {
      if (name === 'tune:nightwatch') {
        it.until = w.time + poses
      } else if (loud.has(name) && w.time > it.until) it.halt = w.time + listens
    },
    step(it, w, dt) {
      const posing = w.time < it.until
      if (it.near && posing && it.posed === 1) it.land.kept.sawWatch = true
      it.posed = Math.max(0, Math.min(1, (it.posed ?? 0) + (posing ? dt : -dt) / 0.7))
      if (!posing && w.time > it.halt) it.walked = (it.walked + pace * dt) % (2 * beat)
      it.five = w.on(it.land, 'fifth')
    },
    paint(it, { ctx, d }, s) {
      const posed = it.posed ?? 0
      const from = it.x - 50 - Math.abs(R(it.walked) - beat)
      const way = it.walked < beat ? 1 : -1
      const men = it.five ? [...row, { far: -24, high: 9, small: true }] : row
      for (const [n, one] of men.entries()) {
        // Walking they keep their distance, more or less.
        const x = R(from + one.far + 4 * S(n * 2.1) * (1 - posed))
        const y = R(groundAt(it, x))
        const tall = one.small ? 13 : 17
        const step = posed || s.w.reduced ? 0 : Math.floor(s.w.time * 2.5 + n) % 2
        d(ink, x - 3, y - tall, 7, tall + 1)
        d(body, x - 2, y - tall + 5, 5, tall - 5)
        d(edge, x - 2, y - tall + 5, 1, tall - 7)
        d(body, x - 1, y - tall + 1, 4, 4)
        d(ink, x - 1 + step, y - 2, 2, 3)
        if (posed) d('#c5a08c', x - 1, y - tall + 2, 3, 2)
        // The arm goes where the lamp is. In the light of the lens the last of them waves with his.
        const waves = !n && !posed && s.w.on(it.land, 'beam')
        const high = R(one.high * posed + (waves ? 20 : 8) * (1 - posed))
        const u = x + (posed ? 5 : 5 * way)
        const swing = s.w.reduced ? 0 : waves ? 4 : one.swings && posed ? 2 : 0
        const sway = R(swing * S(s.w.time * 3))
        const v = y - high - 3
        // Their hands follow the moving handles, even above their heads.
        const rise = v - 1 - (y-9)
        const steps = Math.max(Math.abs(rise), Math.abs(u+sway-x))
        for (let i=0; i<=steps; i++) {
          const t = i / Math.max(1,steps)
          d(ink, R(x+(u+sway-x)*t), R(y-9+rise*t), 1, 2)
        }
        d(ink, u + sway - 2, v - 1, 5, 6)
        if (one.out) {
          // His has gone out. One sees only the glass.
          d('#5d6a96', u + sway - 1, v, 3, 4)
          continue
        }
        halo(ctx, u + sway, v + 1, 15, '#ffcc87')
        d('#ffcc87', u + sway - 1, v, 3, 4)
        d('#fff3bb', u + sway, v + 1, 1, 2)
        s.shine(u + sway, v + 1, 24, '#ffcc87', 0.8)
      }
    },
  },
  ...options,
})
