import { ink } from '../../../art/brush.js'
import { shiftX } from '../../kit/body.js'
import { shove } from '../../kit/boxes.js'
import { lineOf } from '../line.js'

// The rails under the train. They are the lower edge of the country and run with it, to the left: whoever
// drops between two carriages is taken along, under the floors, as far as the net at the tail.
const deep = 32

const on = (it, body) =>
  body.x > it.land.left - 12 && body.x < it.land.right && Math.abs(body.y - it.y) < 3

const kind = {
  always: true,
  layer: -6,
  start(it) {
    it.part = 0
    it.whole = 0
  },
  step(it, w, dt) {
    it.part += lineOf(it.land).speed * dt
    it.whole = Math.floor(it.part)
    it.part -= it.whole
    if (!it.whole) return
    for (const one of w.awake)
      if (one.weight !== undefined && one !== w.carried && !one.under?.id && on(it, one))
        shove(w, one, -it.whole, 0)
  },
  push(it, w, h) {
    if (!it.whole || !h.ground || !on(it, h) || shiftX(w, h, -it.whole) || h.low) return
    // The floors come down low there: she ducks before they knock her head.
    h.low = true
    if (!shiftX(w, h, -it.whole)) h.low = false
  },
  paint(it, { d, disk, ctx }) {
    const { land } = it
    const { width } = ctx.canvas
    const middle = Math.round(-ctx.getTransform().e + width / 2)
    const [from, to] = [Math.max(land.left, middle - 420), Math.min(land.right, middle + 420)]
    if (from >= to) return
    const { phi } = lineOf(land)
    const y = it.y
    // At the tail it goes over a roller and down.
    if (from === land.left)
      for (const [r, tone] of [
        [17, ink],
        [15, '#4d5a86'],
        [12, '#303a63'],
        [4, '#c57351'],
      ])
        disk(tone, from - 2, y + 17, r)
    d('#0b0f24', from, y, to - from, deep)
    // Sleepers, their ends towards her, and the rail over them.
    const step = 20
    const slip = (((from - land.left + phi) % step) + step) % step
    for (let x = from - slip; x < to; x += step) {
      const [a, b] = [Math.max(from, x), Math.min(to, x + 12)]
      if (a >= b) continue
      d('#3a2233', a, y + 5, b - a, 9)
      d('#7c4650', a, y + 5, b - a, 2)
      d('#21162a', a, y + 12, b - a, 2)
    }
    d(ink, from, y, to - from, 5)
    d('#8993ae', from, y, to - from, 1)
    d('#4d5a86', from, y + 1, to - from, 2)
    // Joints in the rail, one for every piece and two between.
    const joint = 160
    for (let x = from - ((((from - land.left + phi) % joint) + joint) % joint); x < to; x += joint)
      if (x >= from) d('#ffcc87', x, y, 2, 3)
  },
}

export const belt = ({ land }) => ({
  kind,
  id: 'belt',
  era: 'now',
  x: land[0] + 3200,
  y: land[1] + 38 * 16,
  free: true,
  w: 6400,
  h: 32,
})
