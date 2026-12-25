import { ink } from '../../../art/brush.js'
import { groundAt } from '../../kit/steer.js'
import { mousePoses } from '../../kit/parts/creatures/mouse.js'

// A mouse on business. Every minute it goes along the wall from one nest to the other, right through the door
// that is shut for everybody else, and nobody has ever heard its feet. It does not run. Who runs beside it makes
// it sit down on its parcel until that is over.
const R = Math.round
const [sit, step] = [mousePoses[3], mousePoses[1]]

const kind = {
  layer: 1,
  always: true,
  animal: true,
  start(it) {
    it.gone = 0
    it.wait = 4
    it.way = 1
    it.scared = 0
    it.x = it.homeX
    it.y = it.homeY
  },
  hear(it, w, { name }) {
    if (name === 'thud' || name === 'crack') it.scared = 2
  },
  step(it, w, dt) {
    if (it.wait > 0) {
      it.wait -= dt
      return
    }
    const h = w.hero
    const wild = Math.abs(h.x - it.x) < 70 && Math.abs(h.y - it.y) < 40 && Math.abs(h.vx) > 115
    it.scared = wild ? 1.2 : Math.max(0, it.scared - dt)
    if (it.scared) return
    it.walked = (it.walked ?? 0) + it.pace * dt
    it.x += it.way * it.pace * dt
    it.y = groundAt(w, it.x, it.y) ?? it.y
    const end = it.way > 0 ? it.homeX + it.far : it.homeX
    if ((end - it.x) * it.way > 0) return
    it.way = -it.way
    it.wait = it.every
  },
  paint(it, b, w) {
    if (it.wait > 0) return
    const x = R(it.x)
    const hop = it.scared || w.reduced ? 0 : Math.floor(it.walked / 5) % 2
    const pose = it.scared ? sit : step
    pose(b, x, R(it.y) - hop, it.way)
    // A parcel, tied up. It is always a different one.
    if (it.way < 0) return
    b.d(ink, x + 3, R(it.y) - 9 - hop, 7, 6)
    b.d('#cfa766', x + 4, R(it.y) - 8 - hop, 5, 4)
    b.d('#a45658', x + 6, R(it.y) - 8 - hop, 1, 4)
  },
}
/** `far` pixels to the other nest, `every` so many seconds it stays at home. */
export const errand = (options) => ({ kind, w: 12, h: 9, pace: 22, every: 14, ...options })
