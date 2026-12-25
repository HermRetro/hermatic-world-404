import { byTip, holds, paints } from '../look/makers.js'

// Behind everything on the old page there is a hand. It comes down once in every look, does one small thing, and is
// gone. It never comes where she stands, and nobody has ever seen a face.
const R = Math.round
const [down, stays, up] = [1.3, 3.4, 4.7]
const aside = 30
const ease = (v) => v * v * (3 - 2 * v)

const kind = {
  always: true,
  layer: -3,
  start(it) {
    it.since = null
    it.was = false
  },
  step(it, w) {
    const h = w.hero
    const looks = !!h.old && it.land.id === w.landOf(h.x, h.y - 8)?.id
    if (looks && !it.was) {
      it.since = w.time + 0.8
      const way = h.dir || 1
      it.x = R(h.x) + way * aside
      it.y = R(h.y) - 12
      w.noise('cloth', it.x, it.y, { volume: 0.4, pitch: 0.7 })
    }
    it.was = looks
  },
  paint(it, b, w) {
    const age = it.since === null ? -1 : w.time - it.since
    if (age < 0 || age > up) return
    const away = age < down ? 1 - ease(age / down) : age > stays ? ease((age - stays) / (up - stays)) : 0
    const dab = away || w.reduced ? 0 : R(5 * Math.sin(age * 6))
    const art = age > 2.4 ? holds : paints
    art(b.ctx, ...byTip(it.x + dab + 40 * away, it.y - 190 * away))
  },
}

export const makersHand = (options) => ({ kind, era: 'then', w: 20, h: 60, x: 0, y: 0, free: true, ...options }) // prettier-ignore
