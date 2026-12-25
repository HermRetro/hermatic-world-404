import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { prompts } from '../../../words.js'

const R = Math.round
const S = Math.sin

const people = {
  walker: [
    '....HHHHH...',
    '...HHHHHHH..',
    '...HHHHHHH..',
    '...HHHHHH...',
    '....HHHH....',
    '...HHHHHH...',
    '..HHHHHHHH..',
    '..HHHHHHHHH.',
    '..HHHHHHHHH.',
    '..HHHHHHHHH.',
    '..HHHHHHHHH.',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
  ],
  reader: [
    '.....HHHH...',
    '....HHHHHH..',
    '....HHHHHHH.',
    '...HHHHHHHH.',
    '....HHHHHH..',
    '.....HHHHH..',
    '....HHHHHHH.',
    'HH.HHHHHHHHH',
    'HHHHHHHHHHHH',
    '.HHHHHHHHHHH',
    '..HHHHHHHHHH',
    '...HHHHHHHHH',
    '...HHHHHHHHH',
    '...HHHHHHHHH',
  ],
  cat: [
    '.H...H......',
    '.HH.HH......',
    '.HHHHH......',
    '.HHHHH......',
    '..HHHHH.....',
    '..HHHHHHH...',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
    '..HHHHHHHH..',
  ],
}

/**
 * A lit window in a wall, with somebody behind its curtain. E knocks: they come to look, the light
 * goes out for a moment, and then life goes on.
 *
 * - `who` 'walker' paces the room, 'reader' sits and turns pages, 'cat' sits on the sill, or null
 * - `w`, `h` the glass; `when` the signal that somebody is at home
 * - `onKnock(it, w)` when she knocks
 *
 * @param {Record<string, any>} [options]
 */
export function window({
  who = 'walker',
  w = 30,
  h = 36,
  when,
  color = warm,
  onKnock = null,
  ...more
} = {}) {
  const shape = people[who]
  let frame = null
  return {
    ...more,
    when,
    w: w + 10,
    h: h + 10,
    free: more.free ?? true,
    kind: {
      layer: -3,
      reach: 10,
      stands: true,
      start(it, world) {
        it.knocked = -99
        it.level = world.meets(it) ? 1 : 0
        it.at = 0
        it.way = 1
      },
      prompt: (it, world) => (world.meets(it) ? prompts.knock : null),
      use(it, world, hero) {
        it.knocked = world.time
        it.from = hero.x
        world.call('knock', it.x, it.y - h / 2, it, 200)
        onKnock?.(it, world)
        return 'operate'
      },
      step(it, world, dt) {
        const age = world.time - it.knocked
        // First they come closer, then it is dark, then an eye at the curtain.
        const goal = world.meets(it) && !(age > 1.1 && age < 3.6) ? 1 : 0
        it.level += Math.max(-dt * 4, Math.min(dt * 2, goal - it.level))
        if (who !== 'walker') return
        const reach = w / 2 - 5
        if (age < 4 || world.quiet > 0.9) {
          it.at += Math.max(-dt * 30, Math.min(dt * 30, 0 - it.at))
          return
        }
        // Up and down the room, with a stop now and then.
        if ((world.time * 0.31 + it.homeX * 0.01) % 1 < 0.3) return
        it.at += it.way * dt * 11
        if (Math.abs(it.at) > reach) it.way = -Math.sign(it.at)
      },
      light: (it) => (it.level > 0.1 ? { x: it.x, y: it.y - h / 2, radius: 62 * it.level } : null),
      paint(it, b, world, t) {
        const { ctx, d } = b
        const x = R(it.x) - w / 2
        const y = R(it.y) - h - 5
        const age = world.time - it.knocked
        d('#141a33', x, y, w, h)
        ctx.globalAlpha = it.level
        d('#c5653f', x, y, w, h)
        d('#ff994c', x, y + 2, w, h - 5)
        d('#ffc271', x + 3, y + 6, w - 6, h - 15)
        ctx.save()
        ctx.beginPath()
        ctx.rect(x, y, w, h)
        ctx.clip()
        if (shape) inhabitant(b, it, world, t, x + w / 2, y + h)
        ctx.restore()
        // Thin curtains, gathered at the sides.
        for (const u of [0, 2, 5]) {
          d('#ffdf9b', x + u, y, 1, h)
          d('#e07f4a', x + u + 1, y, 1, h)
          d('#ffdf9b', x + w - 1 - u, y, 1, h)
          d('#e07f4a', x + w - 2 - u, y, 1, h)
        }
        ctx.globalAlpha = 1
        if (who !== 'cat' && age > 1.9 && age < 3.5) {
          // Somebody is standing in the dark, looking out at her.
          const side = it.from < it.x ? -1 : 1
          const eye = x + w / 2 + side * (w / 2 - 8)
          const shut = age > 2.6 && age < 2.75
          if (!shut) for (const u of [-2, 2]) d(cream, eye + u, y + h * 0.42, 2, 2)
        }
        frame ??= sash(w, h)
        ctx.drawImage(frame, x - 7, y - 6)
        if (it.level > 0.1) emit(ctx, it.x, y + h / 2, 62, color, 0.8 * it.level)
      },
    },
  }

  function inhabitant(b, it, world, t, x, y) {
    const flip = who === 'walker' ? it.way < 0 : it.homeX % 2 === 0
    const bob = who === 'walker' ? 0 : !world.reduced && S(t * 1.1) > 0.4 ? 1 : 0
    const left = R(x + it.at) - 6
    const top = y - shape.length - (who === 'reader' ? 2 : 0) + bob
    for (const [j, row] of shape.entries())
      for (let i = 0; i < 12; i++)
        if (row[flip ? 11 - i : i] === 'H') b.d(j > 5 ? '#6b3346' : '#5a2c42', left + i, top + j)
    if (who === 'reader') {
      const page = (t * 0.23) % 1 < 0.08 && !world.reduced
      b.d('#fff3bb', left + (flip ? 9 : -2), top + 6 - (page ? 2 : 0), 4, page ? 3 : 2)
    }
    if (who === 'cat') {
      const tail = world.reduced ? 0 : R(2 * S(t * 1.3))
      b.line('#6b3346', left + (flip ? 2 : 9), y - 2, left + (flip ? -2 : 13), y - 6 + tail, 2)
    }
  }
}

function sash(w, h) {
  const image = canvas(w + 14, h + 14)
  const { d } = brush(image.getContext('2d'))
  const x = 7
  const y = 6
  /** @type {[number, string][]} */
  const rims = [
    [4, ink],
    [3, '#6d3746'],
    [1, '#30243c'],
  ]
  for (const [a, tone] of rims) {
    d(tone, x - a, y - a, a, h + 2 * a)
    d(tone, x + w, y - a, a, h + 2 * a)
    d(tone, x - a, y - a, w + 2 * a, a)
    d(tone, x - a, y + h, w + 2 * a, a)
  }
  d(peach, x - 3, y - 3, w + 6)
  d(rose, x - 3, y - 2, 1, h + 4)
  d('#4b2a3d', x + w / 2 - 1, y, 2, h)
  d('#4b2a3d', x, y + R(h * 0.4), w, 2)
  d(rose, x, y + R(h * 0.4), w)
  d(ink, x - 7, y + h + 2, w + 14, 6)
  d('#9f514b', x - 6, y + h + 3, w + 12, 3)
  d(peach, x - 6, y + h + 3, w + 12)
  return image
}
