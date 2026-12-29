import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'

// The blind of the Fourth Room. It has been down so long that it has to be asked three times.
const R = Math.round
const ink = '#17101c'
const [wide, tall] = [26, 40]
const asked = 3

const cloth = still(wide, tall, ({ d }) => {
  d('#d9c7a0', 0, 0, wide, tall)
  for (let u = 3; u < wide; u += 6) d('#cdb78c', u, 0, 2, tall)
  for (let v = 9; v < tall; v += 13) d('#bda47c', 0, v, wide, 1)
  d('#9f514b', 0, tall - 4, wide, 2)
  d(ink, 0, tall - 1, wide, 1)
})

const kind = {
  // Over the window, and that hangs on the wall.
  layer: -2,
  reach: 8,
  touchedBy:{bobbin:(it,w)=>kind.use(it,w), key:true},
  acceptsTool: (it,w) => !w.carried && it.pulls<asked,
  both: true,
  // The free chair stands beside it. Whoever stands before the chair gets that, whoever stands before the blind this.
  first: () => 3,
  start(it, w) {
    it.pulls = w.kept(it) ? asked : 0
    it.at = -99
    it.up = w.kept(it) ? 1 : 0
  },
  prompt: (it,w) => (it.pulls < asked && w.hero.x>=it.x-6 ? 'Pull' : null),
  use(it, w) {
    it.pulls++
    it.at = w.time
    w.noise('ratchet', it.x, it.y - 30)
    if (it.pulls === asked) done(w, it, { y: it.y - 38 })
    return 'operate'
  },
  step(it, w, dt) {
    const age = w.time - it.at
    // Twice it goes up half way, thinks, and comes down again.
    const goal = it.pulls >= asked ? 1 : age < 0.5 ? 0.25 * it.pulls + 0.15 : 0
    const before = it.up
    it.up += Math.max(-dt * 2.4, Math.min(dt * 1.8, goal - it.up))
    if (before && !it.up) w.noise('clack', it.x, it.y - 10)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y) - 18]
    const shows = R((tall - 5) * (1 - it.up)) + 2
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - wide / 2, y - tall, wide, shows)
    ctx.clip()
    cloth(ctx, x, y - tall + shows)
    ctx.restore()
    b.d(ink, x - wide / 2 - 1, y - tall - 2, wide + 2, 4)
    b.d('#ffcc87', x - wide / 2, y - tall - 1, wide, 1)
    const cord = shows + 8 + (it.pulls < asked ? 0 : 3)
    b.d('#cdb79a', x + 9, y - tall + shows, 1, cord - shows)
    b.d(ink, x + 8, y - tall + cord, 3, 4)
  },
}
export const blind = (options) => ({ kind, w: 26, h: 46, free: true, ...options })
