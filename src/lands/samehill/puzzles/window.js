import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { outline } from '../../kit/parts/instruments/outline.js'
import { smallView } from '../look/small-view.js'
import { thing } from '../parts/find.js'

// The outline of a round window in the timber wall under the hill, where there can be nothing outside but
// earth. Filled with ink it is a window, and what one sees through it is not the hill. It is what the small
// one sees.
const R = Math.round
const [up, r, large] = [26, 13, 58]
const ink = '#11172f'
const [dark, wood, lit] = ['#41234b', '#8a5f68', '#b28a80']
const small = (land) => thing(land, 'snail')

const circle = Array.from({ length: 29 }, (_, n) => {
  const a = (n / 28) * 2 * Math.PI
  return [R(r * Math.sin(a)), R(-up - r * Math.cos(a))]
})

/** Half the width of a circle, so many rows from its middle. */
const half = (wide, v) => (Math.abs(v) > wide ? -1 : R(Math.sqrt(wide * wide - v * v)))

/** A round of wood three pixels thick, lit from the left. */
function frame(b, x, y, wide) {
  const all = wide + 3
  for (let v = -all; v <= all; v++) {
    const [outer, inner] = [half(all, v), half(wide, v)]
    if (inner < 0) {
      b.d(ink, x - outer, y + v, 2 * outer + 1, 1)
      if (Math.abs(v) < all) b.d(v < 0 ? lit : wood, x - outer + 2, y + v, 2 * outer - 3, 1)
      continue
    }
    const thick = outer - inner
    b.d(ink, x - outer, y + v, thick, 1)
    b.d(ink, x + inner + 1, y + v, thick, 1)
    if (thick < 3) continue
    b.d(lit, x - outer + 1, y + v, thick - 2, 1)
    b.d(wood, x + inner + 2, y + v, thick - 2, 1)
  }
}

const becomes = {
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y) - up]
    smallView(b, { land: it.land, w, snail: small(it.land) }, x, y, r, t)
    frame(b, x, y, r)
    // A sill, with room for one cup.
    b.d(ink, x - 17, y + r + 3, 35, 5)
    b.d(wood, x - 16, y + r + 4, 33, 3)
    b.d(lit, x - 16, y + r + 4, 33, 1)
    b.d(dark, x - 14, y + r + 7, 29, 1)
  },
  light: (it) => ({ x: it.x, y: it.y - up, radius: 44 }),
}

/** She puts her nose to it, and for as long as she stands there it is all there is. */
const pane = {
  id: 'pane',
  w: 26,
  h: 40,
  free: true,
  kind: {
    layer: -1,
    reach: 10,
    touchedBy: { lens: true },
    start: (it) => Object.assign(it, { open: 0, looks: false, since: 0 }),
    prompt: (it, w) => (w.on(it.land, 'window') && !it.looks ? 'Look' : null),
    use(it, w) {
      it.looks = true
      it.since = 0
      it.from = w.hero.x
      w.noise('lens-click', it.x, it.y - up)
      return 'operate'
    },
    step(it, w, dt) {
      const h = w.hero
      if (it.looks && (Math.abs(h.x - it.from) > 5 || !h.ground)) it.looks = false
      it.since += dt
      const pace = w.reduced ? 1 : dt * 4
      it.open = Math.max(0, Math.min(1, it.open + (it.looks ? pace : -pace)))
      // It has noticed that somebody uses its eyes.
      if (it.looks && it.since - dt < 3.4 && it.since >= 3.4) w.noise('glass-chime', h.x, h.y - 40)
    },
    near(it, b, w, t) {
      if (!it.open) return
      const wide = R(r + (large - r) * it.open)
      // It opens beside her, so that nothing stands in front of it.
      const [x, y] = [R(it.x) - R(86 * it.open), R(it.y) - up - R(26 * it.open)]
      const curious = Math.max(0, Math.min(1, (it.since - 3.4) / 0.8))
      const seen = w.reduced ? Math.round(curious) : curious * curious * (3 - 2 * curious)
      smallView(b, { land: it.land, w, snail: small(it.land) }, x, y, wide, t, it.looks ? seen : 0)
      frame(b, x, y, wide)
      emit(b.ctx, x, y, wide + 24, 0x8ea3bd, 0.3)
    },
  },
}

export const things = [
  at(
    150,
    26,
    outline({ id: 'window', lines: [circle], ring: [0, -up + 3], becomes, sets: 'window', free: true }),
  ),
  at(150, 26, pane),
]
