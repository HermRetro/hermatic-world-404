import { ink } from '../../../art/brush.js'
import { write } from '../../kit/text/write.js'
import { done } from '../../kit/parts/finds/done.js'
import { levelOf, named } from './house.js'

// Somebody was measured on this door frame, from a finger high to the roof. After that there is only an arrow, and it
// points at the round window over the water.
const R = Math.round
const heights = [9, 19, 32, 45, 57]
const pencil = '#fff3bb'
/** The window, from the foot of the frame. */
const pane = { x: 52, y: -34, r: 17 }

const kind = {
  touchedBy:{ink:true,lens:true},
  layer: -2,
  reach: 12,
  start(it, w) {
    it.told = w.kept(it) ? heights.length : -1
    it.at = -99
  },
  prompt: () => 'Look',
  use(it, w) {
    it.at = w.time
    it.told = it.told >= heights.length ? 0 : it.told + 1
    w.noise('pencil', it.x, it.y - (heights[it.told] ?? 64))
    if (it.told < heights.length) return 'operate'
    // Now it is looking back.
    it.looks = w.time + 0.7
    done(w, it, { x: it.x + pane.x, y: it.y + pane.y })
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const { d, disk } = b
    d(ink, x - 5, y - 64, 11, 64)
    d('#6d3945', x - 4, y - 64, 9, 64)
    d('#a85c50', x - 4, y - 64, 3, 64)
    for (const [n, v] of heights.entries()) {
      const bright = it.told === n && w.time - it.at < 2.4
      d(bright ? '#ffffff' : '#c9a06f', x - 3, y - v, bright ? 9 : 7, 1)
      write(b, it.words[n], x + 10, y - v - 3, { font: 'small', color: bright ? pencil : '#a5968a' })
    }
    // The last one goes on over the roof, and turns round.
    const c = it.told >= heights.length ? pencil : '#a5968a'
    d(c, x + 2, y - 63, 1, 5)
    d(c, x + 2, y - 63, 14, 1)
    d(c, x + 13, y - 65, 1, 5)
    d(c, x + 14, y - 64, 1, 3)
    round(it, b, w, x + pane.x, y + pane.y)
    disk('#ffcc87', x + pane.x - pane.r, y + pane.y, 1)
  },
}

function round(it, b, w, x, y) {
  const { d, disk } = b
  const { r } = pane
  const { land } = it
  disk(ink, x, y, r + 4)
  disk('#a85c50', x, y, r + 3)
  disk('#ed965b', x, y - 1, r + 2)
  disk(ink, x, y, r + 1)
  // As much water as there is outside at this height.
  const line = Math.max(-r, Math.min(r, R(levelOf(land, 'n') - y)))
  for (let v = -r; v <= r; v++) {
    const half = Math.floor(Math.sqrt(r * r - v * v))
    d(v < line ? '#183a54' : v < line + 4 ? '#2f7f97' : '#123450', x - half, y + v, 2 * half + 1, 1)
  }
  if (line > -r && line < r) d('#a5f3ee', x - Math.floor(Math.sqrt(r * r - line * line)), y + line, 2 * Math.floor(Math.sqrt(r * r - line * line)), 1) // prettier-ignore
  // A pillar in the distance.
  d('#0f2c44', x - 9, y - 13, 5, 26)
  const age = w.time - (it.looks ?? Infinity)
  if (age < 0 || age > 7) return
  // Nobody is there who could look: something has only just swum away.
  if (named(land, 'newt').where !== 'n' || land.kept.n < 2) {
    for (let n = 0; n < 5; n++)
      d('#7fd0cf', x - 8 + n * 4, y + r - 4 - R(((age * 9 + n * 7) % 26) + 0), 2, 2)
    return
  }
  // Only its eye fits in.
  const rise = w.reduced ? 1 : Math.min(1, age / 1.6, (7 - age) / 1.2)
  const shut = age > 3 && age < 3.25
  const v = y + R((1 - rise) * 2 * r)
  if (v > y + r - 4) return
  disk('#173a42', x, v, r - 1, Math.min(r - 1, y + r - v))
  if (shut) return d(ink, x - 10, v, 21, 2)
  disk('#ed965b', x, v, 10, Math.min(10, y + r - v))
  disk('#ffcc87', x, v - 1, 8, Math.min(7, y + r - v))
  const look = R(Math.max(-3, Math.min(3, (w.hero.x - x) / 12)))
  d(ink, x - 6 + look, v - 1, 13, 3)
  d('#fff3bb', x - 5, v - 6, 3, 2)
}
/** The post of a door with five marks, `words` beside them. Its square is on the floor. */
export const measured = (more = {}) => ({ kind, id: 'measured', w: 20, h: 60, ...more })
