// The bird that sits down on what has just been drawn, on its highest square. When she comes near it flies up
// and round, and comes back once she has gone on.
import { size } from '../../../kit/tiles.js'
import { across, down, picture } from '../../look/places.js'
import { ink } from '../line/paint.js'
import { tall, wide } from './leaves.js'
import { open } from './ground.js'

const speed = 210
const shy = { x: 60, y: 50 }
const rests = 5

function highest(land) {
  for (let v = 0; v < tall; v++)
    for (let u = wide - 1; u >= 0; u--)
      if (open(land, u, v)) return { x: across(picture.left + u) + size / 2, y: down(picture.top + v) }
  return null
}

const scared = (h, spot) => h && Math.abs(h.x - spot.x) < shy.x && Math.abs(h.y - spot.y) < shy.y

const kind = {
  always: true,
  layer: 4,
  start(it, w) {
    const spot = highest(it.land)
    Object.assign(it, {
      spot,
      there: !!spot,
      sits: !!spot,
      px: spot?.x ?? 0,
      py: spot?.y ?? 0,
      away: 0,
      way: -1,
    })
    it.beat = 0
  },
  step(it, w, dt) {
    const { state } = it.land
    if (state.laying?.list.length) return
    it.spot = highest(it.land)
    it.away = Math.max(0, it.away - dt)
    if (it.sits && it.spot && (it.spot.x !== it.px || it.spot.y !== it.py)) it.sits = false
    if (it.spot && scared(w.hero, it.spot)) {
      if (it.sits) w.noise('wings', it.px, it.py, { volume: 0.5 })
      Object.assign(it, { sits: false, away: rests })
    }
    if (it.sits && it.spot) return
    const goal = it.spot && !it.away ? it.spot : null
    // From above on the right it comes, and there it goes.
    const far = [across(picture.right) + 330, down(picture.top) - 150]
    if (!it.there) {
      if (!goal) return
      Object.assign(it, { there: true, px: goal.x + 330, py: goal.y - 130 })
    }
    const [x, y] = goal ? [goal.x, goal.y] : far
    const long = Math.hypot(x - it.px, y - it.py)
    const go = Math.min(long, speed * dt)
    if (long) {
      it.px += ((x - it.px) / long) * go
      it.py += ((y - it.py) / long) * go
      it.way = Math.sign(x - it.px) || it.way
    }
    it.beat += dt
    if (long > go) return
    if (goal) {
      Object.assign(it, { sits: true, px: goal.x, py: goal.y })
      w.noise('chirp', it.px, it.py, { volume: 0.5 })
    } else it.there = false
  },
  paint(it, b, w, t) {
    if (!it.there) return
    const { way } = it
    const [x, y] = [Math.round(it.px), Math.round(it.py)]
    const d = (u, v, long, high) => b.d(ink, way > 0 ? x + u : x - u - long, y + v, long, high)
    if (it.sits) {
      const looks = !w.reduced && Math.sin(t * 0.9) > 0.4 ? -1 : 0
      d(-3, -6, 6, 4)
      d(-6, -4, 4, 2)
      d(1, -9 + looks, 4, 4)
      d(5, -7 + looks, 2, 1)
      b.d('#fffdf2', way > 0 ? x + 3 : x - 4, y - 8 + looks, 1, 1)
      for (const u of [-1, 1]) d(u, -2, 1, 2)
      return
    }
    const up = Math.floor(it.beat * 9) % 2
    d(-4, -6, 7, 3)
    d(3, -7, 3, 3)
    d(-7, -5, 3, 1)
    if (up) {
      d(-3, -10, 3, 4)
      d(-4, -12, 2, 3)
    } else d(-3, -3, 4, 3)
  },
}

export const bird = (more) => ({ kind, w: 8, h: 8, ...more })
