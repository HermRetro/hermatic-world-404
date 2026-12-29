import { cream, ink } from '../../../art/brush.js'
import { ring } from '../../kit/ring.js'
import { slats } from '../country/slats.js'

// One impression at a time, on the back of a ticket. It can copy the view
// now beside a carriage or any one of the little originals in the Works.
export function copy(it, w, scene) {
  if (!scene || scene === 'x') {
    w.noise('creak', it.x, it.y)
    return 'locked'
  }
  it.land.state.card = scene
  it.pressed = w.time
  w.noise('stamp', it.x, it.y)
  return 'operate'
}

// A tag on the handle shows the view its owner likes. A matching stamp
// keeps their attention for one visit. They still have to leave their seat.
export function offer(it, w) {
  const { state } = it.land
  const yes = state.card === it.view
  it.unfold = w.time + (yes ? 12 : 4)
  it.tug = 1
  if (!yes) {
    w.noise('creak', it.x, it.y)
    return 'locked'
  }
  state.study = { who: it.who, until: it.unfold }
  ring(w, it.land, it.x, it.y - 12, { to: 26, lasts: 0.75 })
  w.noise('stamp', it.x, it.y)
  return 'operate'
}

export function studying(w, land, who) {
  const { study } = land.state
  return study?.who === who && w.time < study.until
}

export function tag({d,ctx}, x, y, scene, sealed) {
  d(ink, x - 11, y - 22, 22, 22)
  d(cream, x - 10, y - 21, 20, 20)
  slats[scene].small(ctx, x - 8, y - 19, 16)
  if (sealed) {
    d(ink, x + 5, y - 7, 7, 7)
    d('#ec7757', x + 6, y - 6, 5, 5)
    d(cream, x + 7, y - 5, 2, 2)
  }
}
