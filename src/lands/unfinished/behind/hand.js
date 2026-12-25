import { smooth } from '../../kit/behind/marks.js'
import { sound } from '../../kit/behind/stage.js'
import { hand as large } from '../look/large-hand.js'

// Once in a game, the next time she comes to the end after the supper: a hand comes down between the sheets, hesitates,
// and draws a tick. It rests for a breath, and if she sits one finger taps twice. Nobody says anything about it.
const R = Math.round
const [down, doubts, draws, rests, lifts] = [4, 6.4, 7.6, 11, 15]
const tick = [
  [0, 0],
  [10, 12],
  [34, -26],
]
const high = 430

/** Where its pencil is, and how much of the tick stands there. */
function place(age, reduced) {
  if (reduced) return age < 4 ? { x: 26, y: -120, n: 0 } : { x: 34, y: -26, n: 1 }
  if (age < down)
    return { x: 40 * (1 - smooth(age / down)), y: -high * (1 - smooth(age / down)) - 16, n: 0 }
  if (age < doubts) {
    const u = (age - down) / (doubts - down)
    return { x: 7 * Math.sin(u * 9), y: -16 + 5 * Math.sin(u * 6.3), n: 0 }
  }
  if (age < draws) {
    const n = (age - doubts) / (draws - doubts)
    const [from, to] = n < 0.35 ? [tick[0], tick[1]] : [tick[1], tick[2]]
    const u = n < 0.35 ? n / 0.35 : (n - 0.35) / 0.65
    return { x: from[0] + (to[0] - from[0]) * u, y: from[1] + (to[1] - from[1]) * u, n }
  }
  const u = smooth((age - rests) / (lifts - rests))
  return { x: 34 + 60 * u, y: -26 - high * u, n: 1 }
}

export const hand = ({ rooms, ...rest }) => ({
  ...rest,
  id: 'hand',
  act: {
    name: 'hand',
    large: true,
    fade: 0.6,
    lasts: 12,
    begin(it, w) {
      it.tapped = -9
      it.heard = 0
      it.at = place(0, w.reduced)
    },
    hold(it) {
      it.at = place(it.age, true)
    },
    step(it, w) {
      const beat = it.age < down ? 0 : it.age < doubts ? 1 : it.age < draws ? 2 : 3
      if (beat !== it.heard && beat !== 3) sound(it, w, beat === 1 ? 'thud' : 'pencil', { volume: 0.8 })
      it.heard = beat
      it.at = place(it.age, false)
      const resting = it.age > draws && it.age < rests
      if (resting && w.quiet > 0.5 && it.tapped < 0) {
        it.tapped = it.age
        for (const n of [0, 1]) sound(it, w, 'tick', { volume: 1 - 0.3 * n })
      }
      if (it.age > lifts) it.over = true
    },
    paint(it, b) {
      const { ctx } = b
      const [x, y] = [it.x + it.at.x, it.y + it.at.y]
      const since = it.age - it.tapped
      const taps = it.tapped > 0 && since < 1 && Math.floor(since / 0.25) % 2 === 0
      mark(it, b)
      large(ctx, x, y, taps ? 1 : 0)
    },
  },
  comes: { rooms, when: 'supper', after: 2.5, chance: 1, once: true },
  sets: 'checked',
})

function mark(it, b) {
  const { n } = it.at
  if (!n) return
  const first = Math.min(1, n / 0.35)
  const second = Math.max(0, (n - 0.35) / 0.65)
  const go = (/** @type {number[]} */ [x, y], /** @type {number[]} */ [u, v], k) =>
    k > 0 &&
    b.line('#dfeeff', R(it.x + x), R(it.y + y), R(it.x + x + (u - x) * k), R(it.y + y + (v - y) * k), 2)
  go(tick[0], tick[1], first)
  go(tick[1], tick[2], second)
}
