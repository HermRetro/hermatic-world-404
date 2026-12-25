import { halo, once } from '../../kit/behind/marks.js'
import { sound } from '../../kit/behind/stage.js'

// Twelve lamps in a ring as large as a hill. They go on and off, round and round, as if something were about to
// begin. For somebody who sits and waits long enough it does: the round is completed, all of them burn, and
// everything that is falling stands still for a second. Then on.
const R = Math.round
const many = 12
const r = 118
const [wait, still] = [10, 1.6]
const place = (n) => {
  const a = (n / many) * 2 * Math.PI - Math.PI / 2
  return [R(r * Math.cos(a)), R(r * Math.sin(a))]
}

const ring = once(2 * r + 40, 2 * r + 190, (b) => {
  const mid = r + 20
  // It stands on a mast with two stays, like the wheel of a fair whose carriages have gone.
  b.d('#4a4a7c', mid - 4, mid + r, 8, 180)
  b.d('#7c6f9c', mid - 4, mid + r, 1, 180)
  b.line('#4a4a7c', mid - 3, mid + r + 20, mid - 62, mid + r + 170, 4)
  b.line('#4a4a7c', mid, mid + r + 20, mid + 62, mid + r + 170, 4)
  for (let n = 0; n < 720; n++) {
    const a = (n / 360) * Math.PI
    b.d('#55528a', mid + r * Math.cos(a) - 1, mid + r * Math.sin(a) - 1, 3, 3)
    if (a > Math.PI && a < 1.8 * Math.PI)
      b.d('#8d7ba6', mid + r * Math.cos(a) - 1, mid + r * Math.sin(a) - 1)
  }
  for (let n = 0; n < many; n++) {
    const [x, y] = place(n)
    b.disk('#3e4071', mid + x, mid + y, 9)
    b.disk('#6a5f92', mid + x, mid + y, 7)
    b.disk('#8d7ba6', mid + x - 1, mid + y - 2, 4)
  }
})

export const lamps = (more) => ({
  act: {
    name: 'lamps',
    start: (it) => (it.round = it.full = it.sat = 0),
    // Without motion they are all dim, and all bright for whoever waits.
    hold(it, w, dt) {
      it.sat = w.quiet >= 1 ? it.sat + dt : 0
      it.full = it.sat > wait ? 1 : 0
      it.round = -1
    },
    step(it, w, dt) {
      if (it.full > 0) {
        it.full = Math.max(0, it.full - dt / (still + 1.4))
        return
      }
      if (it.round < 0) it.round = 0
      it.round += dt * 2.4
      const sat = it.near && w.quiet >= 1 ? it.sat + dt : 0
      if (it.sat <= wait && sat > wait) {
        it.full = 1
        it.land.state.held = w.time + still
        sound(it, w, 'glass-note', { volume: 0.8, note: 7 })
      }
      it.sat = sat
    },
    paint(it, b) {
      const [x, y] = [R(it.x), R(it.y)]
      const image = ring()
      b.ctx.drawImage(image, x - r - 20, y - r - 20)
      const now = Math.floor(it.round) % many
      for (let n = 0; n < many; n++) {
        const [u, v] = place(n)
        // The one that has just come on is brightest, the last ones are going out.
        const late = (now - n + many) % many
        const glow = it.full > 0 ? 1 : it.round < 0 ? 0.15 : ([1, 0.6, 0.3][late] ?? 0)
        if (!glow) continue
        if (glow > 0.5) halo(b.ctx, x + u, y + v, 20, '#ffd9a0')
        b.disk(glow > 0.5 ? '#f3c9a0' : '#b08fa8', x + u, y + v, glow > 0.5 ? 6 : 5)
        if (glow > 0.5) b.disk('#fff3bb', x + u, y + v, 3)
      }
    },
  },
  ...more,
})
