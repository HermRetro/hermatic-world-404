import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { hull } from '../../kit/behind/marks.js'

// Once its letter has been read, the Arrow has time. Wherever in this land she sits for three seconds, it stands
// behind everything, very large and very pale, and turns until its tip points at the nearest thing she has not found.
const patience = 3
const steps = 48
const size = 236
const shape = [
  [0, -96],
  [-62, 34],
  [-22, 18],
  [-22, 92],
  [22, 92],
  [22, 18],
  [62, 34],
]
// Loose squares, papers and whatever else is found once. Behind the name of the land stands their own.
const worth = /(^|\/)((page|odd|girl|leaf|item|tape):|overflow-\d$)/

const poses = []
function posed(n) {
  if (poses[n]) return poses[n]
  const image = (poses[n] = canvas(size, size))
  const b = brush(image.getContext('2d'))
  const a = (n / steps) * 2 * Math.PI
  const [c, s] = [Math.cos(a), Math.sin(a)]
  const turned = (grow, dx = 0, dy = 0) =>
    shape.map(([u, v]) => [
      size / 2 + dx + (u * c - v * s) * grow,
      size / 2 + dy + (u * s + v * c) * grow,
    ])
  hull(b, '#c9c8dc', turned(1.06))
  hull(b, '#f7f7ea', turned(1))
  return image
}

const away = (one, h) => Math.hypot(one.x - h.x, one.y - h.y)
/** The nearest thing of this land that she could still find. */
function missed(it, w) {
  let best = null
  for (const one of it.land.things)
    if (worth.test(one.id ?? '') && !w.kept(one) && (!best || away(one, w.hero) < away(best, w.hero)))
      best = one
  return best
}

export const pointer = (more) => ({
  act: {
    name: 'pointer',
    passes: true,
    fade: 1.6,
    lasts: 1e9,
    begin(it) {
      it.angle = Math.PI
      it.to = null
    },
    hold(it, w) {
      this.step(it, w, 9)
    },
    step(it, w, dt) {
      if (w.ticks % 30 === 0 || !it.to) it.to = missed(it, w)
      if (w.quiet < 0.5 || !it.to) return void (it.over = true)
      const goal = Math.atan2(it.to.x - w.hero.x, -(it.to.y - w.hero.y))
      const gap = Math.atan2(Math.sin(goal - it.angle), Math.cos(goal - it.angle))
      it.angle += Math.max(-0.9 * dt, Math.min(0.9 * dt, gap))
    },
    paint(it, { ctx }, s) {
      const alpha = ctx.globalAlpha
      ctx.globalAlpha = alpha * 0.24
      const n = ((Math.round((it.angle / (2 * Math.PI)) * steps) % steps) + steps) % steps
      const [x, y] = [(s.left + s.right) / 2, (s.top + s.bottom) / 2 - 56]
      ctx.drawImage(posed(n), Math.round(x - size / 2), Math.round(y - size / 2))
      ctx.globalAlpha = alpha
    },
  },
  comes: { when: (w) => w.found.has('sent:arrow'), still: patience, after: 0.1, rest: 1 },
  ...more,
})
