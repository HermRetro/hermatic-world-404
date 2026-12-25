import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { outline } from '../../kit/parts/instruments/outline.js'
import { smallView } from '../look/small-view.js'

// The outline of a round window in the timber wall under the hill, where there can be nothing outside but
// earth. Filled with ink it is a window, and what one sees through it is not the hill. It is what the small
// one sees.
const R = Math.round
const [up, r, large] = [26, 13, 58]
const ink = '#11172f'
const [dark, wood, lit] = ['#41234b', '#8a5f68', '#b28a80']
const small = (land) => (land.state.small ??= land.things.find((one) => one.name === 'snail'))

const circle = Array.from({ length: 29 }, (_, n) => {
  const a = (n / 28) * 2 * Math.PI
  return [R(r * Math.sin(a)), R(-up - r * Math.cos(a))]
})

function frame(b, x, y, wide) {
  for (let v = -wide - 3; v <= wide + 3; v++) {
    const [outer, inner] = [wide + 3, wide].map((one) => R(Math.sqrt(Math.max(0, one * one - v * v))))
    for (const side of [-1, 1]) {
      const long = Math.max(1, outer - (Math.abs(v) > wide ? 0 : inner))
      const left = side < 0 ? x - outer : x + outer - long + 1
      b.d(ink, left, y + v, long + (Math.abs(v) > wide ? outer * 2 + 1 : 0), 1)
      if (long > 2) b.d(side < 0 ? lit : wood, left + 1, y + v, long - 2, 1)
    }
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
      const [x, y] = [R(it.x) - R(30 * it.open), R(it.y) - up - R(34 * it.open)]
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
