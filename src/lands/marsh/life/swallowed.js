import { emit } from '../../../lighting/lights.js'
import { dusky } from '../parts/sight.js'

// On most evenings a firefly comes too near to the smallest of the gentlemen. He is lit from inside for a while
// and hopes that nobody sees it.
const R = Math.round
const every = 64
const lasts = 24
const caught = 7

const kind = {
  layer: 4,
  start: (it) => Object.assign(it, { clock: 18, who: null }),
  step(it, w, dt) {
    it.who ??= it.land.things.find((one) => one.name === 'small')
    const { who } = it
    who.glow = Math.max(0, (who.glow ?? 0) - dt / lasts)
    // It only comes by night and while nobody sings.
    if (!dusky(it.land, w) || w.on(it.land, 'low'))
      return void (it.clock = Math.min(it.clock, every - 20))
    it.clock += dt
    if (it.clock < every) return
    if (who.puff > 0.1 && it.clock < every + 0.1) return void (it.clock = every)
    if (it.clock < every + caught) return
    it.clock = 0
    who.glow = 1
    w.noise('lick', who.x, who.y - 4)
  },
  paint(it, b, w, t) {
    const u = (it.clock - every) / caught
    if (!it.who || u < 0) return
    const { x, y } = placeOf(it, u, w.reduced ? 0 : t)
    if (u > 0.97) b.line('#c57351', it.who.x + it.who.dir * 5, it.who.y - 6, x, y, 1)
    b.d('#6d6262', x - 1, y - 1, 3, 2)
    b.d('#fff3bb', x - 1, y + 1, 3, 2)
    emit(b.ctx, x, y + 1, 30, '#ffcc87', 1)
  },
}

/** Round and round, a little lower with every turn, and then before his mouth. */
function placeOf({ who }, u, t) {
  const far = (1 - u) ** 0.7
  const x = who.x + who.dir * (13 + far * 30 * Math.cos(t * 1.7)) + far * 10
  return { x: R(x), y: R(who.y - 7 - far * 46 + far * 7 * Math.sin(t * 2.3)) }
}

export const swallowed = { id: 'swallowed', kind, square: [312, 26], free: true, w: 40, h: 40 }
