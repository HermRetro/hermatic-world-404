import { goat } from '../../kit/parts/creatures/goat.js'
import { placeBy, send } from '../../kit/parts/creatures/climb.js'

// The goat of the Hill. It is the heaviest thing up here, and it gets heavier for nothing but bread: wherever a loaf
// lies near its way it goes there, also up a tree, eats it and does not see why it should come down again.
// So far away it smells bread that lies, and bread that is being carried off.
const far = 300
const idle = new Set(['stand', 'full', 'nap'])

function bread(it, w) {
  if (w.carried?.what === 'loaf') return w.hero
  return it.land.things.find((one) => one.what === 'loaf' && one.under && !one.gone && !one.broken)
}

/** On its way after the bread, unless that lies where nobody has put it for a goat. */
function follow(it, w) {
  if (!idle.has(it.mood) || w.ticks % 20 || w.load(it) > 0) return
  const goal = bread(it, w)
  if (!goal || Math.hypot(goal.x - it.x, goal.y - it.y) > far) return
  if (goal !== w.hero && Math.abs(goal.x - goal.homeX) < 40 && Math.abs(goal.y - goal.homeY) < 40) return
  const near = placeBy(it, goal.x, goal.y)
  const { x, y } = it.places[near]
  if (Math.hypot(goal.x - x, goal.y - y) > 90) return
  // While she carries it the goat keeps one place behind her, or neither would have room.
  const next = goal === w.hero ? Math.max(0, near - 1) : near
  if (next === it.spot) return
  it.rested = false
  send(it, next)
}

// The last place of its way is out on a bough, wherever that hangs by now, and one step before the bread there.
function outThere(it) {
  const bough = it.land.things.find((one) => one.name === it.bough)
  const tip = bough.x + (bough.dir * bough.w) / 2
  const place = {
    get x() {
      const meal = it.land.things.find((one) => one.what === 'loaf' && one.under === bough)
      return (meal ? meal.x : tip - bough.dir * 12) - bough.dir * 18
    },
    get y() {
      return bough.kind.floor(bough, place.x) ?? bough.homeY
    },
  }
  return place
}

// A bough gives way faster than an animal looks for its feet, so it is taken along.
function ride(it, w) {
  if (!it.under?.kind.borne) return
  const y = it.under.kind.floor(it.under, Math.round(it.x))
  if (y !== null && Math.abs(y - it.y) < 12) w.glide(it, it.x, Math.round(y))
}

const wrap = (kind) => ({
  ...kind,
  start(it, w) {
    kind.start(it, w)
    it.places.push(outThere(it))
  },
  hear(it, w, call) {
    // A whistle from the outer half of the apple branch buys a visit.
    // To keep the wind off for good, leave breakfast there.
    const branch=w.hero?.ground
    if (call.name !== 'whistle' || branch?.name !== it.bough || w.hero.x < branch.x) {
      return kind.hear(it, w, call)
    }
    if (!idle.has(it.mood) || it.fed || w.load(it)) return
    it.waitForBread = w.time + 14
    w.noise('goat', it.x, it.y)
    send(it, it.places.length - 1)
  },
  step(it, w, dt) {
    if (it.waitForBread && w.time > it.waitForBread && idle.has(it.mood) && !w.load(it)) {
      it.waitForBread=0
      if (!it.fed && !bread(it,w)?.under?.kind.borne) send(it,0)
    }
    ride(it, w)
    follow(it, w)
    kind.step(it, w, dt)
  },
})

/** A goat of the kit whose `path` leads to the bough with the name `bough`. It never wanders there by itself. */
export function hillGoat(options) {
  const { kind, ...rest } = goat({ stays: Infinity, ...options })
  return { ...rest, kind: wrap(kind) }
}
