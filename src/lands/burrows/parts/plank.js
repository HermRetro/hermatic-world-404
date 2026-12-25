import { ink } from '../../../art/brush.js'
import { littleMole } from './littlemole.js'

const R = Math.round
// Every fifty seconds they are back, and never without the plank.
const [every, pace, long] = [50, 34, 104]
const stops = 1.6

const kind = {
  always: true,
  start(it) {
    it.said = -1
    it.knocked = -1
  },
  step(it, w) {
    const { t, trip, dir } = whereabouts(it, w)
    it.x = it.homeX + t.x
    if (!t.on) return
    const near = Math.abs(w.hero.x - it.x) < 330 && Math.abs(w.hero.y - it.y) < 120
    if (t.waits && it.knocked !== trip) {
      it.knocked = trip
      // The front end finds the bark of the great root, as it did the last time.
      if (near) w.noise('knock', it.x + (dir * long) / 2, it.y - 14)
      if (near && !w.line) {
        const [mole, mate] = [{ ...it, x: it.x + (dir * long) / 2 - dir * 16 }, { ...it, x: it.x - (dir * long) / 2 + dir * 16 }] // prettier-ignore
        const who = { digger: mole, mate }
        w.say(
          it.says[0].map(([one, text]) => ({ text, it: { ...who[one], y: it.y - 6 } })),
          mole,
        )
      }
    }
  },
  paint(it, b, w) {
    const { t, dir } = whereabouts(it, w)
    if (!t.on) return
    const [x, y] = [R(it.x), R(it.y)]
    const step = t.waits || w.reduced ? null : w.time * 8
    const sag = w.reduced || t.waits ? 0 : R(Math.sin(w.time * 8))
    littleMole(b, x + dir * (long / 2 - 16), y, { n: 0, dir, step })
    littleMole(b, x - dir * (long / 2 - 16), y, { n: 5, dir, step: step === null ? null : step + 1 })
    for (let u = -long / 2; u < long / 2; u += 8) {
      const v = y - 18 + R(sag * Math.cos((u / long) * Math.PI))
      b.d(ink, x + u, v - 1, 8, 6)
      b.d('#c57351', x + u, v, 8, 4)
      b.d('#ffcc87', x + u, v, 8, 1)
      if ((u + 200) % 24 < 8) b.d('#9f514b', x + u + 2, v + 2, 5, 1)
    }
    // A red rag at the end, for safety.
    b.d('#d9655a', x - (dir * long) / 2 - 2, y - 14, 4, 6)
  },
}

/** Where they are by the clock: through the root one way, and fifty seconds later back again. */
function whereabouts(it, w) {
  const trip = Math.floor(w.time / every)
  const dir = trip % 2 ? -1 : 1
  const run = Math.abs(it.to - it.from) * 16
  const s = (w.time % every) * pace
  // Before the arch they have to stop and think.
  const wall = run * 0.36
  const held = stops * pace
  const waits = s > wall && s < wall + held
  const gone = s <= wall ? s : Math.max(wall, s - held)
  const on = gone < run
  return {
    trip,
    dir,
    t: { on, waits, x: (dir > 0 ? it.from * 16 : it.to * 16) + dir * Math.min(run, gone) },
  }
}

/**
 * Two moles carry a plank through the great root that is longer than the way is wide, `from` and `to` in squares from
 * here. After fifty seconds they come back with it.
 */
export const plank = ({ from, to, says, ...more }) => ({ kind, from, to, says, w: long, h: 24, ...more })
