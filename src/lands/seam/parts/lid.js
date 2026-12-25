import { hatch } from '../../kit/parts/gates/hatch.js'

// Lids that give way to her, each to one side or to both. They shut again by themselves, so that a lid stays a
// lid; whoever is below one can always push it up, unless it says otherwise.
const plain = hatch()
const reach = 44
const long = 1.4

const over = (it, h) => Math.abs(h.x - it.x) < it.w / 2 + 6
const below = (it, h) => over(it, h) && h.y > it.y && h.y - reach < it.y
const upon = (it, h) => over(it, h) && Math.abs(h.y - (it.y - it.h)) < 3

const kind = {
  ...plain.kind,
  reach: 20,
  start(it, w) {
    it.until = -9
    // It only ever moves because of her. When it shuts behind her she is falling out of the sea, and the picture
    // has to stay with her.
    it.shown = true
    plain.kind.start(it, w)
  },
  step(it, w, dt) {
    const h = w.hero
    // Who comes down on it has asked for it; so has whoever walks onto a weak one.
    if (upon(it, h) && (it.weak || it.fell > 150)) it.until = w.time + long
    if (it.up !== false && below(it, h)) it.until = w.time + long
    it.fell = upon(it, h) ? 0 : h.vy
    plain.kind.step(it, w, dt)
  },
  prompt: (it, w) => (it.weak || w.meets(it) ? null : 'Lift'),
  use(it, w) {
    if (it.weak) return null
    it.until = w.time + long
    return 'operate'
  },
}

/**
 * `weak` gives way as soon as she stands on it. `up: false` never opens from below. Its square is the middle one
 * of the floor, or the one left of the middle, and on the map all of them are open.
 */
export const lid = (options) => ({
  ...hatch({ ...options, when: (w, it) => w.time < (it.until ?? -9) }),
  kind,
})
