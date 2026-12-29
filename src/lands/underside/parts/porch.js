import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { write } from '../../kit/text/write.js'
import { size } from '../../kit/tiles.js'
import { prints } from '../texts.js'

// A front door in the underside of a floor. Seen from below, by whoever stands on her head there, it is a
// porch with a step, a fanlight and a lamp; seen from above it is boards with a rug on them.
const R = Math.round
const wood = ['#1f1230', '#41234b', '#7a3357', '#b34a5f', '#ffb29a']

// Whoever reads it stands on her head.
function mat(b, x, y) {
  const { ctx } = b
  ctx.save()
  ctx.translate(0, 2 * y + 5)
  ctx.scale(1, -1)
  write(b, prints.mat, x, y, { font: 'small', align: 'center', color: '#fff3bb' })
  ctx.restore()
}

const kind = {
  always: true,
  layer: 2,
  start(it, w) {
    it.open = w.meets(it) ? 1 : 0
  },
  box: (it) =>
    it.open > 0.3
      ? null
      : { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y },
  step(it, w, dt) {
    const goal = w.meets(it) ? 1 : 0
    it.open += Math.max(-dt * 3, Math.min(dt * 3, goal - it.open))
  },
  light: (it) => ({ x: it.x, y: it.y - 8, radius: 50 }),
  paint(it, b) {
    const [left, top, foot] = [R(it.x - it.w / 2), R(it.y - it.h), R(it.y)]
    b.d(ink, left, top, it.w, it.h)
    b.d(wood[1], left + 1, top + 8, it.w - 2, it.h - 9)
    if (it.open < 0.5) {
      // The leaf lies with its head up in the slab: letter box, knob and panels hang the way she does.
      const [u, wide] = [left + 11, 26]
      b.d(wood[0], u - 2, top + 8, wide + 4, it.h - 8)
      b.d(wood[2], u, top + 10, wide, it.h - 12)
      b.d(wood[3], u, top + 10, 2, it.h - 12)
      for (const [x, y, w, h] of [
        [4, 34, 7, 16],
        [15, 34, 7, 16],
      ])
        b.d(wood[1], u + x, top + y, w, h)
      b.d('#ffcc87', u + 5, top + 29, 16, 2)
      b.d('#ffcc87', u + 21, foot - 20, 3, 3)
      // Ren's kitchen listens one pane at a time. Half-lit means he
      // heard her, a warm pane means he's ready for another knock.
      const { rings = 0, listens = 0 } = it.open ? { rings: 3, listens: 3 } : it.land.state
      for (let v = 0; v < 12; v++) {
        const half = R(Math.sqrt(144 - v * v))
        for (let n = -half; n <= half; n++) {
          const pane = n < -4 ? 1 : n > 4 ? 3 : 2
          const color = pane > rings ? '#a85c50' : pane > listens ? '#ffcc87' : '#fff3bb'
          b.d(color, u + 13 + n, top + 26 - v, 1, 1)
        }
      }
      for (const x of [9, 17]) b.d(wood[1], u + x, top + 14, 1, 13)
      // From above nothing but boards.
      b.d(ink, left, top, it.w, 8)
      b.d(wood[2], left, top, it.w, 7)
      b.d('#ffe2b0', left, top, it.w, 1)
      b.d('#53b9a4', left + 4, top - 2, it.w - 8, 3)
      b.d('#a0e3c8', left + 4, top - 2, it.w - 8, 1)
    } else {
      b.d('#53b9a4', left - 3, top + 1, 4, 26)
      b.d(wood[2], left + it.w - 5, top + 4, 5, it.h - 6)
      b.d(wood[3], left + it.w - 5, top + 4, 1, it.h - 6)
    }
    if (it.open < 0.5) {
      // One mat, one word. From this side it is WOW, and from his it would be the other one.
      b.d(ink, left + 11, foot - 2, 26, 9)
      b.d('#1b6670', left + 12, foot - 1, 24, 7)
      b.d('#a0e3c8', left + 12, foot + 5, 24, 1)
      mat(b, left + 24, foot)
    }
    // The lamp beside it burns upwards, which is to say away from its own floor.
    const x = left - 5
    b.d(ink, x - 1, foot, 3, 9)
    b.d(ink, x - 4, foot + 8, 9, 11)
    b.d('#ffcc87', x - 3, foot + 9, 7, 8)
    b.d('#fff3bb', x - 1, foot + 11, 3, 4)
    emit(b.ctx, x, foot + 13, 70)
  },
}

/** `col`, `row` is its left upper square; three wide and four deep, as the floor it is cut into. */
export const porch = ({ land, col, row, ...more }) => ({
  id: 'porch',
  kind,
  x: land.at[0] + (col + 1.5) * size,
  y: land.at[1] + (row + 4) * size,
  w: 3 * size,
  h: 4 * size,
  ...more,
})
