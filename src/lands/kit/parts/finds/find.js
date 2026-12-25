import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { boxFits } from '../../boxes.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { drawingOf, lookOf } from './treasures.js'
import { keep, inHerHand, glint } from './moment.js'
import { prompts } from '../../../words.js'

const S = Math.sin
const R = Math.round

export const tufts = [
  [-6, 4],
  [-3, 3],
  [4, 5],
  [7, 3],
]
const ways = {
  // Hers as soon as she touches it.
  take: { touch: (it, w) => keep(it, w, it.sound) },

  // Deep in the ground: three tugs, and it comes out with a jump.
  pull: {
    prompt: () => prompts.pull,
    use(it, w) {
      it.out++
      it.tug = w.time
      if (it.out < 3) {
        w.noise('dig', it.x, it.y)
        w.puff({ x: it.x, y: it.y - 1, count: 4, vy: -26, colors: ['#555073', rose] })
        return 'operate'
      }
      keep(it, w, 'pop')
      return 'found'
    },
  },

  // Round. It rolls away from quick feet, never farther than its few squares.
  roll: {
    step(it, w, dt) {
      const { hero: h } = w
      const gap = it.x - h.x
      const hasty = Math.abs(h.vx) > 90 && Math.abs(h.y - it.y) < 26
      if (hasty && Math.abs(gap) < 30 && h.vx * gap > 0) it.v = Math.sign(gap) * 235
      it.v -= clamp(it.v, -230 * dt, 230 * dt)
      const x = clamp(it.x + it.v * dt, it.homeX - it.range, it.homeX + it.range)
      const y = restAt(it, w, x)
      if (y === null || x === it.x) return void (it.v = 0)
      it.rolled += Math.abs(x - it.x)
      it.x = x
      it.y = y
    },
    touch(it, w) {
      if (Math.abs(it.v) < 60) keep(it, w, it.sound)
    },
  },

  // So light that running past lifts it. It comes down again, into her hand if she waits.
  drift: {
    step(it, w, dt) {
      const { hero: h } = w
      if (Math.hypot(h.vx, h.vy) > 90 && Math.hypot(h.x - it.x, h.y - it.y) < 34) it.v = -92
      it.v += (22 - it.v) * Math.min(1, dt * 1.6)
      it.y = Math.min(it.homeY, Math.max(it.homeY - 58, it.y + it.v * dt))
      const high = it.homeY - it.y
      it.x = it.homeX + (high > 0.5 ? 9 * S(high * 0.13) : 0)
    },
    touch(it, w) {
      const { hero: h } = w
      if (Math.hypot(h.vx, h.vy) < 100 && it.v > -10) keep(it, w, it.sound)
    },
  },

  // She holds it to her ear first.
  listen: {
    prompt: (it) => (it.out ? prompts.take : prompts.listen),
    use(it, w) {
      if (it.out) {
        keep(it, w, null)
        return 'found'
      }
      it.out = 1
      it.tug = w.time
      w.noise(it.sound, it.x, it.y - 8)
      return 'operate'
    },
  },
}
function restAt(it, w, x) {
  const free = (y) => boxFits(w, it, R(x) - 4, y - 8, R(x) + 4, y)
  for (let y = R(it.y) - 3; y <= it.y + 8; y++) if (free(y) && !free(y + 1)) return y
  return null
}

function start(it, w) {
  it.taken = w.kept(it) ? -9 : null
  it.out = it.v = it.rolled = 0
  it.tug = -9
}
// The key stands above her head, not before her face.
export const overHer = { y: -22 }
const kinds = Object.fromEntries(
  Object.entries(ways).map(([way, { prompt, use, step, touch }]) => [
    way,
    {
      layer: 1,
      reach: 10,
      sign: overHer,
      start,
      ...(step && { step: (it, w, dt) => it.taken === null && step(it, w, dt) }),
      ...(touch && { touch: (it, w) => it.taken === null && touch(it, w) }),
      ...(use && { use, prompt: (it) => (it.taken === null ? prompt(it) : null) }),
      paint: (it, b, w) => it.taken === null && lying(it, b, w, way),
      near: (it, b, w) => it.taken !== null && inHerHand(it, b, w, drawingOf(it.look).draw, it.tall),
    },
  ]),
)

function lying(it, b, w, way) {
  const x = R(it.x)
  const y = R(it.y)
  const { draw } = drawingOf(it.look)
  const age = w.time - it.tug
  if (way === 'pull') {
    const out = R(it.tall * (0.55 + it.out * 0.17)) + (age < 0.15 ? 1 : 0)
    draw(b, x + (age < 0.3 && !w.reduced ? R(S(age * 40)) : 0), y + 1, 1, undefined, out)
    b.d(plum, x - 6, y, 13, 1)
    b.d(violet, x - 4, y - 1, 3, 1)
    b.d(violet, x + 3, y - 1, 2, 1)
  } else draw(b, x, y, Math.floor(it.rolled / 9) % 2 ? -1 : 1)
  if (way !== 'roll' && way !== 'drift')
    for (const [u, n] of tufts) {
      b.d(red, x + u, y - n, 1, n)
      b.d(peach, x + u, y - n, 1, 1)
    }
  // What she hears in it, for the eye.
  if (way === 'listen' && age < 1.6)
    for (let i = 0; i < 3; i++) {
      const far = 9 + 5 * i
      if (age < i * 0.25) continue
      for (const side of [-1, 1]) b.d(cream, x + side * far, y - it.tall / 2 - 2 + i, 1, 5 - i)
    }
  glint(b, w, x, y, it.w, it.tall)
  emit(b.ctx, x, y - it.tall / 2, 18, gold, 0.4)
}

/**
 * A small treasure. It is kept for good, shows itself over her head, and a `shelf` can hold it.
 *
 *   s: find({ id: 'spoon', name: 'a soup spoon' })
 *
 * - `id` is needed. Without `look` it also says what it is: `spoon`, `spoon-2`
 * - `look` key, button, marble, coin, acorn, spoon, shell, feather, egg, bell, bottle, tooth, stamp, bolt,
 *   thimble or star
 * - `name` is written over it for a moment
 * - `way` how it is taken, if not in its own way: `take` by touching it, `pull` out of the ground with three
 *   tugs, `roll` away from quick feet, `drift` up when she runs past, `listen` to it first
 * - `sets` a signal kept for good, `range` how far it rolls
 */
export function find({ id, look = lookOf(id), name = '', way, ...own }) {
  const drawing = drawingOf(look)
  return {
    kind: kinds[way ?? drawing.way],
    w: drawing.w,
    h: drawing.h,
    range: 44,
    ...own,
    id,
    look,
    tall: drawing.h,
    sound: drawing.sound,
    called: name,
  }
}
