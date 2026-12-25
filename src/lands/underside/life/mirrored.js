import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { upended } from '../../kit/paint/upended.js'
import { cream, rose } from './tones.js'

// In the great lake every fish has another one, on the other side of the middle line. They come to the line from
// both sides, bow, and go away again. When she is between them, each takes her for the other one's idea.
const R = Math.round
const round = 11

// From the tail to the mouth: how high the body is there.
const body = [3, 3, 5, 5, 5, 5, 5, 3, 3, 1]

function draw(b, x, y, dir, wag) {
  // `a` goes along the fish and `v` upwards from its belly, whichever way it swims.
  const p = (tone, a, v, tall = 1) => b.d(tone, x + dir * a, y - 1 - v - tall, 1, tall)
  for (const [n, tall] of body.entries()) p(ink, n - 5, 1 - (tall >> 1), tall + 2)
  p(ink, 5, 2)
  p(ink, -6, 0 + wag, 5)
  p(ink, -7, wag - 1, 7)
  for (const [n, tall] of body.entries()) {
    p(rose[1], n - 5, 2 - (tall >> 1), tall)
    p(rose[3], n - 5, 2 + (tall >> 1) - (tall > 3 ? 1 : 0), tall > 3 ? 2 : 1)
  }
  p(rose[2], -6, 1 + wag, 3)
  for (const v of [0, 3]) p(rose[2], -7, v + wag, 2)
  p(cream, 2, 3)
  p(ink, 3, 3)
}

const kind = {
  layer: 6,
  start: (it) => void (it.clock = it.homeX % round),
  step(it, w, dt) {
    const h = w.hero
    const between = h.swimming && Math.abs(h.x - it.x) < 40 && Math.abs(h.y - it.homeY) < 70
    it.shy = Math.max(0, Math.min(1, (it.shy ?? 0) + (between ? dt * 3 : -dt)))
    it.clock += dt * (between ? 0.2 : 1)
    it.x = it.homeX + it.far * Math.sin((it.clock / round) * Math.PI * 2)
    if (it.shy === 1 && w.time - (it.asked ?? -9) > 5) {
      it.asked = w.time
      w.noise('bubble', it.x, it.y, { volume: 0.5 })
    }
  },
  paint(it, b, w, t) {
    const u = w.reduced ? 0.1 : (it.clock % round) / round
    // Up to the line at the ends of its way, a little off it in between.
    const deep = 8 + R(26 * Math.abs(Math.cos(u * Math.PI * 2))) + R(14 * (it.shy ?? 0))
    const dir = Math.cos(u * Math.PI * 2) > 0 ? 1 : -1
    const wag = w.reduced ? 0 : Math.floor(t * 5) % 2
    const [x, y] = [R(it.x), R(it.homeY)]
    draw(b, x, y - deep, dir, wag)
    upended({ y: y + deep + 7, h: 7 }, b, () => draw(b, x, y + deep + 7, dir, wag))
  },
}

/** About the edge of row `line`, `far` squares to either side of column `col`. */
export const mirrored = ({ land, col, line, far = 3 }) => ({
  id: 'mirrored-' + col,
  kind,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + line * size,
  far: far * size,
  w: 20,
  h: 20,
})
