import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { littleMole } from './littlemole.js'
import { trifle } from './trifle.js'

// Ways to answer that several small things share. What they are laid over is drawn elsewhere, with the furniture.
const R = Math.round
const clamp = (u) => Math.max(0, Math.min(1, u))
// The first five steps of a scale nobody can be out of tune in.
const scale = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2]

/**
 * Something falls out of it, or rises: `colors`, `count`, `vy` up or down.
 * @param {{ up: number, [more: string]: any }} options
 */
export const shake = ({
  word = 'Touch',
  noise = 'rustle',
  colors,
  count = 8,
  vx = 0,
  vy = -24,
  wide = 16,
  gravity = 90,
  life = 1,
  ...more
}) =>
  // prettier-ignore
  trifle({
    word,
    noise,
    does: (it, w) =>
      w.puff({ x: it.x, y: it.y - it.up, vx, vy, spread: 26, wide, count, gravity, life, colors }),
    ...more,
  })

/**
 * Several of a kind in a row, `wide` pixels from the first to the last, each with its note. Every touch sounds the
 * next, and a small light runs along over them.
 * @param {{ up: number, [more: string]: any }} options
 */
export const notes = ({
  word = 'Tap',
  noise,
  count = 5,
  wide = 30,
  base = 1,
  color = '#fff3bb',
  ...more
}) =>
  // prettier-ignore
  trifle({
    word,
    does(it, w) {
      const n = (it.n - 1) % count
      w.noise(noise, it.x + place(n, count, wide), it.y - it.up, {
        pitch: base * scale[n % 6] * (n > 5 ? 2 : 1),
      })
    },
    front(b, x, y, { since, n, calm }) {
      if (since > 0.5) return
      const [u, v] = [x + R(place((n - 1) % count, count, wide)), y - more.up]
      const far = calm ? 4 : 2 + R(since * 12)
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) b.d(color, u + dx * far, v - 4 + dy * far, 2, 2) // prettier-ignore
    },
    ...more,
  })
const place = (n, count, wide) => (count > 1 ? wide * (n / (count - 1) - 0.5) : 0)

/**
 * Somebody looks over the upper edge of it, `up` pixels high, to see who that was.
 * @param {{ up: number, [more: string]: any }} options
 */
export const peek = ({ word = 'Knock', noise = 'knock', n = 0, side = 0, ...more }) =>
  trifle({
    word,
    noise,
    after: 0.55,
    answer: (it, w) => w.noise('mole', it.x + side, it.y - it.up - 6, { soft: true }),
    art(b, x, y, { since, calm, w }) {
      if (since < 0.5 || since > 2.6) return
      const shown = calm ? 0.7 : 0.7 * clamp(Math.min((since - 0.5) / 0.2, (2.6 - since) / 0.2))
      const dir = (Math.sign(w.hero.x - x - side) || 1) * (since < 1.1 ? -1 : 1)
      littleMole(b, x + side, y - more.up, { n, dir, up: shown, blink: since > 1.7 && since < 1.85 })
    },
    ...more,
  })

/**
 * A moth that had been asleep in it. It goes once round, thinks better of it and is back.
 * @param {{ up: number, [more: string]: any }} options
 */
export const flutter = ({ word = 'Touch', noise = 'cloth', tone = '#c9b3a8', ...more }) =>
  trifle({
    word,
    noise,
    does: (it, w) => w.noise('moth', it.x, it.y - it.up, { soft: true }),
    front(b, x, y, { since, calm, t }) {
      if (since > 2.6 || calm) return
      const a = (since / 2.6) * 2 * Math.PI
      const u = R(x + 22 * Math.sin(a) + 3 * Math.sin(t * 9))
      const v = R(y - more.up - 13 * (1 - Math.cos(a)) + 2 * Math.sin(t * 13))
      const open = Math.floor(t * 12) % 2
      b.d(ink, u, v - 1, 1, 4)
      for (const s of [-1, 1]) b.d(tone, s < 0 ? u - 2 - open : u + 1, v - 1, 2 + open, 3 - open)
    },
    ...more,
  })

/**
 * It glows up for a moment, warmer than it was.
 * @param {{ up: number, [more: string]: any }} options
 */
export const glows = ({ word = 'Touch', noise, color = '#ffb45e', radius = 40, lasts = 2, ...more }) =>
  // prettier-ignore
  trifle({
    word,
    noise,
    art(b, x, y, { since }) {
      if (since > lasts) return
      const u = Math.min(since / 0.25, 1) * (1 - since / lasts)
      emit(b.ctx, x, y - more.up, R(radius * (0.7 + 0.3 * u)), color, 0.9 * u)
    },
    ...more,
  })

/**
 * Something she can only say into, or listen at: it answers from far off, lower and later, `times` over.
 * @param {{ up: number, [more: string]: any }} options
 */
export const echo = ({
  word = 'Call',
  noise = 'hum',
  back = noise,
  times = 2,
  every = 0.6,
  pitch = 0.6,
  ...more
}) =>
  // prettier-ignore
  trifle({
    word,
    does: (it, w) => {
      it.left = times
      w.noise(noise, it.x, it.y - it.up)
    },
    runs(it, w) {
      if (!it.left || w.time - it.at < every * (times - it.left + 1)) return
      it.left--
      w.noise(back, it.x, it.y - it.up, { pitch, soft: true })
      it.replies?.(it, w)
    },
    ...more,
  })
