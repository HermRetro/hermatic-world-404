import { cream, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { corner } from '../lattice.js'

// What shows that there is something behind the last wall of the cellar: a rail for barrels that goes in under the
// wall and on, and bottles behind it that ring when it is quiet.
const R = Math.round
const nook = corner[0] + 166 * 16

const rail = still(110, 6, ({ d }) => {
  d(ink, 0, 1, 110, 4)
  d('#4f5a72', 0, 2, 110, 2)
  d('#8da0c0', 0, 2, 110, 1)
  for (let u = 6; u < 110; u += 26) d(ink, u, 0, 4, 6)
})

const kind = {
  always: true,
  layer: -2,
  start(it) {
    it.rang = 0
  },
  step(it, w) {
    const h = w.hero
    if (Math.abs(h.y - it.y) > 70 || Math.abs(h.x - it.x) > 260) return
    if (!w.kept(it)) {
      if (h.x > nook && Math.abs(h.y - it.y) < 40) done(w, it, { x: h.x + 40, y: it.y - 40 })
      // Three bottles, one after the other, far behind the rock.
      else if (w.quiet > 0.9 && w.time - it.rang > 5) {
        it.rang = w.time
        w.noise('glass-chime', nook + 60, it.y - 20, { soft: true })
      }
    }
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    rail(b.ctx, x - 4, y)
    snail(b.d, w, x, y, t)
    // The same for the eye: small rings come out of the rock where the way will be.
    const age = t - it.rang
    if (w.kept(it) || !it.rang || age > 1.6) return
    for (let n = 0; n < 3; n++) {
      if (age < n * 0.35) continue
      const v = y - 20 - n * 6
      b.d(cream, x + 60 - n * 8, v, 1, 5)
      b.d(cream, x + 59 - n * 8, v - 1, 1, 1)
      b.d(cream, x + 59 - n * 8, v + 5, 1, 1)
    }
  },
}
// In the stone, a second snail follows the rail to the hidden door.
// It can retreat into the dark behind a block without holding it shut.
function snail(d, w, x, y, t) {
  const phase = w.reduced ? 0.25 : (t % 22) / 22
  const right = phase < 0.5 ? 1 : -1
  const u = x - 45 + R(84 * (1 - Math.abs(2 * phase - 1)))
  const sharp = w.plane.pageAt(u, y - 12) === 'now'
  const v = y - 4
  d(ink, u - 7, v - 4, 16, 4)
  d('#b7adc4', u - 6, v - 3, 14, 2)
  d(ink, u - 5, v - 12, 10, 10)
  d('#2f7f97', u - 4, v - 11, 8, 8)
  if (!sharp) return
  d('#74b1ad', u - 2, v - 10, 5, 5)
  d('#244961', u - 1, v - 8, 3, 2)
  d('#c5b6b1', u + right * 6, v - 7, 2, 5)
  d(cream, u + right * 7, v - 8, 2, 2)
}

/** The square is that of the thin wall. */
export const contrary = { id: 'contrary-door', kind, w: 16, h: 64, free: true }
