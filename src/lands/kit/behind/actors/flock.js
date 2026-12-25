import { speck } from '../../paint/raster.js'
import { airs } from '../tones.js'
import { poses, smooth, stamp } from '../marks.js'
import { toward } from '../../numbers.js'
import { behindOf } from '../stage.js'
import { renamed } from '../../renamed.js'

const C = Math.cos
const S = Math.sin

const swarms = {
  // Seen from the side, from an angle, and turned edge-on, when it catches the light.
  fish: [
    ['..bbbb..b', '.bBBBBBbb', 'bBlBBBBbb', '..llll..b'],
    ['..bbb.b', '.bBBBbb', '.llll.b'],
    ['.l.', 'lll', 'lll', '.l.'],
  ],
  birds: [
    ['bb.....bb', '.bbb.bbb.', '...bbB...', '....b....'],
    ['...bbB...', '..bbbbb..', '.bb...bb.', 'b.......b'],
    ['b...b', '.b.b.', '..l..'],
  ],
  moths: [['l.l', '.b.'], ['.l.', 'lbl'], ['l']],
}

/**
 * A shoal or a flock that turns like one thing. Something loud drives it apart for a moment; when she
 * sits still and there is a `hint`, it gathers in front of that place. `kind` is `'fish'`, `'birds'` or
 * `'moths'`, `many` how many, `span` how far it roams to each side and up, `brisk` a factor on the usual speed.
 */
export function flock({
  kind = 'fish',
  many = 54,
  span = [190, 44],
  brisk = 1,
  air = airs.deep.near,
  light = '#a5d8d4',
  ...rest
} = {}) {
  renamed('far.flock', rest, { pace: 'brisk' })
  const shapes = swarms[kind]
  const show = poses(
    12,
    8,
    (b, n) =>
      stamp(b, shapes[n], { b: air.shade, B: air.rim, l: light }, -(shapes[n][0].length >> 1), -2),
    4,
  )
  const [wide, high] = span
  const own = Array.from({ length: many }, (_, n) => {
    const a = speck(n, 1, 44) * 6.3
    const r = Math.sqrt(speck(n, 2, 44))
    return {
      late: 1 + r * C(a),
      off: r * S(a) * (kind === 'moths' ? 26 : 25),
      beat: speck(n, 3, 44),
    }
  })
  // One way through the water for all of them; each is only a little earlier or later on it.
  const alongX = (u) => S(u) * 0.78 + S(u * 2.3 + 1) * 0.22
  const alongY = (u) => S(u * 1.7 + 2) * 0.7 + S(u * 3.1) * 0.3
  return {
    act: {
      name: 'flock',
      start(it) {
        it.swum = 40
        it.gather = it.scare = 0
        it.goalX = it.homeX
        it.goalY = it.homeY
      },
      hear(it, name) {
        if (
          name === 'thud' ||
          name === 'splash' ||
          name === 'bell' ||
          name === 'crack' ||
          name === 'roar'
        )
          it.scare = 1
      },
      // Held still they are a cloud that hangs there, or hangs where the hint is.
      hold(it, w, dt) {
        this.lean(it, w, dt)
      },
      lean(it, w, dt) {
        const called = it.hint && w.quiet >= 1
        if (called) {
          const goal = behindOf(it, w, it.hint)
          it.goalX = goal.x
          it.goalY = goal.y
        }
        it.gather = toward(it.gather, called ? 1 : 0, dt * 0.35)
      },
      step(it, w, dt) {
        this.lean(it, w, dt)
        it.scare = Math.max(0, it.scare - dt * 0.4)
        it.swum += dt * 0.42 * brisk * (1 + 1.6 * it.scare)
      },
      paint(it, { ctx }, s) {
        const g = smooth(it.gather)
        const flung = 1 + 2.6 * smooth(it.scare)
        const reach = 1 - 0.8 * g
        const cx = it.homeX + (it.goalX - it.homeX) * g
        const cy = it.homeY + (it.goalY - it.homeY) * g
        for (const [n, one] of own.entries()) {
          const u = it.swum - one.late * (0.42 + 0.5 * g)
          const x = alongX(u) * wide * reach
          const step = (alongX(u + 0.02) * wide * reach - x) / 0.02
          const y = alongY(u) * high * reach + one.off * flung
          const edge = Math.abs(step) < 34 * reach
          const flap = kind !== 'fish' && Math.floor(s.t * 2.8 + one.beat * 2) % 2
          const pose = edge ? 2 : flap ? 1 : Math.abs(step) < 70 * reach && kind === 'fish' ? 1 : 0
          const px = cx + x + one.off * 0.5 * (flung - 1) * (n % 2 ? 1 : -1)
          show(ctx, px, cy + y, pose, step > 0)
        }
      },
    },
    ...rest,
  }
}
