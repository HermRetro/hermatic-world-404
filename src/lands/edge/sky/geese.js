import { alongOf, sound } from '../../kit/behind/stage.js'
import { smooth } from '../../kit/behind/marks.js'
import { wings } from '../../kit/behind/actors/usual.js'

// A wedge of geese on its way out. Rung at, they turn, one after another at the same place, and go home. In the
// middle of the sky they part and close again, as if something large hung there. Nothing hangs there.
const R = Math.round
const S = Math.sin
const [many, lag, pace] = [11, 0.42, 27]
const [ink, back, belly] = ['#5c5273', '#7c6a8a', '#e6c4c4']
const around = { wide: 96, high: 30 }

function goose({ d }, x, y, way, beat) {
  d(ink, x - 4, y, 9, 2)
  d(belly, x - 2, y + 2, 5, 1)
  // Its neck goes ahead, its feet come after.
  d(ink, x + way * 5 - 2, y - 1, 5, 1)
  d(ink, x + way * 9 - 1, y - 2, 3, 2)
  d(back, x - way * 6 - 1, y + 1, 3, 1)
  const [up, out] = [
    [-9, 5],
    [-3, 7],
    [6, 6],
  ][beat]
  for (let n = 1; n <= out; n++)
    d(n > out - 2 ? ink : back, x - n * way + way, y + R((up * n) / out), 3, 2)
}

/** Where the first of them is at a moment; the others are there a little later. */
const alongAt = (it, t) => it.way * pace * (it.turnAt < t ? 2 * it.turnAt - t : t)

export const geese = ({ way = 1, ...rest }) => ({
  act: {
    name: 'geese',
    passes: true,
    fade: 1.6,
    lasts: 12,
    begin(it, w) {
      it.way = way
      it.turnAt = Infinity
      it.middle = alongOf(it, w) * it.layer.rate
      it.x = it.middle - way * (w.reduced ? 0 : wings - 60)
      it.cried = 0
    },
    hear(it, name) {
      if (name === 'bell' && it.turnAt === Infinity) it.turnAt = it.age + 0.8
    },
    hold(it) {
      it.age = Math.min(it.age, 13)
    },
    step(it, w) {
      const x = alongAt(it, it.age) * it.way
      if (it.age > it.cried) {
        sound(it, w, 'goose', { dx: x * it.way, volume: 0.5 })
        it.cried = it.age + 5 + ((it.age * 7) % 4)
      }
      if (x > 2 * wings || (it.turnAt < Infinity && x < -many * lag * pace - 120)) it.over = true
    },
    paint(it, b, { t, w }) {
      for (let n = 0; n < many; n++) {
        const late = Math.ceil(n / 2) * lag
        const age = w.reduced ? 0 : it.age - late
        const x = R(it.x + (w.reduced ? -late * pace * it.way : alongAt(it, age)))
        const side = n % 2 ? 1 : -1
        // While they turn the two arms of the wedge close, and open again behind.
        const near = Math.abs(age - it.turnAt)
        const spread = near < 1 ? smooth(near) : 1
        const u = (x - it.middle) / around.wide
        const parts = Math.abs(u) < 1 ? smooth(1 - Math.abs(u)) * around.high : 0
        const y = R(
          it.y + side * (Math.ceil(n / 2) * 8 * spread + parts) + (w.reduced ? 0 : 1.5 * S(t + n)),
        )
        const beat = w.reduced ? n % 3 : Math.floor(t * 5 + n * 0.7) % 4
        goose(b, x, y, age > it.turnAt ? -it.way : it.way, beat === 3 ? 1 : beat)
      }
    },
  },
  ...rest,
})
