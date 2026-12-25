import { done } from '../../kit/parts/finds/done.js'
import { chalk, ink, silk, wood } from '../look/tones.js'
import { swing, toy } from './toy.js'

// A line of left gloves, nine of them, each pegged by its cuff. The seventh points at the bath tub, for the
// tenth is in there.
const R = Math.round
const S = Math.sin
const half = 64
const colors = [
  '#94a6d0',
  silk[1],
  chalk[2],
  '#b98a7c',
  silk[0],
  chalk[3],
  '#9d6f86',
  '#b4c4ea',
  wood[2],
  silk[1],
]
const waves = 3.2

/** A left glove, hanging by its cuff at (x, y) with its fingers down, or all of them up as in a wave. */
function glove({ d }, x, y, tone, { points = false, lean = 0, up = false } = {}) {
  const way = up ? -1 : 1
  const at = (u, v, wide, tall, color) =>
    d(color, x + u + (v > 6 ? lean : 0), up ? y - v - tall : y + v, wide, tall)
  at(-4, 0, 8, 9, ink)
  at(-3, 0, 6, 8, tone)
  at(-3, 1, 6, 1, chalk[0])
  if (points) {
    at(4, 5, 8, 3, ink)
    at(3, 5, 8, 2, tone)
  } else
    for (const u of [-4, -1, 2]) {
      at(u, 8, 3, 6, ink)
      at(u, 8, 2, 5 - Math.abs(u % 2), tone)
    }
  at(-7, 3, 4, 3, ink)
  at(-6, 3, 3, 2, tone)
  d(wood[0], x, y - (way > 0 ? 3 : 1), 2, 4)
}

/** The bath tub, with a duck's worth of water. The glove in it is hers until it hangs on the line. */
export const tub = () =>
  toy({
    id: 'glove',
    w: 40,
    h: 24,
    layer: -1,
    asks: (it, w) => (w.kept(it) ? 'Splash' : 'Reach in'),
    does(it, w) {
      w.noise('splash', it.x, it.y - 14)
      w.puff({
        x: it.x,
        y: it.y - 18,
        wide: 12,
        count: 8,
        vy: -50,
        gravity: 260,
        life: 0.8,
        colors: ['#94a6d0', '#fff6ea'],
      })
      if (w.kept(it)) return
      w.keep(it)
      it.held = w.time
      return 'found'
    },
    draw(b, now) {
      const { d } = b
      const { it, w, t, age } = now
      const wave = w.reduced ? 0 : R(S(t * 1.6))
      d(ink, -20, -20, 40, 4)
      d(chalk[0], -19, -19, 38, 2)
      d('#94a6d0', -16, -18, 32, 1)
      d('#fff6ea', -10 + wave * 2, -18, 9, 1)
      d(ink, -18, -16, 36, 12)
      d(chalk[1], -17, -16, 34, 10)
      d(chalk[2], -17, -9, 34, 3)
      d(chalk[0], -15, -15, 4, 7)
      for (const u of [-14, 10]) {
        d(ink, u, -4, 5, 4)
        d(silk[0], u + 1, -4, 3, 3)
      }
      d(ink, 15, -28, 3, 9)
      d(ink, 11, -28, 6, 3)
      d(silk[0], 12, -27, 4, 1)
      // Two fingers and a thumb over the rim.
      if (!w.kept(it))
        for (const u of [-6, -3, 0]) d(u ? silk[2] : silk[1], u, -23 + Math.abs(u % 2), 2, 6)
      else if (it.held && age < 1.6) glove(b, 0, -44, colors[9])
    },
  })

/** Between two posts that stand to both sides of a hill. */
export const gloves = () =>
  toy({
    id: 'gloves',
    w: 2 * half,
    h: 46,
    layer: -2,
    reach: 2,
    begin: (it) => (it.sign = { x: 0, y: -4 }),
    lives: (it, w) => (it.sign.x = Math.max(-half, Math.min(half, w.hero.x - it.x))),
    asks: (it, w) => (!w.kept(it) && w.found.has('edge/glove') ? 'Peg up' : 'Brush past'),
    does(it, w) {
      if (w.kept(it) || !w.found.has('edge/glove')) return void w.noise('cloth', w.hero.x, it.y - 30)
      w.noise('snap', it.x, it.y - 40)
      it.waving = w.time
      done(w, it, { x: it.x + 56, y: it.y - 34 })
      return 'found'
    },
    draw(b, now) {
      const { d, line } = b
      const { it, w, t } = now
      const all = w.kept(it)
      const sag = (u) => -44 + R(7 * (1 - (u / half) ** 2))
      for (const side of [-1, 1]) {
        d(ink, side * half - 2, -48, 5, 80)
        d(wood[2], side * half - 1, -47, 3, 79)
        d(wood[0], side * half - 1, -47, 1, 79)
      }
      for (let u = -half; u < half; u += 4) line(wood[3], u, sag(u), u + 4, sag(u + 4))
      const since = w.time - (it.waving ?? -99)
      const up = since > 0.5 && since < 0.5 + waves
      for (let n = 0; n < (all ? 10 : 9); n++) {
        const u = -54 + n * 12
        const touched = Math.abs(it.sign.x - u) < 30 ? swing(now, 7, 1.6) : 0
        const wind = w.reduced ? 0 : 0.8 * S(t * 1.2 + n)
        const wave = up && !w.reduced ? 3 * S(since * 8) : 0
        glove(b, u, sag(u) + 1, colors[n], {
          // It has found what it was pointing at.
          points: n === 6 && !all,
          lean: R(3 * touched + wind + wave),
          up,
        })
      }
    },
  })
