import { ink } from '../../../art/brush.js'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'

// Whatever falls off the end of the line lands here and is thrown back up, higher than the boards beside it.
const kind = {
  always: true,
  layer: 2,
  start(it) {
    it.sag = 0
    it.at = it.x
    it.held = 0
    it.toss = 0
  },
  box: (it) => ({
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: it.y,
    bottom: it.y + 4,
    ledge: true,
  }),
  push(it, w, h, input) {
    if (h.ground !== it) {
      it.held = 0
      // Without a hand on the keys she would come down where she went up, again and again.
      const free = !h.ground && !h.hold && !h.ride && !input.left && !input.right
      it.toss = free && h.x < it.to ? it.toss : 0
      if (it.toss) h.vx = it.toss
      return
    }
    it.at = h.x
    if (++it.held < 14) return
    it.held = 0
    it.sag = 1
    h.vy = -Math.sqrt(2 * defaultMovement.gravity * it.rows * 16)
    // Towards the train, and only as far as its boards.
    h.vx = it.toss = Math.max(-130, Math.min(130, (it.to - h.x) * 1.1))
    h.flung = true
    h.ground = null
    h.coyote = h.buffer = 0
    w.call('creak', h.x, it.y, it, 180)
    w.puff({ x: h.x, y: it.y, wide: 20, vy: -20, count: 5, colors: ['#e8c99a', '#a9706a'] })
  },
  step(it, w, dt) {
    it.sag = Math.max(0, it.sag - dt * 2)
  },
  paint(it, b, w, t) {
    const { d, line } = b
    const [left, right] = [it.x - it.w / 2, it.x + it.w / 2]
    const deep = it.held ? 14 : 5 + (w.reduced ? 0 : Math.round(6 * it.sag * Math.cos(t * 16)))
    // The two irons that hold it out, and what they are bolted to.
    for (const [a, z] of it.irons) {
      line(ink, a, it.y - 1, z, it.y + 22, 5)
      line('#6d3945', a + 1, it.y, z + 1, it.y + 23, 3)
      line('#ed965b', a + 1, it.y, z + 1, it.y + 23, 1)
    }
    const low = (x) => {
      const u = (x - left) / (right - left)
      const near = Math.max(0, 1 - Math.abs(x - it.at) / 60)
      return it.y + Math.round(16 * u * (1 - u) + (it.held || it.sag ? deep * near : 0))
    }
    for (let x = left; x < right; x += 1) {
      const y = low(x)
      d(ink, x, y - 1, 1, 4)
      d('#e8c99a', x, y, 1, 1)
      d('#a9706a', x, y + 1, 1, 1)
      // Meshes hang below the edge rope.
      const mesh = (((x - left) % 12) + 12) % 12
      for (const v of [mesh, 12 - mesh, 12 + mesh]) if (v < 22) d('#a9706a', x, y + 3 + v, 1, 1)
    }
    for (const x of [left, right]) {
      b.disk(ink, x, it.y + 1, 4)
      b.disk('#ed965b', x, it.y, 2)
    }
  },
}

/** Stretched `cols` squares wide around its square; it throws her `rows` squares up, towards world x `to`. */
export const net = ({ cols, rows, to, irons = [], ...more }) => ({
  kind,
  w: cols * 16,
  h: 24,
  rows,
  to,
  irons,
  free: true,
  ...more,
})
