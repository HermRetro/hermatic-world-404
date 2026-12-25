import * as art from './art.js'
import { ride } from './ride.js'
import { ink, red, peach, cream } from '../../../../art/brush.js'
import { wood, brass } from './art.js'
import { sway, cable } from './ropeway.js'
import { prompts } from '../../../words.js'

const R = Math.round

const grip = 50
// Where her hands are when she hangs from it.
const bar = 17
/**
 * A big coat hanger on a slanting rope. Down it is quick, up it goes hand over hand. Jump lets go anywhere.
 * Options: `to`, `sag`, `from`, `far`, `when`, `halfway`, `sets`. The rope runs 50 pixels above the points.
 */
export const zip = ride({
  w: 24,
  h: 46,
  word: prompts.grab,
  call: prompts.tug,
  ring: 'creak',
  stance: 'hang',
  seat: { y: 0 },
  sag: 12,
  pull: 1.3,
  brisk: 0.95,
  bore: { w: 44, h: 66 },
  run: 'pulley',
  stride: 30,
  step: (it, w, dt) => sway(it, w, dt, 40),
  track: (b, it, from, to) => cable(b, it, from, to, grip),
  post(b, end, it, w) {
    const out = (end.which ? 1 : -1) * (Math.sign(it.ends[1].x - it.ends[0].x) || 1)
    const u = end.x + out * 34
    art.beam(b, u, end.y - grip - 8, end.y + 4, 7)
    b.line(ink, u + out * 3, end.y - grip + 14, u + out * 15, end.y + 2, 4)
    b.line(wood.face, u + out * 3, end.y - grip + 14, u + out * 15, end.y + 2, 2)
    b.d(ink, u - 5, end.y - grip - 10, 11, 4)
    b.d(peach, u - 4, end.y - grip - 9, 9, 1)
    // The end of the rope is wound around it, with red wool where it chafed.
    for (let i = 0; i < 4; i++) b.d(i === 2 ? red : '#d48a59', u - 4, end.y - grip - 2 + i * 3, 9, 2)
    const since = w.time - (end.rung ?? -9)
    if (since < 0.6) b.d(cream, u - 6, end.y - grip - 14, 13, 1)
  },
  // The hanger is behind her head, only its bar lies before her chin with her hands on it.
  paint(it, b) {
    const [x, y] = [R(it.x - it.dx), R(it.y) - grip]
    const [u, v] = [R(it.x), R(it.y) - bar]
    art.wheel(b, x, y - 3, 4, it.travel / 4, brass, 4)
    b.line(ink, x - 1, y, u - 1, y + 9, 4)
    b.line(brass.face, x, y, u, y + 9, 2)
    for (const side of [-1, 1]) {
      b.line(ink, u - 1, y + 8, u + side * 12 - 1, v - 1, 4)
      b.line(side < 0 ? brass.light : brass.face, u, y + 9, u + side * 12, v, 2)
    }
  },
  near(it, b) {
    const [u, v] = [R(it.x), R(it.y) - bar]
    b.d(ink, u - 14, v - 1, 29, 4)
    b.d(brass.face, u - 13, v, 27, 2)
    b.d(brass.light, u - 13, v, 27, 1)
    if (it.trip?.phase !== 'go') return
    for (const side of [-8, 6]) {
      b.d(ink, u + side - 1, v - 2, 5, 5)
      b.d('#ffffff', u + side, v - 1, 3, 3)
    }
  },
})
