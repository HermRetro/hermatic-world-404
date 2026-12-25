import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

// Everything Ren owns: a stool, a kettle on its cooker, a plant that is tied to a stick because it would rather
// grow towards his floor, and the line on the wall where he has measured the pillar.
const brass = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const wood = ['#41234b', '#7a3357', '#b34a5f']
const leaf = ['#93405a', '#e0706a', '#ffb29a']

const drawings = {
  stool: still(20, 14, ({ d }) => {
    d(ink, 1, 2, 18, 4)
    d('#4a9392', 2, 3, 16, 2)
    d('#8cc7b0', 2, 3, 16, 1)
    for (let v = 0; v < 8; v++) {
      d(ink, 3 + v, 6 + v, 3, 1)
      d(ink, 14 - v, 6 + v, 3, 1)
      d(wood[2], 4 + v, 6 + v)
      d(wood[2], 15 - v, 6 + v)
    }
  }),
  kettle: still(26, 26, ({ d }) => {
    d(ink, 5, 18, 16, 8)
    d(wood[0], 6, 19, 14, 7)
    d(brass[1], 6, 19, 14, 1)
    d(brass[3], 11, 22, 4, 2)
    d(ink, 6, 6, 14, 12)
    d(ink, 20, 8, 5, 4)
    d(brass[1], 7, 7, 12, 10)
    d(brass[2], 7, 8, 4, 8)
    d(brass[3], 8, 8, 1, 6)
    d(brass[0], 17, 8, 2, 9)
    d(brass[2], 20, 9, 4, 2)
    d(ink, 7, 1, 12, 2)
    d(ink, 6, 2, 2, 5)
    d(ink, 18, 2, 2, 5)
    // The dent where he caught it.
    d(brass[0], 12, 13, 3, 2)
  }),
  plant: still(22, 40, ({ d }) => {
    d(ink, 4, 29, 14, 11)
    d(brass[1], 5, 30, 12, 9)
    d(brass[2], 5, 30, 3, 9)
    d(brass[3], 4, 29, 14, 2)
    d(ink, 15, 4, 2, 26)
    d(wood[2], 15, 4, 1, 26)
    // Up as far as the string, and down again.
    for (let v = 0; v < 24; v++) d(leaf[0], 11 + (v < 16 ? 1 : 0), 6 + v, 2, 1)
    for (let u = 0; u < 7; u++) d(leaf[0], 10 - u, 5 + ((u * u) >> 2), 2, 2)
    for (const [x, y] of [
      [5, 11],
      [2, 15],
      [6, 17],
      [8, 24],
    ]) {
      d(leaf[1], x, y, 5, 3)
      d(leaf[2], x, y, 3, 1)
    }
    d('#fff3bb', 11, 12, 6, 2)
  }),
}

const kind = {
  layer: -1,
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    it.draw(b.ctx, it.x, it.y)
    if (it.steams) {
      emit(b.ctx, it.x, it.y - 3, 22, 0xffb07a, 0.7)
      for (let n = 0; n < 3; n++) {
        const u = w.reduced ? (n + 0.5) / 3 : (t * 0.4 + n / 3) % 1
        b.d(
          u > 0.6 ? '#8cc7b0' : '#dfe8c4',
          it.x + 12 + 2 * Math.sin(u * 7),
          it.y - 18 - 16 * u,
          u > 0.6 ? 1 : 2,
          2,
        )
      }
    }
  },
}

const sizes = { stool: [20, 14], kettle: [26, 26], plant: [22, 40] }
/** One of his things, wherever it stands: 'stool', 'kettle' or 'plant'. */
export const belonging = (name, more = {}) => ({
  kind,
  draw: drawings[name],
  steams: name === 'kettle',
  w: sizes[name][0],
  h: sizes[name][1],
  ...more,
})
