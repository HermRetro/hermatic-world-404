import { at } from '../../kit/place.js'
import { chimney } from '../parts/chimney.js'
import { sight } from '../fold.js'

// Smoke comes out of the grass beside the bench, and a little of it out of the wall over the round door. Whoever
// stops the one hole gets all of it out of the other, and the door with it.
const smoke = ['#bccbd6', '#a9bacc', '#8ea3bd']
const R = Math.round

const pipe = at(137, 19, chimney({ id: 'smoke', sets: 'chimney', era: 'now' }))

/** The seam between two stones that it finds. */
const seam = {
  id: 'seam',
  w: 10,
  h: 20,
  kind: {
    layer: 1,
    start: (it) => (it.at = -9),
    step(it, w) {
      const open = w.on(it.land, 'door')
      if (open && it.shut) {
        it.at = w.time
        // On the way into the last hill it opens as well, and there nobody shall see that anything has changed.
        if (Math.abs(w.hero.x - it.x) < sight) w.glance(it.x, it.y, 1.6)
      }
      it.shut = !open
      if (w.time - it.at > 1.8 || w.ticks % 9) return
      // Out of the open door comes what the pipe would not take.
      w.puff({
        x: it.x - 8,
        y: it.y + 22,
        vx: -70,
        vy: -16,
        spread: 30,
        tall: 9,
        count: 5,
        life: 1.5,
        size: 3,
        colors: smoke,
      })
    },
    paint(it, b, w, t) {
      if (!it.shut) return
      const pressed = it.land.things.find((one) => one.name === 'smoke').full > 0.8 ? 2 : 1
      for (let n = 0; n < 4 * pressed; n++) {
        const u = (t * 0.3 * pressed + n / (4 * pressed)) % 1
        b.disk(smoke[Math.floor(u * 3)], it.x - 7 - R(9 * u), it.y - R(26 * u), 1 + R(2 * u), 1 + R(u))
      }
    },
  },
}

export const things = [pipe, at(126, 22, { ...seam, era: 'now' })]

/** In the last hill somebody has left the door open. */
export function step(land, w) {
  if (land.kept.hill === 8 && !w.on(land, 'door')) w.set(land, 'door', true, true)
}
