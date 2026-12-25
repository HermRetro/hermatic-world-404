import { speck } from '../../kit/paint/raster.js'
import { chalk } from '../look/tones.js'
import { fall as sinks } from '../look/ray.js'

// Whoever steps on a hanging stone sends a few crumbs down. Most fall for as long as one can see them. Below the
// far walk they stop in the middle of the air and lie there, as if there were something.
const R = Math.round
const most = 24

/** Where a crumb at `x` comes to rest, or nothing. */
function floorAt(it, w, x) {
  const { back } = it
  if (w.on(it.land, 'free') || Math.abs(x - back.x) > back.w / 2 - 30) return Infinity
  return back.y + sinks((2 * (x - back.x)) / back.w)
}

const kind = {
  always: true,
  layer: 2,
  start(it) {
    Object.assign(it, { list: [], on: null })
    Object.defineProperty(it, 'back', {
      value: it.land.things.find((one) => one.name === 'holder'),
      configurable: true,
    })
  },
  step(it, w, dt) {
    const h = w.hero
    const [col, row] = [(h.x - it.land.left) / 16, (h.y - it.land.top) / 16]
    const stone =
      h.ground && it.stones(w, it.land).find(([c, r, wide]) => row === r && col > c && col < c + wide)
    const key = stone ? stone[0] : null
    if (key !== null && key !== it.on) sheds(it, w, h.x, h.y + 18)
    if (h.ground) it.on = key
    for (const one of it.list) {
      if (one.lies) continue
      one.v += 500 * dt
      one.y += one.v * dt
      const floor = floorAt(it, w, one.x)
      if (one.y > floor) Object.assign(one, { y: floor, lies: true })
    }
    it.list = it.list.filter(
      (one) => one.y < it.land.top + 100 * 16 && (!one.lies || !w.on(it.land, 'free')),
    )
  },
  paint(it, { d }) {
    for (const { x, y, size } of it.list) d(chalk[size + 1], R(x), R(y) - size, size, size)
  },
}

function sheds(it, w, x, y) {
  for (let n = 0; n < 4; n++) {
    const u = speck(w.ticks, n, 23)
    it.list.push({ x: x + 26 * (u - 0.5), y: y + 3 * n, v: 20 * u, size: 1 + (n % 2), lies: false })
  }
  if (it.list.length > most) it.list.splice(0, it.list.length - most)
  w.noise('rubble', x, y, { soft: true })
}

/** `stones(w, land)` a list of `[column, row, wide]`. */
export const crumbs = (options) => ({ kind, era: 'now', free: true, w: 16, h: 16, ...options })
