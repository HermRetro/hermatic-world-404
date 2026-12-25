import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { looks } from '../../kit/parts/folk/index.js'
import { dial } from '../look/dial.js'
import { diningChair } from '../look/otis.js'
import { chairs, laid, seats } from '../look/table.js'

// The Long Table, on the old page: the one place in this land where time goes by itself. The soup is being served, and
// it always is. Nobody here looks up but the girl on the sixth chair.
const R = Math.round
const { lady, gentleman, widow, clockmaker, station, otis } = looks
const company = [lady, gentleman, widow, clockmaker]
// The dishes stand as they stood before anything trembled.
const calm = -7
// Once along the table and back, in seconds.
const round = 12
const [from, to] = [-62, 34]

const supper = {
  layer: -1,
  paint(it, b, w, time) {
    const t = w.reduced ? 2 : time
    const [x, y] = [R(it.x), R(it.y)]
    chairs(b, x, y)
    for (const [n, look] of company.entries()) {
      const eats = (t + n * 1.7) % 5 < 2.6
      const p = eats
        ? { act: 'work', job: 'drinks', n: Math.floor(t * 2 + n) % 8, gaze: 0, seat: 14 }
        : { act: 'idle', n: Math.floor(t) % 4, gaze: 0, seat: 14 }
      look.show(b.ctx, x + seats[n].u, y, p, seats[n].dir)
    }
    diningChair[1](b.ctx, x + 51, y)
    otis.show(
      b.ctx,
      x + 48,
      y,
      { act: 'work', job: 'reads', holds: 'newspaper', n: Math.floor(t) % 8, gaze: -1, seat: 14 },
      -1,
    )
    waiter(b, x, y, t)
    // The chair she sits on.
    diningChair[0](b.ctx, x + 2, y)
    laid(b, x, y, calm, w.reduced)
    emit(b.ctx, x, y - 40, 150, gold, 0.6)
  },
}

/** The steward goes behind them with the tureen, stops at every plate, and gives it one ladle. */
function waiter(b, x, y, t) {
  const u = (t % (2 * round)) / round
  const there = u < 1
  const way = there ? u : 2 - u
  // Four stops on the way.
  const part = way * 4
  const step = Math.min(1, (part % 1) * 2)
  const far = (Math.floor(part) + step * step * (3 - 2 * step)) / 4
  const at = x + R(from + (to - from) * Math.min(1, far))
  const walks = part % 1 < 0.5
  const pose = walks
    ? { act: 'walk', step: Math.floor(t * 7) % 4, n: 0, gaze: 0 }
    : { act: 'idle', n: 0, gaze: 1 }
  station.show(b.ctx, at, y, pose, there ? 1 : -1)
  const side = there ? 1 : -1
  const pot = y - 27
  b.d('#2a2440', at + side * 11 - 7, pot, 14, 8)
  b.d('#fff3bb', at + side * 11 - 6, pot + 1, 12, 5)
  b.d('#2a2440', at + side * 11 - 2, pot - 3, 4, 3)
  if (walks) return
  const pours = (part % 1) * 2 - 1
  const low = R(Math.sin(pours * Math.PI) * 7)
  b.d('#2a2440', at + side * 18, pot - 6 + low, 2, 8)
  b.d('#fff3bb', at + side * 18 - 2, pot + low, 5, 3)
}
export const longTable = () => ({ kind: supper, id: 'long-table', era: 'then', w: 240, h: 70 })

// ---- the clocks, which tick

const face = dial(11)
const ticking = {
  layer: 0,
  step(it, w) {
    const second = Math.floor(w.time)
    if (second === it.second) return
    it.second = second
    if (w.gear.tools.handheld.sees(it.x, it.y - it.lift))
      w.noise(second % 2 ? 'tick' : 'tock', it.x, it.y)
  },
  start: (it) => (it.second = 0),
  paint: (it, b, w) => face(b, R(it.x), R(it.y) - it.lift, (Math.floor(w.time) * 2) % 40),
}
/** In the place of a clock of today, with the same `lift`. */
export const ticks = (lift) => ({ kind: ticking, era: 'then', free: true, w: 24, h: 24, lift })
