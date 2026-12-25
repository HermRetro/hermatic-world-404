import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { cord } from '../../kit/parts/switches/cord.js'
import { still } from '../../kit/paint/decor.js'
import { measure, write } from '../../kit/text/write.js'
import { signs } from '../texts.js'

// A cord over the gangway of the Quiz, and the lit word that makes forty people clap. It takes them two seconds
// to become too much for the birds of the hall.
const lasts = 4
const enough = 2
const R = Math.round

/** Pulled once, it is of no use to pull again until the hands have come to rest. */
export function applauseCord(options) {
  const it = cord({ sets: 'clap', seconds: lasts, style: 'brass', ...options })
  const { kind } = it
  const busy = (one, w) => w.on(one.land, one.sets)
  return {
    ...it,
    kind: {
      ...kind,
      prompt: (one, w) => (busy(one, w) ? null : kind.prompt(one, w)),
      touch(one, w, h) {
        if (!busy(one, w)) kind.touch(one, w, h)
      },
    },
  }
}

const [wide, tall] = [76, 22]
const plate = (lit) =>
  still(wide, tall, ({ d }) => {
    d(ink, 0, 0, wide, tall)
    d(lit ? '#ed965b' : '#24387a', 1, 1, wide - 2, tall - 2)
    d(lit ? '#fff3bb' : '#121a45', 3, 3, wide - 6, tall - 6)
    d(lit ? '#ffffff' : '#3f62a8', 1, 1, wide - 2, 1)
  })
const [off, on] = [plate(false), plate(true)]

const kind = {
  layer: -1,
  start(it) {
    it.t = 0
    it.told = false
  },
  step(it, w, dt) {
    const claps = w.on(it.land, 'clap')
    const before = it.t
    it.t = claps ? it.t + dt : 0
    if (!claps) {
      it.told = false
      return
    }
    // A clap begins thin, with two people who are quicker than the rest.
    if (Math.floor(before / 1.1) !== Math.floor(it.t / 1.1) || !before)
      w.noise('applause', it.x, it.y + 60)
    if (it.told || it.t < enough) return
    it.told = true
    w.call('applause', it.x, it.y, it, 420, { shown: true })
  },
  light: (it, w) => (w.on(it.land, 'clap') ? { x: it.x, y: it.y - 10, radius: 70 } : null),
  paint(it, b, w) {
    const lit = w.on(it.land, 'clap')
    const { ctx, d } = b
    d(ink, R(it.x) - 2, it.y - tall - 8, 5, 10)
    d('#6f94cf', R(it.x) - 1, it.y - tall - 8, 3, 9)
    ;(lit ? on : off)(ctx, it.x, it.y)
    const long = measure(signs.applause)
    write(b, signs.applause, R(it.x - long / 2), R(it.y) - tall + 7, {
      color: lit ? '#11172f' : '#6f94cf',
    })
    if (lit) emit(ctx, it.x, it.y - 10, 90, '#fff3bb', 0.8)
  },
}
/** The word itself. It hangs on a rod of the gangway. */
export const applauseSign = (options) => ({ kind, w: wide, h: tall, free: true, clears: 44, ...options })
