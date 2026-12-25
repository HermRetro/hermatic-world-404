import { wet } from '../look/rain.js'

// Nothing falls while she stands. Once in the whole game, when she has stood in the hanging rain long enough to be
// sure of it, one drop does.
const R = Math.round
const patience = 12
const lasts = 0.8
const high = 150

const kind = {
  always: true,
  layer: 6,
  start: (it) => ((it.stood = 0), (it.since = null)),
  step(it, w, dt) {
    const h = w.hero
    if (it.since !== null) {
      const age = w.time - it.since
      if (age > lasts && !it.rang) {
        it.rang = true
        w.noise('plip', it.x, it.y)
      }
      return
    }
    if (w.kept(it)) return
    const stands = it.land.state.goes === 0 && !h.sit && h.ground && wet(it.land, w)
    it.stood = stands ? it.stood + dt : 0
    if (it.stood < patience) return
    w.keep(it)
    Object.assign(it, { since: w.time, x: R(h.x + h.dir * 26), y: R(h.y), rang: false })
  },
  near(it, b, w) {
    if (it.since === null) return
    const age = w.time - it.since
    if (age > lasts + 1.6) return
    if (age < lasts)
      return b.d(
        '#fff3bb',
        it.x,
        w.reduced ? it.y - 60 : R(it.y - high * (1 - (age / lasts) ** 2)),
        1,
        5,
      )
    // And a small ring in the ground.
    const u = w.reduced ? 7 : 2 + R(9 * (age - lasts))
    b.ctx.save()
    b.ctx.globalAlpha = Math.max(0, 1 - (age - lasts) / 1.6)
    for (const s of [-1, 1]) b.d('#fff3bb', it.x + s * u - (s < 0 ? 2 : 0), it.y - 1, 3, 1)
    b.ctx.restore()
  },
}

export const oneDrop = () => ({ kind, id: 'one-drop', x: 0, y: 0, free: true })
