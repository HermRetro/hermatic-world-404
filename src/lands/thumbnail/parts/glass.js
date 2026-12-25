// Poured glass has nothing to hold on to. In the dark it is a stair, and stairs hold.
const glass = 2
const slippery = { grip: 0, slide: 250 }
// Both slopes rise to the right. Whoever jumps off the glass goes on down.
const down = -170

const isGlass = (w, x, y) => w.plane.stuffAt(x, y) === glass && w.plane.pageAt(x, y) === 'now'

/**
 * How the ground holds whoever stands there, for `grip` of the land. It is asked eight pixels over her feet,
 * and near the upper corner of a square that is still air.
 */
export const gripOf = (x, y, w) => (isGlass(w, x, y) || isGlass(w, x, y + 10) ? slippery : null)

// Without this she would hop up the glass, turning round in the air. It has to come after her own steps, so it
// pushes like a wind.
const wind = {
  always: true,
  start: (it) => (it.on = false),
  push(it, w, h) {
    if (h.sliding) it.on = true
    else if (h.ground || h.hold || h.ride || h.swimming) it.on = false
    if (it.on && !h.ground) h.vx = Math.min(h.vx, down)
  },
}
export const skid = { id: 'skid', kind: wind }
