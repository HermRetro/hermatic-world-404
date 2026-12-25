import { done } from '../../kit/parts/finds/done.js'
import { heap, littleMole } from './littlemole.js'

// She has to have sat so long before it dares, and then it comes, looks over the edge, thinks, and goes.
const patience = 1.3
const [comes, looks, speaks, goes, gone] = [0.5, 1.1, 1.7, 4.2, 4.8]

const kind = {
  start(it) {
    it.t = null
    it.said = false
    it.rests = 0
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.t === null) {
      const beside = Math.abs(h.x - it.x) < 60 && Math.abs(h.y - it.y) < 20 && h.sit > patience
      if (!beside || w.time < it.rests) return
      it.t = 0
      it.said = false
      w.noise('dig', it.x, it.y, { soft: true })
      return
    }
    it.t += dt
    if (it.t > speaks && !it.said) {
      it.said = true
      w.say(it.says, { ...it, y: it.y - 12 })
      done(w, it)
    }
    if (it.t < gone) return
    it.t = null
    it.rests = w.time + 20
  },
  paint(it, b, w) {
    const { t } = it
    if (t !== null) {
      const up = w.reduced ? (t > comes && t < goes ? 1 : 0) : t < goes ? Math.min(1, t / comes) : Math.max(0, 1 - (t - goes) / 0.5) // prettier-ignore
      const lean = t > looks && t < goes ? 1 : 0
      littleMole(b, it.x + 2 * lean * it.way, it.y - 2, {
        n: 3,
        dir: it.way,
        up: 0.9 * up,
        gaze: lean ? -1 : 0.5,
      })
    }
    heap(b, it.x, it.y + 1, 7)
  },
}

/**
 * A molehill where none can be. Sit beside it and a mole looks out to the side `way`, sees how far down it goes, and
 * `says` what there is to say.
 */
export const shelfMole = ({ says, way = 1, ...more }) => ({ kind, says, way, w: 24, h: 10, ...more })
