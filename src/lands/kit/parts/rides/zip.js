import * as art from './art.js'
import { ride } from '../../ride.js'
import { ink, red, peach, cream } from '../../../../art/brush.js'
import { wood, brass } from './art.js'
import { sway, cable } from './ropeway.js'
import { prompts } from '../../../words.js'

const R = Math.round

const grip = 50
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
  near(it, b) {
    const x = R(it.x - it.dx)
    const y = R(it.y) - grip
    art.wheel(b, x, y - 3, 4, it.travel / 4, brass, 4)
    const u = R(x + it.dx * 0.2)
    b.d(ink, u - 1, y, 4, 8)
    b.d(brass.face, u, y, 2, 7)
    for (let i = 0; i < 12; i++)
      for (const side of [-1, 1]) {
        const v = y + 7 + R(i * 0.42)
        b.d(ink, u + side * i, v - 1, 2, 4)
        b.d(i < 9 ? brass.light : brass.face, u + side * i, v, 2, 1)
        b.d(brass.dark, u + side * i, v + 1, 2, 1)
      }
    b.d(ink, u - 12, y + 12, 25, 3)
    b.d(brass.face, u - 11, y + 13, 23, 1)
  },
})
