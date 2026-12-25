import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { cream, glass, rose } from './tones.js'

// Somebody lives in the house on the great pine, the way up that is right for him. He looks out, goes along his
// line to the end of it, turns the last piece round to the sun, and goes home again.
const round = 17
const R = Math.round

/** How far along the line he is, from 0 at his door to 1, and which way he looks. */
function walk(u) {
  if (u < 3) return null
  if (u < 5.5) return { at: (u - 3) / 2.5, way: 1 }
  if (u < 8) return { at: 1, way: 1, works: true }
  if (u < 10.5) return { at: 1 - (u - 8) / 2.5, way: -1 }
  return null
}

const kind = {
  layer: -3,
  step(it, w) {
    const h = w.hero
    // Whoever falls past is greeted. He takes off the only hat he has.
    if (Math.hypot(h.x - it.x, h.y - it.y) < 150 && w.time - (it.met ?? -99) > 6) {
      it.met = w.time
      w.call('bird', it.x, it.y, it, 200)
    }
  },
  paint(it, b, w, t) {
    const now = w.reduced ? 6 : t % round
    const greets = w.time - (it.met ?? -99) < 1.4
    const on = greets ? { at: 0.2, way: w.hero.x < it.x ? -1 : 1 } : walk(now)
    const x = R(it.x)
    // At home there is a light on, and it goes on and off as he passes the window.
    if (!on) {
      b.d(now > 13 ? '#ffcc87' : cream, x - 8, it.y - 3, 3, 3)
      return
    }
    const u = x + R(30 * on.at)
    const y = R(it.y) + (w.reduced ? 0 : R(Math.abs(Math.sin(t * 9)) * (on.works || greets ? 0 : 1)))
    const s = on.way
    b.d(ink, u - 4, y - 1, 8, 7)
    b.d(rose[2], u - 3, y, 6, 5)
    b.d(rose[3], u - 3, y + 3, 6, 2)
    b.d(cream, u - 1, y, 3, 2)
    b.d(ink, u + s * 2, y + 1)
    b.d('#ffcc87', u + s * 4, y + 2, 2, 1)
    b.d(ink, u - 1, y + 6, 1, 1)
    b.d(ink, u + 1, y + 6, 1, 1)
    if (greets) b.d(glass[2], u + s * 5, y - 3, 4, 2)
    else b.d(glass[2], u - 2, y - 2, 5, 1)
    if (on.works) b.d(R(now * 2) % 2 ? cream : glass[2], u + s * 5, y + 2, 5, 5)
  },
}

/** `col`, `row` is the square of his door. */
export const washday = ({ land, col, row }) => ({
  id: 'birdhouse',
  kind,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + row * size,
  w: 60,
  h: 20,
})
