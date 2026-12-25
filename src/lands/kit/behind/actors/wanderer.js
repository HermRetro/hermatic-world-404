import { airs } from '../tones.js'
import { halo, poses, stamp, toward } from '../marks.js'
import { areasOf, behindOf, groundAt, inside, seen } from '../stage.js'

const R = Math.round
const S = Math.sin

const coat = [
  '....KKK....',
  '...KccKK...',
  '..KcccccK..',
  '..KccffcK..',
  '..KccffK...',
  '...KccKK...',
  '..KcccccK..',
  '..KccccLK..',
  '.KcccccLK..',
  '.KcccccLK..',
  '.KccccccLK.',
  '.KccccccLK.',
  'KcccccccLK.',
  'KcccccccLK.',
  'KccccccccLK',
  'KKKKKKKKKKK',
]

/**
 * Somebody with a lantern on a far ridge. Walks when she walks and stops when she stops; when she sits
 * down the lantern goes up. With a `hint` it is then held out that way, and he sets off towards it.
 * `finds: true` with `mark: 'lantern:<land>'` keeps in the save that she has sat with him for three quiet
 * seconds; `from: [rooms]` says where she has to sit for it.
 * `span` is how far he strays, in pixels of his layer.
 */
export function wanderer({
  span = 260,
  air = airs.dusk.near,
  lamp = '#ffc46f',
  finds = false,
  ...rest
} = {}) {
  // 0 to 3 walking, 4 standing.
  const body = poses(
    20,
    26,
    (b, n) => {
      const { d } = b
      const [a, c] = [
        [-3, 2],
        [-1, 1],
        [2, -3],
        [1, -1],
        [-2, 1],
      ][n]
      d('#0f1229', a, -5, 2, n === 1 ? 4 : 5)
      d('#0f1229', c, -5, 2, n === 3 ? 4 : 5)
      d('#0f1229', a, -1, 3)
      d('#0f1229', c, -1, 3)
      stamp(b, coat, { K: '#0f1229', c: air.shade, L: '#a86a5a', f: '#d99a72' }, -5, -20 - (n % 2))
    },
    25,
  )
  return {
    act: {
      name: 'wanderer',
      start(it, w) {
        it.dir = 1
        it.walked = it.raised = it.idle = it.sat = 0
        it.seat = areasOf(it.land, it.from)
        it.keeps = finds
        it.done = it.told = finds && w.kept(it)
      },
      // Only the two of them, and nothing said.
      together(it, w, dt) {
        const { x, y } = w.hero
        const close = w.quiet >= 1 && it.near && (!it.seat || inside(it.seat, x, y - 8))
        it.sat = close ? it.sat + dt : 0
        if (finds && it.sat >= 3) it.done = true
      },
      hold(it, w, dt) {
        this.together(it, w, dt)
        it.raised = w.quiet > 0.5 ? 1 : 0
        if (it.hint && w.quiet >= 1) it.dir = Math.sign(behindOf(it, w, it.hint).x - it.x) || 1
      },
      step(it, w, dt) {
        this.together(it, w, dt)
        const h = w.hero
        const { rate } = it.layer
        const pace = Math.max(-46, Math.min(46, h.vx * rate))
        const quiet = w.quiet >= 1
        let v = Math.abs(h.vx) > 20 ? pace : 0
        // Left alone, he comes back to about where she is.
        const off = seen(it, w).x
        if (!quiet && !v && Math.abs(off) > 150 && it.idle > 2.5) v = -24 * Math.sign(off)
        it.idle = Math.abs(h.vx) > 20 ? 0 : it.idle + dt
        it.raised = toward(it.raised, w.quiet > 0.35 ? 1 : 0, dt * 1.6)
        if (it.hint && quiet && it.idle > 5) {
          const gap = behindOf(it, w, it.hint).x - it.x
          v = Math.abs(gap) > 8 ? 13 * Math.sign(gap) : 0
        }
        if (Math.abs(it.x + v * dt - it.homeX) > span) v = 0
        // He never starts or stops at once.
        it.v = toward(it.v ?? 0, v, 90 * dt)
        it.x += it.v * dt
        it.walked += Math.abs(it.v) * dt
        if (Math.abs(it.v) > 3) it.dir = Math.sign(it.v)
        else if (it.hint && quiet) it.dir = Math.sign(behindOf(it, w, it.hint).x - it.x) || 1
      },
      paint(it, b, s) {
        const { d, line } = b
        const foot = R(groundAt(it, it.x)) + 1
        const walking = Math.abs(it.v ?? 0) > 3
        const n = walking ? Math.floor(it.walked / 5) % 4 : 4
        const { dir, x } = it
        const swing = walking ? S(it.walked * 0.31) * 1.4 : S(s.t * 1.3) * 0.7
        const lx = x + dir * (9 + 2 * it.raised) + swing
        const ly = foot - 13 - 13 * it.raised
        halo(b.ctx, lx, ly + 4, 27, lamp)
        body(b.ctx, x, foot, n, dir < 0)
        line('#0f1229', x + dir * 2, foot - 12, lx, ly - 2, 2)
        d('#0f1229', lx - 2, ly, 5, 8)
        d(lamp, lx - 1, ly + 2, 3, 5)
        d('#fff3bb', lx, ly + 3, 1, 3)
        s.shine(lx, ly + 4, 30, lamp, 0.8)
      },
    },
    ...rest,
  }
}
