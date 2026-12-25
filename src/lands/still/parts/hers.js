import { holderOf } from '../../kit/parts/loads/load.js'
import { leftOf, topOf } from '../../kit/tiles.js'

// What she has carried somewhere is outside of the time of this place: it stays where she put it, however far away
// she is, also in the save, and holds up whatever would come down on it.
const often = 12
// So long she has to sit by a fire while nothing moves any more, until everything of hers is back in its place.
const patience = 6

/** Marks a load as one that stays where she leaves it. */
export function hers(it) {
  Object.assign(it.kind, { always: true, returns: false })
  return { ...it, hers: true }
}

const all = (land) => land.things.filter((it) => it.hers)
const atHome = (it) => Math.abs(it.x - it.homeX) < 1 && Math.abs(it.y - it.homeY) < 3

/** Puts everything of hers where it was in the save, once the tower stands where it stood. */
export function putBack(land) {
  const { left, top } = land
  for (const entry of land.kept.hers.split(' ').filter(Boolean)) {
    const [name, x, y] = entry.split(',')
    const it = land.things.find((one) => one.hers && one.name === name)
    if (it && !it.gone && !holderOf(it)) Object.assign(it, { x: left + Number(x), y: top + Number(y) })
  }
}

const kind = {
  always: true,
  start: (it) => (it.calm = 0),
  step(it, w, dt) {
    const { land } = it
    const { kept, state } = land
    const h = w.hero
    // By the fire, with the hand at rest, she can wait for them.
    const waits = h.sit > 0.5 && w.landOf(h.x, h.y - 8) === land && w.sky.restful(h) && !state.goes
    it.calm = waits ? it.calm + dt : 0
    if (it.calm > patience) {
      it.calm = 0
      home(land, w)
    }
    if (w.ticks % often) return
    const list = all(land).filter(
      (one) => !one.gone && one !== w.carried && !holderOf(one) && !atHome(one),
    )
    const now = list.map(
      (one) => `${one.name},${Math.round(one.x - land.left)},${Math.round(one.y - land.top)}`,
    )
    if (now.join(' ') !== kept.hers) kept.hers = now.join(' ')
  },
}

function home(land, w) {
  for (const one of all(land)) {
    if (one.gone || one === w.carried || holderOf(one) || atHome(one)) continue
    w.puff({ x: one.x, y: one.y - 8, count: 8, spread: 26, life: 0.5, colors: ['#ffe3a3', '#c99e78'] })
    // Even what stands on a piece of the tower and is held there.
    one.placed = null
    w.begin(one)
    w.puff({ x: one.x, y: one.y - 8, count: 8, spread: 26, life: 0.5, colors: ['#ffe3a3', '#c99e78'] })
    w.noise('rustle', w.hero.x, w.hero.y - 20)
  }
}

/** Looks after them. One for the whole land. */
export const keeper = () => ({ kind, id: 'keeper', x: 0, y: 0, free: true })

/** The square of the land at a place in the world, for whoever counts in squares. */
export const spotAt = (land, col, row) => [leftOf(land.col0 + col), topOf(land.row0 + row)]
