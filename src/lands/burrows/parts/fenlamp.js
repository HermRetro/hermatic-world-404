import { ink } from '../../../art/brush.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { people } from '../texts.js'

// Fen lights it again after so long. Long enough for a cap to begin to hope.
const dark = 1.5
// A single moth goes round and round it, and once in a while it sits down on the glass.
const round = 9
const sits = [6.6, 8.1]
const glass = -56

const sitting = (w) => {
  const t = w.time % round
  return t > sits[0] && t < sits[1]
}

/** How much of its light is covered: by the one that is always there, or by all of them. */
const covered = (it, w) => Math.max(it.rug ?? 0, sitting(w) ? 0.25 : 0)

/**
 * The lamp of somebody who writes at night. It cannot be put out for long. Moths that sit on it take its light:
 * whoever brings them sets `rug` from 0 to 1.
 */
export function fenlamp(more) {
  const spec = lamp({ look: 'street', radius: 210, ...more })
  const { kind } = spec
  return {
    ...spec,
    id: 'lamp',
    kind: {
      ...kind,
      start(it, w) {
        it.out = 0
        it.rug = 0
        it.veil = 0
        kind.start(it, w)
      },
      prompt: (it) => (it.rug > 0.2 || it.out ? null : 'Put out'),
      wants: () => null,
      use(it, w) {
        it.out = dark
        w.noise('puff', it.x, it.y + glass)
        w.puff({
          x: it.x,
          y: it.y + glass,
          vy: -20,
          count: 6,
          gravity: -30,
          colors: ['#8993ae', '#c9d7e8'],
        })
        return 'operate'
      },
      step(it, w, dt) {
        kind.step(it, w, dt)
        const before = it.out
        it.out = Math.max(0, it.out - dt)
        if (before && !it.out) {
          w.noise('light', it.x, it.y + glass)
          const { fen } = people
          w.say(fen.relight, it.land.things.find((one) => one.name === 'fen' && !one.gone) ?? it)
        }
        const goal = it.out ? 1 : covered(it, w)
        it.veil += Math.max(-dt * 5, Math.min(dt * 3, goal - it.veil))
        it.level = Math.min(it.level, 1 - 0.92 * it.veil)
        it.land.state.lampShade = it.out ? 0 : it.veil
      },
      paint(it, b, w, t) {
        kind.paint(it, b, w, t)
        if (it.rug > 0.5) return
        const seated = sitting(w)
        const a = w.time * (w.reduced ? 0.6 : 2.2)
        const x = it.x + (seated ? 1 : Math.cos(a) * 17)
        const y = it.y + glass + (seated ? 0 : Math.sin(a * 1.7) * 11)
        const shut = !seated && !w.reduced && Math.floor(t * 6) % 2
        b.d(ink, x - 1, y - 2, 3, 5)
        b.d('#a97a78', x - (shut ? 2 : 5), y - 1, shut ? 5 : 11, 3)
        b.d('#ffcc87', x - (shut ? 1 : 4), y - 2, shut ? 3 : 3, 2)
        b.d('#ffcc87', x + (shut ? 1 : 2), y - 2, shut ? 1 : 3, 2)
      },
    },
  }
}
