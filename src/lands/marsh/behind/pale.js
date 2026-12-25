import { apart, taken } from '../../kit/behind/index.js'
import { hull, smooth } from '../../kit/behind/marks.js'
import { colAt } from '../parts/spot.js'

// Once, on a clear evening, something pale and as wide as the lake goes by in the Long Water. There is nothing in the
// sky. The water has never been wrong.
const R = Math.round
const lasts = 17
const [west, east] = [143, 239]
const outline = [
  [0, 0],
  [0, 0.74],
  [0.17, 0.59],
  [0.29, 0.87],
  [0.43, 0.81],
  [0.31, 0.54],
  [0.54, 0.54],
]
const size = 560

const comes = (it, w) => {
  const { hero } = w
  const col = colAt(it.land, hero.x)
  return (
    w.visits(it.land.id) >= 3 &&
    !w.kept(it) &&
    w.weather() === 'clear' &&
    w.hour() >= 17.5 &&
    w.hour() < 21 &&
    col > west + 8 &&
    col < east - 8 &&
    hero.y < it.y - 8 &&
    !taken('arrow', w, it.land.id)
  )
}

const kind = {
  always: true,
  start(it) {
    it.at = null
    it.calm = 0
  },
  step(it, w, dt) {
    if (it.at !== null) {
      if (w.time - it.at > lasts) it.at = null
      return
    }
    // Only over water nobody has stirred for a while.
    it.calm = comes(it, w) ? it.calm + dt : 0
    if (it.calm < 14) return
    it.calm = 0
    it.at = w.time
    apart('arrow', w, it.land.id)
    w.keep(it)
  },
}

function below(it, b, w) {
  if (it.at === null) return
  const u = (w.time - it.at) / lasts
  const { ctx } = b
  // It is painted upside down, with the surface below: what hangs lowest over the lake lies nearest to the boards.
  const x = w.reduced ? w.hero.x - 90 : it.x + 980 - 1960 * smooth(u)
  const y = it.y - 330 + 40 * Math.sin(u * 4)
  const at = (grow) => outline.map(([a, c]) => [R(x + a * size * grow), R(y + c * size * grow)])
  ctx.save()
  ctx.globalAlpha *= 0.34 * Math.min(1, u * 6, (1 - u) * 6)
  hull(b, '#c9c8dc', at(1))
  ctx.globalAlpha *= 0.6
  hull(b, '#fff3d6', at(0.86))
  ctx.restore()
}

export const pale = {
  id: 'cursor',
  kind,
  free: true,
  x: -8400 + ((west + east) / 2) * 16,
  y: -316 + 30 * 16 + 3,
  w: (east - west) * 16,
  h: 300,
  twin: below,
}
