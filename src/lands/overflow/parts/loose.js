// A board that nobody has nailed down. Something under it knocks now and then.
const ink = '#0e1530'
const R = Math.round
const every = 4.6

const close = (it, h) => Math.abs(h.x - it.x) < 130 && Math.abs(h.y - it.y) < 80

const kind = {
  layer: -1,
  reach: 12,
  touchedBy: { bobbin: true },
  start(it, w) {
    it.up = w.kept(it) ? 1 : 0
    it.jolt = 0
    it.wait = 1.5
  },
  prompt: (it) => (it.up ? null : 'Lift'),
  use(it, w) {
    w.keep(it)
    w.set(it.land, it.sets, true, true)
    w.call('creak', it.x, it.y, it, 120)
    w.puff({ x: it.x, y: it.y, wide: 14, count: 8, spread: 30, vy: -12, colors: ['#c9a08a', '#8f86a8'] })
    return 'operate'
  },
  step(it, w, dt) {
    if (w.kept(it)) return (it.up = Math.min(1, it.up + dt * 5))
    it.jolt = Math.max(0, it.jolt - dt * 5)
    it.wait -= dt
    if (it.wait > 0 || !close(it, w.hero)) return
    // Twice, and again after a while.
    it.twice = !it.twice
    it.wait = it.twice ? 0.3 : every
    it.jolt = 1
    w.call('knock', it.x, it.y - 6, it, 140)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.up) {
      // It stands against the wall, and there is a dark hole in the floor.
      b.d(ink, x - 15, y, 30, 5)
      b.d('#1a1c38', x - 14, y + 1, 28, 6)
      const lean = 1 - it.up
      b.line(ink, x - 17 + 30 * lean, y - 1, x - 24, y - 30 * it.up - 2, 6)
      b.line('#b48f86', x - 16 + 30 * lean, y - 1, x - 23, y - 30 * it.up - 1, 4)
      b.line('#fff3d6', x - 16 + 30 * lean, y - 1, x - 23, y - 30 * it.up - 1, 1)
      return
    }
    const lift = w.reduced ? 0 : R(it.jolt * 3)
    b.d(ink, x - 15, y - 3 - lift, 30, 6)
    b.d('#b48f86', x - 14, y - 2 - lift, 28, 3)
    b.d('#fff3d6', x - 14, y - 2 - lift, 28, 1)
    b.d(ink, x - 15, y + 2, 30, 1)
    b.d(ink, x + 9, y - 1 - lift, 2, 1)
  },
}

/** `sets` is on for good once she has lifted it. */
export const loose = ({ id, sets }) => ({ kind, id, sets, keep: true, w: 30, h: 14 })
