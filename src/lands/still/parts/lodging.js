import { done } from '../../kit/parts/finds/done.js'
import { broken } from '../tower/times.js'

// The stump is a house for as long as nothing has come through its roof. She who runs up its stairs while they are
// there has lived in it for five seconds, and from then on somebody leaves the lamps on.
const kind = {
  always: true,
  start(it, w) {
    it.inside = false
    light(it, w)
  },
  step(it, w) {
    light(it, w)
    if (w.kept(it)) return
    const { land } = it
    const { t } = land.kept
    const h = w.hero
    const [col, row] = [(h.x - land.left) / 16, (h.y - land.top) / 16]
    if (t >= broken.workshop)
      it.inside = t < broken.breach && col > 27 && col < 49 && row > 46 && row <= 66
    // Slower than the stairs, she has to begin again.
    if (!it.inside || t >= broken.workshop || !h.ground) return
    const under = h.ground.aboard ?? h.ground
    if (under.name === 'belfry') done(w, it, { x: h.x, y: h.y - 16 })
  },
}
const light = (it, w) => w.set(it.land, 'lived-in', w.kept(it) || it.land.kept.t < broken.stumpRoof)

export const lodging = () => ({ kind, id: 'stairs-taken', sets: 'stairs', w: 16, h: 16 })
