import { ink } from '../../../art/brush.js'
import { span } from '../../kit/parts/movers/machinery.js'
import { size } from '../../kit/tiles.js'

// The gate over the stair to the Low Stacks. It lies on the boards of the uppermost step and keeps her from
// going down through them until her card is in order. From below it lifts for anybody.
const R = Math.round
const thick = 5

const kind = {
  layer: -1,
  start(it, w) {
    it.top = it.y - it.h
    it.open = w.meets(it) ? 1 : 0
  },
  box: (it, w) =>
    w.meets(it) || w.hero?.y > it.top + 1
      ? null
      : { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.top, bottom: it.top + thick },
  step(it, w, dt) {
    const goal = w.meets(it) ? 1 : 0
    if (goal && !it.open) w.call('clank', it.x, it.y, it, 200)
    it.open += Math.max(-dt * 2, Math.min(dt * 2, goal - it.open))
  },
  paint(it, b) {
    // Opened it leans against the wall of the stair.
    const wide = R(it.w * (1 - it.open)) + 4
    const [left, top] = [R(it.x - it.w / 2), it.top]
    b.d(ink, left - 1, top - 1, wide + 2, 8)
    b.d('#6a5660', left, top, wide, 5)
    b.d('#ffcc87', left, top, wide, 1)
    for (let x = left + 4; x < left + wide - 5; x += 8) b.d(ink, x, top + 2, 5, 2)
    if (it.open) return
    // A brass plate with a slot, and beside it a hand's breadth of card, painted on.
    b.d(ink, left + 40, top - 2, 17, 7)
    b.d('#d6a066', left + 41, top - 1, 15, 5)
    b.d(ink, left + 44, top + 1, 9, 1)
  },
}

/** Its square is one of the row of boards it lies on, the middle one or the one left of the middle. */
export const grating = ({ wide, ...more }) => ({
  kind,
  h: size,
  free: true,
  ...more,
  ...span(wide, more),
})
