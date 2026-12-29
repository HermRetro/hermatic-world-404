import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { square } from '../../kit/parts/squares/square.js'

// A block of ice on the high shelf, with something black and white in it. It thaws in her hands.
const lasts = 1.7
const R = Math.round

const kind = {
  layer: 1,
  touchedBy: { fork(it,w) {
    it.ringing=true
    it.held=true
    w.call('ice',it.x,it.y-12,it,100)
  } },
  acceptsTool:(it)=>!it.held&&it.t<lasts,
  reach: 14,
  start(it, w) {
    it.t = w.kept(it) ? lasts : 0
    it.held = it.ringing = false
  },
  prompt: (it) => (it.t >= lasts || it.held ? null : 'Take'),
  use(it, w) {
    it.held = true
    w.noise('ice', it.x, it.y - 10)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.held) return
    const h = w.hero
    // She holds it as long as she stays there; the rest of it waits for her.
    if (!it.ringing && (Math.abs(h.x - it.x) > 26 || Math.abs(h.y - it.y) > 30)) return void (it.held = false)
    const before = Math.floor(it.t / 0.22)
    it.t += dt
    if (Math.floor(it.t / 0.22) !== before)
      w.puff({
        x: it.x,
        y: it.y - 6,
        vy: 30,
        spread: 22,
        count: 2,
        colors: ['#a9d3d8', '#f0f6ee'],
        speed: 14,
      })
    if (it.t < lasts) return
    it.held = false
    w.noise('drip', it.x, it.y)
    done(w, it, { y: it.y - 12 })
  },
  light: (it) => (it.t < lasts ? { x: it.x, y: it.y - 14, radius: 44 } : null),
  paint(it, { d, ctx }) {
    const k = Math.min(1, it.t / lasts)
    const [x, y] = [R(it.x), R(it.y)]
    const wide = R(14 + 14 * k)
    d('#7fb6c6', x - wide, y - 1, 2 * wide, 1)
    if (k === 1) return
    const before = ctx.globalAlpha
    const [half, high] = [R(15 - 6 * k), R(28 - 13 * k)]
    d(ink, x - half - 1, y - high - 1, 2 * half + 2, 1)
    for (const u of [-half - 1, half]) d(ink, x + u, y - high, 1, high)
    ctx.globalAlpha = before * (0.5 - 0.25 * k)
    d('#7fb6c6', x - half, y - high, 2 * half, high)
    ctx.globalAlpha = before
    d('#f0f6ee', x - half, y - high, 2 * half, 2)
    d('#f0f6ee', x - half, y - high, 2, high - 2)
    d('#f0f6ee', x + half - 6, y - high + 5, 2, R(high * 0.4))
    d('#a9d3d8', x + half - 2, y - high + 2, 2, high - 3)
  },
}

/** The block and what is in it. `sets` is kept once it has thawed. */
export const thawing = ({ sets }) => [
  { kind, id: 'ice-block', sets, era: 'now', w: 30, h: 28, dx: 8 },
  square({
    art: 'sleeper-2',
    era: 'now',
    trust: sets,
    tame: true,
    place(w, it) {
      // In the ice it cannot run away, and afterwards it does not want to.
      Object.assign(it, { mode: 'wait', hidden: false, cover: null })
      return [it.homeX + 8, it.homeY - (w.on(it.land, sets) ? 0 : 6)]
    },
  }),
]
