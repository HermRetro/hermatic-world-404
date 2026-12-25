import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { upended } from '../../kit/parts/loads/side.js'
import { cream, rose } from './tones.js'

// In the great lake every fish has another one, on the other side of the middle line. They come to the line from
// both sides, bow, and go away again. When she is between them, each takes her for the other one's idea.
const R = Math.round
const round = 11

function draw(b, x, y, dir, wag) {
  b.d(ink, x - 6, y - 7, 12, 7)
  b.d(rose[1], x - 5, y - 6, 10, 5)
  b.d(rose[3], x - 5, y - 6, 10, 2)
  b.d(ink, x - dir * 8 - 1, y - 7 + wag, 3, 6)
  b.d(rose[2], x - dir * 8, y - 6 + wag, 1, 4)
  b.d(cream, x + dir * 3 - 1, y - 5, 2, 2)
  b.d(ink, x + dir * 3, y - 4)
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
