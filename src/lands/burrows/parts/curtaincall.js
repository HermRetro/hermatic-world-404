import { done } from '../../kit/parts/finds/done.js'
import { oddCount } from '../../kit/parts/finds/plinth.js'

const near = 230

const kind = {
  always: true,
  step(it, w) {
    if (w.ticks % 20 || w.on(it.land, it.sets) || oddCount(w) < it.count) return
    const { x, y } = w.hero
    if (Math.abs(x - it.x) > near || Math.abs(y - it.y) > 130) return
    w.noise('cloth', it.x, it.y - 20)
    w.puff({ x: it.x, y: it.y - 20, wide: 8, tall: 24, vy: 20, spread: 30, count: 14, gravity: 60, colors: ['#a04a68', '#7a3458', '#c9b3a8'] }) // prettier-ignore
    w.glance(it.x, it.y - 20, 1.6)
    done(w, it)
  },
}

/** Takes the nails out of a curtain once she has found `count` odd things and comes near. `sets` stays on. */
export const curtainCall = ({ count, sets, ...more }) => ({
  kind,
  count,
  sets,
  w: 16,
  h: 48,
  free: true,
  ...more,
})
