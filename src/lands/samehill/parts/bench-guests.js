import { holderOf } from '../../kit/parts/loads/load.js'
import { seat } from './bench-art.js'

// What lies on the bench while it walks about: a cup, or a coat.
const R = Math.round

// The lip is easier to reach from the end of the seat. Leave
// its middle free for sitting or sharing the bench.
export function atCup(cup, h) {
  const side = Math.sign(cup.x - cup.under.x) || -1
  const gap = side * (h.x - cup.x)
  return gap >= -10 && gap <= 17
}

/** What lies on it comes along wherever it goes. `x` and `y` are where it has stood before this step. */
export function bring(it, w, x, y) {
  const rests = it.x === x && it.y === y
  if (rests && it.still > 0.2) it.guests = null
  if (rests && !it.guests) return
  if (!it.guests?.length)
    it.guests = w.awake
      .filter((one) => one.under === it && one.what)
      .map((one) => ({ one, off: one.seatX ?? R(one.x - x) }))
  it.guests = it.guests.filter(({ one }) => one !== w.carried && !one.gone && !holderOf(one))
  for (const { one, off } of it.guests)
    Object.assign(one, { x: R(it.x) + off, y: it.y - seat, vx: 0, vy: 0, under: it })
}

/** One of its feet comes down: `loud` is how hard. */
export function tread(it, w, long, loud) {
  if (Math.floor(it.gait / long) === it.beat) return
  it.beat = Math.floor(it.gait / long)
  w.noise('wood', it.x, it.y, { volume: loud })
  for (const { one } of it.guests ?? []) {
    one.slipY = w.reduced ? 0 : -2
    w.noise(one.name === 'cup' ? 'porcelain' : 'cloth', one.x, one.y, { volume: loud * 0.6 })
  }
}
