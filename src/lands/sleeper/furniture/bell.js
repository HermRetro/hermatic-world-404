import { cream, ink, peach } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'

// The bell on the counter of the Dining Car. Nobody comes. A moment later there is one clean plate more, and after
// the last one the whole pile is gone, and somebody in the kitchen is washing up.
const most = 6
const takes = 1.3
const R = Math.round

const kind = {
  layer: -1,
  reach: 13,
  start(it) {
    it.plates = it.rung = it.wait = 0
  },
  prompt: (it) => (it.wait > 0 ? null : prompts.ring),
  use(it, w) {
    it.rung = 0.5
    it.wait = takes
    w.call('bell', it.x, it.y - 40, it, 240)
    return 'operate'
  },
  step(it, w, dt) {
    it.rung = Math.max(0, it.rung - dt)
    if (!it.wait) return
    it.wait = Math.max(0, it.wait - dt)
    if (it.wait) return
    it.plates = (it.plates + 1) % (most + 1)
    w.noise(it.plates ? 'clank' : 'pour', it.x + 14, it.y - 44)
    // Whoever is waiting for a soup has heard it as well.
    const bear = it.plates === 1 && it.land.things.find((one) => one.name === 'bear' && !one.away)
    if (bear) w.say(bear.lines.counterBell, bear)
  },
  paint(it, { d, disk }, w) {
    const [x, y] = [R(it.x), R(it.y - it.up)]
    const push = it.rung > 0.32 ? 1 : 0
    disk(ink, x, y - 4, 8, 6)
    disk('#ffcc87', x, y - 4, 7, 5)
    d(ink, x - 10, y - 2, 21, 2)
    d(peach, x - 1, y - 12 + push, 3, 3)
    if (it.rung && !w.reduced)
      for (const side of [-1, 1]) d(cream, x + side * (13 + push * 2), y - 9, 1, 4)
    for (let n = 0; n < it.plates; n++) {
      d(ink, x + 14, y - 3 - n * 3, 24, 3)
      d(n % 2 ? '#c9b8c0' : cream, x + 15, y - 3 - n * 3, 22, 2)
    }
  },
}

/** On a counter `up` pixels high. */
export const bell = (col, up, dx = 0) =>
  at(col, 33, { kind, id: 'counter-bell', era: 'now', free: true, dx, up, w: 24, h: 48 })
