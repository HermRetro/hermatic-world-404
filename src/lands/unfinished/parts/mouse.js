import { ink, peach } from '../../../art/brush.js'

// A mouse in pencil, asleep in a matchbox. Woken it says something and turns over.
const lead = '#c9d4e8'
const kind = {
  layer: 1,
  reach: 12,
  touchedBy: { fork: true },
  start: (it) => Object.assign(it, { woken: -9, dir: 1 }),
  prompt: () => 'Touch',
  use(it, w) {
    it.woken = w.time
    it.dir *= -1
    w.noise('mouse', it.x, it.y)
    return 'operate'
  },
  paint(it, { d, line }, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const awake = w.time - it.woken < 2.2
    const breath = !w.reduced && Math.sin(t * 2) > 0 ? 1 : 0
    const at = (u) => x + u * it.dir
    // Ears, back and nose over the edge of the box, the tail hangs out of it.
    line(lead, at(-8), y - 9, at(-4), y - 13 - breath, 1)
    line(lead, at(-4), y - 13 - breath, at(3), y - 13 - breath, 1)
    line(lead, at(3), y - 13, at(9), y - 9, 1)
    for (const u of [2, 4]) line(lead, at(u), y - 13, at(u + 1), y - 16 - (awake ? 2 : 0), 1)
    d(lead, at(5), y - 11, awake ? 1 : 2, awake ? 2 : 1)
    line(lead, at(-8), y - 9, at(-14), y - 6, 1)
    line(lead, at(-14), y - 6, at(-13), y - 2, 1)
    d(ink, x - 12, y - 9, 24, 9)
    d('#2f649c', x - 11, y - 8, 22, 7)
    d(peach, x - 11, y - 8, 22, 1)
    d('#a45658', x - 11, y - 3, 22, 2)
    d('#dcd9cf', x - 9, y - 7, 8, 3)
  },
}
export const mouse = (options) => ({ kind, w: 24, h: 14, ...options })
