import { still } from '../../kit/paint/decor.js'
import { last } from '../fold.js'

// Eight hooks for eight cups. For every hill somebody has been over, one more has come back, washed. One is
// always out.
const R = Math.round
const S = Math.sin
const ink = '#0e1226'
const apart = 9
const wide = apart * last + 6

const board = still(wide, 26, ({ d }, w) => {
  d(ink, 0, 0, w, 8)
  d('#694459', 1, 1, w - 2, 6)
  d('#8a5f68', 1, 1, w - 2, 1)
  d('#41234b', 1, 6, w - 2, 1)
  for (let n = 0; n < last; n++) {
    const x = 6 + n * apart
    d(ink, x - 1, 6, 3, 6)
    d('#b3c4c0', x, 6, 1, 4)
    d('#b3c4c0', x - 1, 10, 2, 1)
  }
})

const glazes = ['#efe3d2', '#b9c9d4', '#f0d3b4', '#a9b7cc']
/** How many hang there: one for each hill that lies behind her. */
const many = (land, w) => (w.on(land, 'kept') ? last - 1 : Math.max(0, land.kept.hill - 1))

const kind = {
  layer: -3,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x) - wide / 2, R(it.y)]
    board(b.ctx, R(it.x), y)
    const hung = many(it.land, w)
    const { fright = -9, raised = 0 } = it.land.state
    // Whatever is done to the hill is heard here first.
    const stirred = w.reduced ? 0 : Math.max(0, 1 - (w.time - fright) / 1.6) + raised * 0.4
    for (let n = 0; n < hung; n++) {
      const u = x + 5 + n * apart + R(S(t * 9 + n) * stirred * 1.6)
      const v = y - 16
      b.d(ink, u, v, 1, 3)
      b.d(ink, u - 2, v + 3, 7, 7)
      b.d(glazes[n % 4], u - 1, v + 3, 5, 6)
      b.d('#4f79b8', u - 1, v + 5, 5, 1)
      b.d(ink, u + 1, v + 2, 1, 1)
    }
  },
}

export const hooks = { kind, id: 'hooks', w: wide, h: 26, free: true }
