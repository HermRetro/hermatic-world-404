import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'

// The wind chart: a roll of paper that goes by under a pencil. The pencil has stood still since a certain Wednesday.
// With the crank that Bram gives her for his letter it draws again, small waves, and every noise nearby is a hill.
const R = Math.round
const [wide, tall] = [44, 22]
const drums = still(66, 52, (b, w, h) => {
  const x = w / 2
  // A stand on three legs.
  for (const u of [-20, 17]) {
    b.d(ink, x + u - 1, h - 26, 5, 26)
    b.d('#6d3945', x + u, h - 25, 3, 24)
  }
  b.d(ink, x - 27, h - 29, 54, 5)
  b.d('#9f514b', x - 26, h - 28, 52, 3)
  b.d('#ffcc87', x - 26, h - 28, 52, 1)
  b.d(ink, x - 20, h - 12, 40, 3)
  for (const u of [-28, 21]) {
    b.d(ink, x + u - 1, h - 52, 9, 24)
    b.d('#c57351', x + u, h - 51, 7, 22)
    b.d('#ffcc87', x + u, h - 51, 2, 22)
    b.d('#6d3945', x + u, h - 46, 7, 1)
    b.d('#6d3945', x + u, h - 35, 7, 1)
  }
})

const kind = {
  layer: -1,
  reach: 12,
  start(it) {
    it.line = Array(wide).fill(0)
    it.roll = it.bump = it.phase = 0
    it.turning = 0
    it.angle = 0
  },
  prompt: (it, w) => (w.on(it.land, 'sent:bram') ? 'Turn' : null),
  use(it, w) {
    it.turning = 1.6
    w.noise('ratchet', it.x, it.y - 20, { soft: true })
    return 'operate'
  },
  hear(it, w, { name }) {
    if (name) it.bump = 1
  },
  step(it, w, dt) {
    if (!w.on(it.land, 'sent:bram')) return
    it.turning = Math.max(0, it.turning - dt)
    it.bump = Math.max(0, it.bump - dt * 1.6)
    const pace = it.turning ? 26 : 3.5
    if (it.turning) it.angle += dt * 7
    it.roll += pace * dt
    while (it.roll >= 1) {
      it.roll--
      it.phase += 0.42
      const wave = Math.sin(it.phase) * 2.2 + Math.sin(it.phase * 0.31) * 1.2
      it.line.push(R(wave - it.bump * 5 * Math.abs(Math.sin(it.phase * 2))))
      it.line.shift()
    }
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const left = x - wide / 2
    const top = y - 50
    b.d(ink, left - 1, top - 1, wide + 2, tall)
    b.d('#ead9b4', left, top, wide, tall - 2)
    for (let v = 4; v < tall - 2; v += 5) b.d('#cfc6b4', left, top + v, wide, 1)
    for (const [n, v] of it.line.entries()) {
      const before = it.line[n - 1] ?? v
      const [from, to] = [Math.min(before, v), Math.max(before, v)]
      b.d('#30546a', left + n, top + 10 + from, 1, Math.max(1, to - from))
    }
    drums(b.ctx, x, y)
    // The pencil on its arm.
    const v = top + 10 + it.line.at(-1)
    b.line(ink, left + wide + 3, v - 11, left + wide - 1, v - 1, 3)
    b.line('#ffcc87', left + wide + 3, v - 11, left + wide, v - 2, 1)
    if (w.on(it.land, 'sent:bram')) crank(b, x + 30, y - 40, it.angle)
  },
}
function crank(b, x, y, angle) {
  const [u, v] = [Math.cos(angle) * 7, Math.sin(angle) * 7]
  b.line(ink, x, y, x + u, y + v, 4)
  b.line('#a9b6cf', x, y, x + u, y + v, 2)
  b.disk(ink, x + u, y + v, 3)
  b.disk('#c57351', x + u, y + v, 2)
  b.disk('#6b7ba6', x, y, 2)
}

export const chart = at(174, 21, { id: 'chart', kind, w: 60, h: 52 })
