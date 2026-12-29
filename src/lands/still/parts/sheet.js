import { ring } from '../../kit/ring.js'
import { collect, has } from '../../kit/text/pages.js'
import { columnFour } from '../papers.js'
import { between } from '../tower/times.js'

// Column four of the newspaper. The draught takes it out of his hands, out at the door of the supper and up past
// the tower; it sails along over the roof of the belfry and ends under the ceiling, eleven rows above everything.
// It is where T says. Whoever wants it has to go to where it has been.
const R = Math.round
const cols = [
  [10.5, 35.5],
  [11.6, 27],
  [12.4, 22],
  [13.4, 21],
  [15.2, 27],
  [18, 60],
  [20, 78],
  [22, 92],
  [26, 108],
]
const rows = [
  [10.5, 33],
  [11.6, 32],
  [12.4, 29],
  [13.4, 20],
  [15.2, 9],
  [18, 11],
  [20, 15],
  [22, 12],
  [26, 7],
]
const [from, rests] = [10.5, 26]
const [ink, paper, shade, print] = ['#2a2440', '#fff3d6', '#c5b6b1', '#857d96']

// It turns over in the air: how wide it is, and how far its lower edge has swung out.
const turns = [
  [14, 0],
  [12, 3],
  [7, 5],
  [10, -4],
  [13, -2],
]

const settle = (it) => {
  const { t } = it.land.kept
  it.x = it.land.left + (between(cols, t) + 0.5) * 16
  it.y = it.land.top + (between(rows, t) + 1) * 16
}
const there = (it, w) => it.land.kept.t > from && !has(w, columnFour.id)

const kind = {
  always: true,
  layer: 4,
  touchedBy: { bobbin: (it, w) => kind.touch(it, w) },
  // Catch it in flight. Pressed flat against the ceiling there is no
  // loose corner for the thread to take.
  acceptsTool: (it, w) => there(it, w) && it.land.kept.t < rests,
  start: settle,
  step: settle,
  touch(it, w) {
    if (!there(it, w)) return
    collect(w, columnFour)
    ring(w, it.land, it.x, it.y - 8)
    w.noise('paper', it.x, it.y)
    w.event ??= 'found'
    w.read(columnFour)
  },
  paint(it, b, w) {
    if (!there(it, w)) return
    const { t } = it.land.kept
    const flat = t >= rests
    const [wide, lean] = flat ? [16, 0] : turns[Math.floor(t * 4) % turns.length]
    const high = flat ? 5 : 15
    const [x, y] = [R(it.x), R(it.y) - (flat ? 16 : 15)]
    for (let v = 0; v < high; v++) {
      const u = x - (wide >> 1) + R((lean * v) / high)
      b.d(ink, u - 1, y + v, wide + 2, 1)
      if (v === 0 || v === high - 1) continue
      b.d(paper, u, y + v, wide, 1)
      b.d(shade, u + wide - 2, y + v, 2, 1)
      if (v === 2) b.d(ink, u + 2, y + v, Math.max(2, wide - 6), 1)
      else if (v % 2 && v > 3 && v < high - 2) b.d(print, u + 2, y + v, Math.max(2, wide - 5), 1)
    }
    if (!flat) b.d('#c57351', x - (wide >> 1) + 1, y + 1, 3, 2)
    // While the time stands it has the light edge of everything that is loose.
    if (!it.land.state.goes) b.d('#fff3bb', x - (wide >> 1), y - 1, wide, 1)
  },
}

export const looseSheet = () => ({
  kind,
  id: 'loose-sheet',
  x: 7600 + 36 * 16,
  y: 1284 + 34 * 16,
  free: true,
  w: 18,
  h: 16,
  margin: 5,
})
