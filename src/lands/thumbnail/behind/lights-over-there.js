import { groundAt } from '../../kit/behind/stage.js'
import { still } from '../../kit/paint/decor.js'
import { dotAt, dotted, seenIn } from '../look/figure.js'
import { airAt, mix } from '../look/tones.js'

// On the farthest hills are as many lamps as here, one dot each. When one goes on here, one goes out there, and
// the other way round.

const post = [false, true].map((on) =>
  still(14, 26, ({ d }) => {
    d('#11172f', 6, 8, 2, 18)
    d('#11172f', 3, 1, 8, 9)
    d(on ? '#ffdf85' : '#3d4668', 4, 3, 6, 5)
    if (on) d('#fff3bb', 5, 4, 3, 3)
  }),
)

const act = {
  name: 'lights-over-there',
  paint(it, b, s) {
    const { land } = it
    const on = !s.w.on(land, it.lamp)
    const foot = groundAt(it, it.x)
    const [body, edge] = airAt(s.w.hour()).far
    const at = dotAt(s, it.x, foot, 8)
    dotted(b, s, land, { at, size: 8, rows: ['o', 'b', 'b'], inks: { o: on ? '#fff3bb' : mix(edge, body, 0.6), b: mix(body, '#11172f', 0.25) } }) // prettier-ignore
    seenIn(s, land, { left: it.x - 8, right: it.x + 8, top: foot - 26, bottom: foot + 1 }, () =>
      post[on ? 1 : 0](b.ctx, it.x, foot + 1),
    )
    if (on) s.shine(it.x, foot - 24, 24, 0xffd986, 0.55)
  },
}

/** `lamp` is the signal of the lamp here that has to be out for this one to burn. */
export const overThere = (options) => ({ act, ...options })
