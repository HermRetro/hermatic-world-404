import { flock } from '../../kit/parts/creatures/index.js'
import { wings } from '../../kit/parts/creatures/wings.js'
import { windAt } from '../../kit/parts/winds.js'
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
const still = (it, w) => w.quiet === 1 && !w.carried

// In the wind one of them tries all the same, and is blown past.
const trying = 3.4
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
    if (before < 0.55 && it.tried >= 0.55) w.noise('bird', it.x, it.y)
    if (it.tried >= 1) it.tried = 0
    Object.assign(it, placeOf(it))
  },
  paint(it, b, w) {
    if (!it.tried) return
    const back = it.tried > 0.55
    it.wings.draw(
      it,
      b,
      w,
      0,
      it.x,
      it.y,
      back && it.tried < 0.72 ? -it.way : it.way * (back ? 1 : -1),
      'fly',
    )
  },
}

// It comes against the wind, hangs over the bough with all its might, and is gone sideways.
function placeOf({ tried, way, fromX, fromY }) {
  const near = [fromX + way * 26, fromY - 14]
  if (tried < 0.35) {
    const u = 1 - tried / 0.35
    return { x: near[0] + way * 150 * u, y: near[1] - 70 * u * u }
  }
  if (tried < 0.6) {
    const u = (tried - 0.35) / 0.25
    return { x: near[0] + way * 7 * Math.sin(u * 19), y: near[1] - 5 * Math.sin(u * 27) - 5 * u }
  }
  const u = (tried - 0.6) / 0.4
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
