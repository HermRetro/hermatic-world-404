import { reaches } from '../../kit/parts/instruments/flow.js'

// Two drawings that share a line go firm together as soon as one pot would hold in both: their lines get twice as
// strong, and one glint after the other runs up along them. At any other time each is a drawing for itself.
const white = '#ffffff'

const kind = {
  always: true,
  layer: 0,
  start(it) {
    it.firm = false
    it.at = -9
  },
  step(it, w) {
    if (w.ticks % 12) return
    it.pair ??= it.names.map((name) => it.land.things.find((one) => one.name === name))
    const [one, two] = it.pair
    const { all, leak } = reaches(one, w)
    const firm = !leak && all.includes(two) && !one.real && !two.real && !one.turn && !two.turn
    if (firm && !it.firm) {
      it.at = w.time
      w.noise('line-twang', it.x, it.y - 60)
    }
    it.firm = firm
  },
  paint(it, b, w) {
    if (!it.firm) return
    const age = w.time - it.at
    const top = Math.min(...it.pair.map((one) => one.home.y + one.bounds.top))
    const foot = it.y
    const climbed = w.reduced ? 1 : Math.min(1, age / 0.8)
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    ctx.rect(it.x - 400, foot - (foot - top) * climbed, 800, (foot - top) * climbed + 8)
    ctx.clip()
    for (const one of it.pair) one.empty(ctx, one.home.x + 1, one.home.y + 1)
    ctx.restore()
    if (w.reduced) return
    const u = (age * 0.4) % 1
    for (const x of it.walls) b.d(white, x - 1, Math.round(foot - (foot - top) * u), 3, 9)
  },
}

/** `names` of the two outlines, `walls` where their upright lines are, in pixels of the world. */
export const firm = (options) => ({ kind, w: 16, h: 16, free: true, ...options })
