import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { span } from '../../kit/parts/machinery.js'

const R = Math.round
const board = 10
const tones = ['#6d3945', '#9f514b', '#7f434a']

const fenceKind = {
  layer: -1,
  start(it, w) {
    it.gone = w.meets(it) ? 1 : 0
    it.solid = !it.gone
  },
  box: (it) =>
    it.solid ? { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y } : null,
  step(it, w, dt) {
    if (!w.meets(it) || it.gone === 1) return
    if (!it.gone) w.call('creak', it.x, it.y, it, 200)
    // It is laid down plank by plank, towards the nothing: the way over is made of it.
    it.solid = false
    it.gone = Math.min(1, it.gone + dt / 1.6)
    if (it.gone === 1) w.call('thud', it.x, it.y, it, 200)
  },
  paint(it, b) {
    if (it.gone === 1) return
    const left = R(it.x - it.w / 2)
    const top = R(it.y - it.h)
    for (const y of [top + 26, R(it.y) - 40]) {
      b.d(ink, left, y - 1, it.w, 8)
      b.d('#41234b', left, y, it.w, 6)
    }
    for (let n = 0; n * board < it.w - 4; n++) {
      if (it.gone * 4 > n) continue
      const x = left + n * board
      const rag = [0, 9, 3, 6][n % 4]
      b.d(ink, x, top + rag - 1, board, it.h - rag + 1)
      b.d(tones[n % 3], x + 1, top + rag, board - 2, it.h - rag)
      b.d('#c57351', x + 1, top + rag, 1, it.h - rag)
      b.d('#ffcc87', x + 1, top + rag, board - 2, 1)
      for (let y = top + rag + 11 + n * 7; y < it.y - 8; y += 37)
        b.d('#41234b', x + 3 + (n % 3), y, 1, 14)
      for (const y of [top + 28, it.y - 38]) b.d('#ffcc87', x + 4, y, 2, 2)
    }
    // The knothole that one looks through.
    const y = R(it.y) - 10 * size - 6
    b.disk('#41234b', left + 16, y, 6, 7)
    b.disk('#0e1530', left + 16, y, 4, 5)
    b.d('#dfe3da', left + 13, y + 1, 7, 1)
  },
}

/** Planks on end across a way, as high as a house. They are laid down for good once `when` is on. */
export const fence = ({ wide = 2, tall = 16, ...more }) => ({
  kind: fenceKind,
  h: tall * size,
  ...more,
  ...span(wide, more),
})
