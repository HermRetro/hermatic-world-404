import { gnome } from '../../../kit/parts/loads/gnome.js'
import { corner } from '../../lattice.js'
import { clear } from '../dotted.js'
import { dot } from '../flock-look.js'

// Since the kettle is home nobody counts the flock any more, and one of them has always wanted to see something of
// the world. Whenever she comes back it is a good deal further, and it has never moved.
const porcelain = '#be5152'
/** Where it stands on her next visits: column, floor and where it looks. */
const places = [
  [156, 42, 1],
  [118, 26, -1],
  [95, 22, 1],
]

/** How far it has come: 0 while it still grazes with the others. */
export function stageOf(land, w) {
  const { gnomeAt } = land.kept
  if (!gnomeAt || !w.on(land, 'kettle')) return 0
  return Math.min(places.length, Math.max(0, w.visits(land.id) - gnomeAt))
}

const real = gnome()
const kind = {
  layer: 1,
  always: true,
  start(it, w) {
    it.tapped = -9
    it.goes = false
    it.pose = 0
    it.stage = stageOf(it.land, w)
    const [col, row, dir] = places[Math.max(0, it.stage - 1)]
    it.x = corner[0] + col * 16 + 8
    it.y = corner[1] + row * 16
    it.dir = dir
  },
  step(it, w) {
    const { kept } = it.land
    // The day the kettle came home is the first day of its journey.
    if (!kept.gnomeAt && w.on(it.land, 'kettle')) {
      kept.gnomeAt = w.visits(it.land.id)
      w.save()
    }
    const h = w.hero
    if ((it.x - h.x) * h.dir <= 0) it.pose = h.x < it.x ? 0 : 1
  },
  prompt: (it) => (it.stage ? 'Tap' : null),
  use(it, w) {
    it.tapped = w.time
    w.noise('porcelain', it.x, it.y - 12)
    return 'operate'
  },
  paint(it, b, w, t) {
    if (!it.stage) return
    if (!clear(w, it)) return dot({ ...it, n: 1, spot: porcelain }, b, w, t)
    b.ctx.save()
    b.ctx.translate(0, w.time - it.tapped < 0.15 ? 1 : 0)
    pose(it, b)
    b.ctx.restore()
  },
}
// It is painted as the gnome it is; nobody can carry off somebody who is travelling.
const pose = (it, b) =>
  real.kind.paint({ ...real, x: it.x, y: it.y, pose: it.pose, slipX: 0, slipY: 0 }, b)

export const wanderer = { id: 'wanderer', kind, w: 12, h: 20, free: true }
