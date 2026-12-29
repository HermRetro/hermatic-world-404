import { flock } from '../../kit/parts/creatures/index.js'
import { wings } from '../../kit/parts/creatures/wings.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { size } from '../../kit/tiles.js'

// Eight finches who live at a bough. They sit down beside whoever sits still at its tip and wants nothing, and leave
// all at once. One of them weighs a quarter of her, so together they bend a bough as much as a stone.

// More wind than this, in px a second, and nobody can land.
const windy = 45
const seatOf = (it) => (it.bough ??= it.land.things.find((one) => one.name === it.on))
const tipOf = (bough) => bough.x + (bough.dir * bough.w) / 2

/** She sits on the outer half of their bough. */
function seated(it, w) {
  const h = w.hero
  const bough = seatOf(it)
  return !!h && h.ground === bough && ((h.x - bough.x) * bough.dir) / bough.w > 0.08
}

/** What blows where they would sit. `feels` is the row of the land that counts, if it is not the one at the tip. */
function airAt(it, w) {
  const bough = seatOf(it)
  const y = it.feels === undefined ? bough.homeY + bough.sunk * size - 9 : it.land.top + it.feels * size
  return windAt(w, tipOf(bough) - bough.dir * 20, y)
}

const beside = (it, w) => {
  if (!seated(it, w) || Math.abs(airAt(it, w)) > windy) return null
  const h = w.hero
  return { x: h.x, y: h.y, on: it.bough, it: h, her: true }
}
// Whoever has flown the Round with them need not even sit down.
const still = (it, w) =>
  !w.carried && (w.quiet===1 || (Math.abs(w.hero.vx)<8 &&
    (w.on(it.land,'round') || seatOf(it).invited>w.time)))

// In the wind one of them tries all the same, and is blown past.
const trying = 4.2
// From here on it hangs over the bough, and here it gives up.
const [hangs, gone] = [0.28, 0.66]
const attempt = {
  layer: 5,
  start(it) {
    it.clock = it.tried = 0
    it.wings = wings.finch
  },
  step(it, w, dt) {
    it.clock += dt
    const air = seated(it, w) && still(it, w) ? airAt(it, w) : 0
    if (Math.abs(air) <= windy && !it.tried) return
    if (!it.tried) {
      it.way = Math.sign(air)
      it.fromX = w.hero.x
      it.fromY = w.hero.y
    }
    const before = it.tried
    it.tried += dt / trying
    if (before < gone && it.tried >= gone) {
      w.noise('bird', it.x, it.y)
      // A few feathers stay behind for a moment and go the same way.
      w.puff({ x: it.x, y: it.y - 4, vx: it.way * 90, vy: -30, spread: 50, count: 7, life: 1.3, gravity: 30, size: 2, colors: ['#fff3bb', '#ffcc87', '#d48a59'] }) // prettier-ignore
    }
    if (it.tried >= 1) it.tried = 0
    Object.assign(it, placeOf(it))
  },
  paint(it, b, w) {
    if (!it.tried) return
    const back = it.tried > gone
    it.wings.draw(
      it,
      b,
      w,
      0,
      it.x,
      it.y,
      back && it.tried < gone + 0.14 ? -it.way : it.way * (back ? 1 : -1),
      'fly',
    )
  },
}

// It comes against the wind, hangs over the bough with all its might, and is gone sideways.
function placeOf({ tried, way, fromX, fromY }) {
  const near = [fromX + way * 26, fromY - 14]
  if (tried < hangs) {
    const u = 1 - tried / hangs
    return { x: near[0] + way * 150 * u, y: near[1] - 70 * u * u }
  }
  if (tried < gone) {
    const u = (tried - hangs) / (gone - hangs)
    return { x: near[0] + way * 9 * Math.sin(u * 22), y: near[1] - 6 * Math.sin(u * 31) - 5 * u }
  }
  const u = (tried - gone) / (1 - gone)
  return { x: near[0] + way * 420 * u * u, y: near[1] - 5 - 60 * u + 34 * Math.sin(u * 9) * u }
}

/**
 * A flock for the bough with the name `bough`. It comes when she sits at its tip with empty hands and no wind blows
 * there; `feels` is a row of the land if that wind is to be asked for somewhere else than at the tip.
 *
 * @param {{ bough: string, feels?: number }} options
 */
export const finches = ({ bough, feels }) => [
  flock({
    id: bough + '-finches',
    on: bough,
    feels,
    art: 'finch',
    n: 8,
    weighs: 0.25,
    each: 0.28,
    near: Infinity,
    goal: beside,
    keep: still,
    home: false,
    shy: 0,
    timid: 2.5,
  }),
  { kind: attempt, on: bough, feels, free: true, w: 200, h: 100 },
]
