import { done } from '../../kit/parts/finds/done.js'
import { high, right } from '../look/table.js'
import { broken } from '../tower/times.js'
import { inTower } from './riding.js'

// One of the six cups stands too near the edge. When the table takes its leap the cup sets out, goes over the edge, and
// a second later it is in pieces. Something of hers on the floor there, and it comes down on that instead. That is
// kept: from then on it lands whole every time.
const R = Math.round
const [ink, face, rim, tea, steam] = ['#2a2440', '#d5c3a4', '#fff3bb', '#c57351', '#f1e6c8']
// When it begins to slide, when it goes over the edge, and when it is down.
const slides = broken.supperRoof + 0.05
const over = 7.6
export const down = 8.5
// From where on the table to where on the floor, in pixels from the middle of the sixth place.
const [from, edge, to] = [right - 14, right, right + 5]
const wide = 15

const fallen = (t) => Math.max(0, Math.min(1, (t - over) / (down - over)))
const things = (it, w) => {
  const x = it.x + to
  return it.land.things.find(
    (one) =>
      one.hers &&
      !one.gone &&
      one !== w.carried &&
      Math.abs(one.x - x) < wide &&
      Math.abs(one.y - it.y) < 4,
  )
}

const kind = {
  always: true,
  layer: 0,
  start: (it) => (it.settle(), (it.was = it.land.kept.t)),
  step(it, w) {
    it.settle()
    const { t } = it.land.kept
    if (t >= down && it.was < down) lands(it, w)
    it.was = t
  },
  paint(it, b, w, now) {
    const { t } = it.land.kept
    const saved = w.on(it.land, 'cup')
    const u = fallen(t)
    const along =
      t < slides ? from : t < over ? from + ((edge - from) * (t - slides)) / (over - slides) : edge
    const x = R(it.x + along + (to - edge) * u)
    const y = R(it.y)
    if (u === 1 && !saved) return shards(b, x, y, Math.min(1, (t - down) * 3))
    const under = u === 1 ? things(it, w) : null
    const foot = y - (u === 1 ? (under?.h ?? 0) : R(high * (1 - u * u)) + 1)
    const tilt = u > 0 && u < 1 && !saved ? R(3 * Math.sin(u * 5)) : 0
    b.d(ink, x - 5, foot - 1, 10, 2)
    b.d(face, x - 4, foot - 1, 8, 1)
    b.d(ink, x - 4 + tilt, foot - 8, 8, 7)
    b.d(ink, x + 4 + tilt, foot - 6, 3, 4)
    b.d(face, x - 3 + tilt, foot - 7, 6, 5)
    b.d(rim, x - 3 + tilt, foot - 7, 2, 5)
    b.d(tea, x - 2 + tilt, foot - 7, 4, 1)
    // What rises from it. Only that belongs to nobody's time.
    const breath = w.reduced ? 1 : now % 2.4
    if (!u || saved)
      for (let i = 0; i < 4; i++)
        b.d(steam, x + R(1.6 * Math.sin(breath * 2.6 + i)), foot - 11 - i * 2 - R(breath), 1, 1)
  },
}

function lands(it, w) {
  const x = it.x + to
  if (w.on(it.land, 'cup')) return w.noise('porcelain', x, it.y)
  if (things(it, w)) return void done(w, it, { x, y: it.y - 12, sets: 'cup' })
  w.noise('glass', x, it.y)
}

function shards({ d }, x, y, u) {
  d(tea, x - 6, y - 1, 13, 1)
  for (const [v, long, tall] of [
    [-11, 3, 3],
    [-5, 4, 2],
    [1, 2, 4],
    [7, 4, 2],
  ]) {
    d(ink, x + R(v * u) - 1, y - tall - 1, long + 2, tall + 1)
    d(face, x + R(v * u), y - tall, long, tall)
    d(rim, x + R(v * u), y - tall, 1, tall)
  }
}

/** Stands on the long table, in front of Otis. Give it the square of the sixth place. */
export const cup = () => ({ kind, id: 'cup', w: 16, h: 12, ...inTower('supper', 5, 8) })
