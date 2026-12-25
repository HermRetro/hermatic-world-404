// Somebody goes up and down the stairs that hang from the roof of the tunnel, on the side that faces down. One sees
// where the carpet gives. When she sits, they come and stand over her.
const R = Math.round
const stride = 13
const pace = 34
const stays = 5
const pause = 18
const size = 16

/** The height of the tread at `x`, and whether there is one. */
const under = (it, x) => it.steps.find(({ left, right }) => x >= left && x < right)?.y

const kind = {
  layer: 1,
  start(it) {
    const { left, top } = it.land
    it.steps = it.treads.map(([from, to, row]) => ({
      left: left + from * size,
      right: left + to * size,
      y: top + row * size,
    }))
    it.from = it.steps[0].left + 8
    it.to = it.steps.at(-1).right - 9
    it.at = it.from
    it.way = 1
    it.rested = it.feet = 0
  },
  step(it, w, dt) {
    if (w.reduced) {
      it.at = Math.floor(w.time / pause) % 2 ? it.from + 40 : it.to - 60
      return
    }
    const h = w.hero
    const sits = w.quiet >= 1 && h.x > it.from - 20 && h.x < it.to + 20
    const goal = sits ? Math.max(it.from, Math.min(it.to, h.x)) : it.way > 0 ? it.to : it.from
    const gap = goal - it.at
    if (Math.abs(gap) < 2) {
      if (!sits && (it.rested += dt) > stays) {
        it.rested = 0
        it.way = -it.way
      }
      return
    }
    it.at += Math.sign(gap) * Math.min(Math.abs(gap), pace * dt)
    const foot = Math.floor(it.at / stride)
    if (foot === it.feet) return
    it.feet = foot
    const y = under(it, it.at)
    w.noise('steps', it.at, y, { volume: 0.35, range: 380 })
    w.puff({
      x: it.at,
      y: y + 2,
      wide: 5,
      count: 2,
      spread: 8,
      vy: 6,
      gravity: 40,
      life: 0.7,
      colors: ['#a9a2c0'],
    })
  },
  paint(it, { d }) {
    // Two feet: the one that stands and the one before it.
    for (const [n, off] of [0, 1].entries()) {
      const x = (Math.floor(it.at / stride) + off * it.way) * stride + 4
      const y = under(it, x)
      if (y === undefined) continue
      const deep = n ? 2 : 3
      d('#3f2742', x - 5, y - 5, 10, deep + 1)
      d('#c98b8b', x - 5, y - 5 + deep + 1, 10, 1)
      d('#fff3d6', x - 5, R(y) - 1, 10, 1)
    }
  },
}

/** `treads` are `[from column, to column, row under it]` from left to right. */
export const unseen = ({ treads, ...more }) => ({ kind, treads, w: 224, h: 40, free: true, ...more })
