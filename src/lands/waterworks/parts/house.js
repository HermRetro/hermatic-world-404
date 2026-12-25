import { topOf } from '../../kit/tiles.js'
import { blame, controls, rows, turn } from '../waters.js'

// The hand behind all controls. Whatever she turns, pulls or jumps on asks the house, and the house moves one
// mark: first the gesture, then the water, and as long as it runs every other control is held fast.
export const gesture = 0.9
/** How long a surface takes from one mark to the next, and how fast the water goes through the pipes. */
export const running = 3.2
export const hurry = 850

const pools = { b: 'baths', n: 'nave', w: 'well', t: 'tank' }
export const pots = { b: 'pot-baths', n: 'pot-nave', w: 'pot-pump' }

// Asked for many times in every step, so what has been found is remembered.
const known = new WeakMap()
export function named(land, name) {
  if (!known.has(land)) known.set(land, new Map())
  const names = known.get(land)
  const it = names.get(name)
  if (it && !it.gone && it.name === name) return it
  const found = land.things.find((one) => one.name === name)
  if (found) names.set(name, found)
  return found
}
export const houseOf = (land) => named(land, 'house')

/** How many marks stand in a vessel at this moment, also between two of them. */
export function markOf(land, vessel) {
  const water = named(land, pools[vessel])
  const heights = rows[vessel].map((row) => topOf(land.row0 + row) + 3)
  for (let n = 1; n < heights.length; n++)
    if (water.level >= heights[n]) return n - (water.level - heights[n]) / (heights[n - 1] - heights[n])
  return heights.length - 1
}

/** Where the surface of a vessel is now, in pixels of the world. */
export const levelOf = (land, vessel) => named(land, pools[vessel]).level

/** Whether something is plugged into the pot the eel lies in. Then it stays where it is. */
export const pinned = (w, land) => w.gear.tools.cable.holds(named(land, pots[land.kept.eel]))

/**
 * Somebody works a control. Answers `turns`, `refuses` if there is nothing to give or no room to take, or
 * `waits` while water is still running.
 */
export function work(w, land, control) {
  const house = houseOf(land)
  if (house.busy || land.state.crossing) return 'waits'
  const guilty = blame(land.kept, control)
  if (guilty) {
    house.shy = { vessel: guilty, control, at: w.time }
    return 'refuses'
  }
  house.busy = { control, at: w.time, flows: null }
  return 'turns'
}

const kind = {
  always: true,
  start(it) {
    it.busy = it.shy = it.last = null
    it.knocks = 0
  },
  step(it, w) {
    const { busy, land } = it
    if (!busy) return
    if (busy.flows === null) {
      if (w.time - busy.at < gesture) return
      return begin(it, w, land)
    }
    const age = w.time - busy.flows
    // Pipes knock, two rooms off, on the side the water runs.
    if (age > it.knocks * 0.55 && it.knocks < 5) {
      it.knocks++
      const h = w.hero
      w.noise('muffled', h.x + (it.knocks % 2 ? 210 : -170), h.y - 90, {
        soft: !!busy.eel || it.knocks > 2,
      })
    }
    if (age < busy.late + running) return
    it.last = busy
    it.busy = null
    land.state.moving = false
    w.noise('settle', w.hero.x + 150, w.hero.y - 60, { soft: true })
  },
}

function begin(it, w, land) {
  const { busy } = it
  const before = { ...land.kept }
  const next = turn(before, busy.control, pinned(w, land))
  if (!next) {
    // Something large has moved in the meantime.
    it.busy = null
    it.shy = { vessel: blame(before, busy.control), control: busy.control, at: w.time }
    return
  }
  Object.assign(land.kept, next)
  it.knocks = 0
  busy.flows = w.time
  // What comes out at the other end has a way behind it.
  busy.late = Math.max(0, named(land, 'pipe-' + busy.control).whole / hurry - 0.6)
  land.state.late = { vessel: controls[busy.control][1], marks: before, until: w.time + busy.late }
  land.state.moving = true
  busy.eel = next.eel === before.eel ? null : before.asleep ? 'along' : 'against'
  busy.otter = next.otter !== before.otter
  if (busy.control === 'pump') w.set(land, 'pumped', true, true)
  for (const listener of land.things) listener.kind.marked?.(listener, w, busy, before)
}

/** Stands nowhere and is seen nowhere; one is enough. */
export const house = () => ({ kind, id: 'house', x: 0, y: 0, w: 1, h: 1, free: true })
