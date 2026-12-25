import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { looks, sheet, shelf, span, reveal, dust, spring } from '../movers/machinery.js'
import { done } from '../finds/done.js'
import { prompts } from '../../../words.js'

const R = Math.round

// One leaf from its hinge outwards at five angles, flat to hanging.
const flap = shelf((long, style, side) => {
  const c = looks[style]
  const wide = long + 8
  return Array.from({ length: 6 }, (_, pose) =>
    sheet(wide, wide, (b) => {
      const a = (pose * Math.PI) / 10
      const [u, v] = [Math.cos(a), Math.sin(a)]
      for (const [tone, from, to] of /** @type {[string, number, number][]} */ ([
        [ink, -1, 7],
        [c.base, 0, 6],
        [c.mid, 0, 4],
        [c.light, 0, 2],
        [c.rim, 0, 1],
      ]))
        for (let i = tone === ink ? -1 : 0; i < long + (tone === ink ? 1 : 0); i += 0.5)
          for (let j = from; j < to; j += 0.5) {
            if (tone !== ink && Math.floor(i) % 8 === 7) continue
            const x = 4 + i * u - (j - (pose ? 3 : 0)) * v
            b.d(tone, side < 0 ? x : wide - 1 - x, 1 + i * v + j * u, 1, 1)
          }
    }),
  )
})

// Waits for its signal, or for her hand, or for whichever comes first.
const opened = (it, w) => (it.opens ? w.kept(it) || (!!it.when && w.meets(it)) : w.meets(it))

const hatchKind = {
  returns: true,
  mark: (it) => (it.open ? null : 'left'),
  start(it, w) {
    it.open = opened(it, w)
    it.drop = it.open ? 1 : 0
    it.dropV = 0
    it.solid = !it.open
  },
  box: (it) =>
    it.solid
      ? { left: it.x - it.w / 2, top: it.y - it.h, right: it.x + it.w / 2, bottom: it.y - it.h + 8 }
      : null,
  step(it, w, dt) {
    const open = opened(it, w)
    if (open !== it.open) {
      // Shut only once nobody is halfway through.
      if (!open && !hollow(it, w)) return
      it.open = open
      it.solid = !open
      w.call('creak', it.x, it.y, it, 160)
      // What shuts behind her does not need to be seen.
      if (open) {
        reveal(w, it)
        dust(w, it.x, it.y - 8, it.w / 2, 8)
      }
    }
    const before = it.drop
    spring(it, 'drop', open ? 1 : 0, dt, open ? 110 : 60, open ? 7 : 14)
    if (it.drop < 0) it.drop = it.dropV = 0
    if (!open && before > 0.02 && it.drop <= 0.02) w.call('thud', it.x, it.y, it, 160)
  },
  paint(it, b, w) {
    const { x, w: wide, style } = it
    const top = it.y - it.h
    const pose = Math.max(0, Math.min(5, R((w.reduced ? Number(it.open) : it.drop) * 5)))
    const long = wide / 2
    flap(long, style, -1)[pose](b.ctx, x - long - 4, top - 1)
    flap(long, style, 1)[pose](b.ctx, x - 4, top - 1)
    for (const side of [-1, 1]) {
      const u = x + side * long
      b.d(ink, u - 4, top, 8, 9)
      b.d('#656985', u - 3, top + 1, 6, 6)
      b.d('#efc49a', u - 3, top + 1, 6, 1)
      b.d(ink, u - 1, top + 3, 2, 2)
    }
  },
}

// Shut, it shows from where it can be opened: a ring lies on it, a bolt lies under it.
function ring({ d }, x, top) {
  d(ink, x - 5, top - 5, 10, 6)
  d('#8d88a8', x - 4, top - 4, 8, 4)
  d('#e4d8dc', x - 4, top - 4, 8, 1)
  d(ink, x - 2, top - 2, 4, 2)
}
function bolt({ d }, x, top) {
  for (const u of [-10, 7]) {
    d(ink, x + u - 1, top + 7, 5, 7)
    d('#656985', x + u, top + 8, 3, 5)
  }
  d(ink, x - 13, top + 8, 26, 5)
  d('#8d88a8', x - 12, top + 9, 24, 3)
  d('#e4d8dc', x - 12, top + 9, 24, 1)
}

// One that she opens herself, for good: with E from above, with her head from below.
const byHand = {
  ...hatchKind,
  reach: 20,
  prompt: (it, w) =>
    it.open || it.opens === 'below' || w.hero.y > it.y - it.h + 4 ? null : prompts.open,
  // The ring, or as far towards it as she gets without a step out over the opening.
  grip: (it, h) => [h.x + h.dir * clamp((it.x - h.x) * h.dir, 4, 12), it.y - it.h - 3],
  use(it, w) {
    done(w, it)
    return 'operate'
  },
  touch(it, w, h) {
    if (it.open || it.opens === 'above' || h.y <= it.y || Math.abs(h.x - it.x) > it.w / 2) return
    w.call('knock', it.x, it.y, it, 160)
    done(w, it)
  },
  paint(it, b, w) {
    hatchKind.paint(it, b, w)
    if (it.open) return
    if (it.opens !== 'below') ring(b, it.x, it.y - it.h)
    if (it.opens !== 'above') bolt(b, it.x, it.y - it.h)
  },
}

function hollow(it, w) {
  const [left, right] = [it.x - it.w / 2, it.x + it.w / 2]
  const [top, bottom] = [it.y - it.h, it.y - it.h + 8]
  for (const o of w.boxes)
    if (o.thing !== it && o.left < right && o.right > left && o.top < bottom && o.bottom > top)
      return false
  const h = w.hero
  return h.x + 9 < left || h.x - 9 > right || h.y <= top || h.y - 34 >= bottom
}

/**
 * Two flaps in a floor or roof that fall open while the signal is on. The letter
 * is a square of the floor itself: the flaps lie level with its upper edge.
 *
 * - `when` the signals it waits for
 * - `wide` squares, the opening it fills
 * - `style` 'wood', 'iron', 'stone', 'brass'
 * - `opens` by hand and for good: 'above' with E, 'below' with her head, or 'both'. It needs an `id` then, keeps
 *   what it `sets`, and with `when` the signal opens it as well
 *
 * @param {any} [options]
 */
export function hatch({ when, wide = 2, style = 'wood', opens, ...more } = {}) {
  if (opens && !['above', 'below', 'both'].includes(opens))
    throw Error('A hatch opens from above, from below or from both, not from ' + opens)
  return {
    kind: opens ? byHand : hatchKind,
    when,
    opens,
    style,
    h: size,
    free: true,
    ...more,
    ...span(wide, more),
  }
}
