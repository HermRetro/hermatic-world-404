import { brush } from '../../../art/brush.js'
import { shape } from '../../kit/parts/folk/poses.js'

// The people of the evening are the people of the game: the same hats, noses and sleeves, seen in the light
// of this hour. The sun has gone behind the houses and draws a warm line round whoever sits outside.
const channels = (hex) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16))
const mixed = new Map()
/** One colour with a share of another in it. */
export function blend(hex, into, share) {
  const key = hex + into + share
  let done = mixed.get(key)
  if (!done) {
    const to = channels(into)
    const parts = channels(hex).map((one, n) => Math.round(one + (to[n] - one) * share))
    done = '#' + parts.map((one) => one.toString(16).padStart(2, '0')).join('')
    mixed.set(key, done)
  }
  return done
}

const full = (hex) => (hex.length < 6 ? '#' + [...hex.slice(1)].map((one) => one + one).join('') : hex)
export const dusky = (hex) => blend(hex, hex === '#11172f' ? '#2a1c3c' : '#6a3a5c', 0.17)
/** Behind them a lamp is on. */
export const indoors = (hex) => blend(hex, '#d9703f', 0.13)
export const drowned = (hex) => blend(hex, '#31497a', 0.62)

/**
 * A brush that stands at `x`, `y` and paints everything in another light, for `way` -1 the other way round.
 * Nothing of it goes below `low` or above `high`.
 */
export function under(p, { x, y, way = 1, tone = dusky, low = Infinity, high = -Infinity, seed = 77 }) {
  let at = [0, 0]
  const kept = []
  const ctx = {
    fillStyle: '#000000',
    save: () => kept.push(at),
    restore: () => (at = kept.pop()),
    translate: (u, v) => (at = [at[0] + u, at[1] + v]),
    beginPath() {},
    rect() {},
    clip() {},
    fillRect(u, v, w, h) {
      const left = way < 0 ? x - (u + at[0]) - w + 1 : x + u + at[0]
      const from = Math.max(high, y + v + at[1])
      const to = Math.min(low, y + v + at[1] + h)
      if (to > from) p.d(tone(full(ctx.fillStyle)), left, from, w, to - from)
    },
  }
  return brush(/** @type {any} */ (ctx), seed)
}

/**
 * Somebody at `x`, `y`. `pose` is what `shape` of the kit wants: `{ seat, job(n, at), gaze, wears, … }`.
 * `rim` is the side from which the evening still reaches them, 0 for indoors, and `warm` its colour.
 * @param {any} p
 * @param {any} look
 * @param {{ x: number, y: number, way?: number, tone?: (hex: string) => string, rim?: number, low?: number,
 *   high?: number, parts?: any, warm?: string }} where
 * @param {any} [pose]
 */
export function person(
  p,
  look,
  { x, y, way = 1, tone = dusky, rim = 0, low, high, parts, warm },
  pose = {},
) {
  const me = { ...look.parts, ...parts }
  const full = { act: pose.job ? 'work' : 'idle', n: 0, gaze: 0, mouth: 0, ...pose }
  const paint = (more) => shape(under(p, { x, y, way, low, high, tone, ...more }), full, me)
  if (rim) {
    const glow = () => warm ?? '#c9735c'
    paint({ x: x + rim, tone: glow })
    paint({ y: y - 1, tone: glow })
  }
  paint({})
}
