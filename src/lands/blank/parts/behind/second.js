// The Second Lantern. Through the tears in the black one sees far ropes, and on one of them, tiny, somebody
// goes with a light: as fast as she goes, always a little behind her and never before her. When she stops it
// stops. It is painted with the sheets it walks between, see `look/sheets.js`.
import { everywhere } from '../everywhere.js'
import { fold } from '../../look/places.js'

const behind = 128
const pace = 190

const kind = {
  always: true,
  start(it) {
    Object.assign(it, { px: null, way: -1, steps: 0, goes: false })
    it.land.state.second = it
  },
  step(it, w, dt) {
    const h = w.hero
    if (!h || h.x > fold) return void (it.px = null)
    const going = Math.abs(h.vx) > 20 && !!h.ground
    if (going) it.way = Math.sign(h.vx)
    // It never comes past her: where she turns round it waits until she has gone by.
    const goal = h.x - it.way * behind
    it.px ??= goal
    const far = goal - it.px
    it.goes = going && Math.abs(far) > 2 && Math.sign(far) === it.way
    if (!it.goes) return
    it.px += Math.sign(far) * Math.min(Math.abs(far), pace * dt)
    it.steps += dt
  },
}

export const secondLantern = { kind, ...everywhere, id: 'second' }
