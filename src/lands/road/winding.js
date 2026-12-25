import { prints } from './texts.js'
import { rush } from '../kit/screen/effects.js'
import { mount, stand } from '../kit/parts/rides/motion.js'

// Winding on: she stays where she sits, and the road runs past her like a tape until it is another place.
const half = 0.8
const fast = 2600
// How far the tape has run when the place changes, and how long it runs on for a land that is still on its way.
// After that the picture stands still until the land is there, see `prepare` in stream/browser.js.
const run = (fast * half) / 2
const patience = 8
const [wide, high] = [2400, 1600]

export const sitting = (w) => w.hero?.sit > 0.4
const same = (a, b) => a?.land === b?.land && a?.x === b?.x

// The picture itself. It lies over wherever she is and goes when the tape stands still.
const film = {
  always: true,
  // However the journey ended: whoever goes back to her fire in the middle of it takes the tape out as well.
  step(it, w) {
    if (w.hero.ride !== it.trip) w.remove(it)
  },
  screen: (it, w) => (w.reduced ? [] : [rush({ by: it.by, speed: it.speed })]),
  over(it, b, w) {
    if (!w.reduced) return
    b.ctx.globalAlpha = it.speed / fast
    b.d('#11172f', it.x - it.w / 2, it.y - it.h, it.w, it.h)
    b.ctx.globalAlpha = 1
  },
}

/**
 * Takes her to another fire, or to any place with a floor.
 * @param {any} w
 * @param {any} h
 * @param {{ land: string, x: number, y: number }} to
 * @param {() => void} [arrived]
 */
export function wind(w, h, to, arrived = () => {}) {
  const from = { land: w.landOf(h.x, h.y - 8).id, x: h.x, y: h.y }
  const way = to.x < from.x ? 1 : -1
  let spent = 0
  let changed = false
  let reel = null
  const lay = (place) => {
    if (reel) w.remove(reel)
    const land = w.lands.get(place.land)
    reel = w.add(land, { kind: film, x: h.x, y: h.y + high / 2, w: wide, h: high, by: 0, speed: 0 })
    const trip = { land: place.land, stance: 'rest', safe: true, phase: 'go', cover: 0, step }
    trip.toward = to.land
    reel.trip = trip
    mount(h, trip)
  }

  function change() {
    // A place that is nowhere is left out: the tape runs back to where she sat.
    const place = w.lands.has(to.land) ? to : from
    w.visit(place)
    h.y = Math.round(h.y)
    lay(place)
    changed = true
    spent = half
    if (place === to) arrived()
  }

  // Before the change `u` grows from 0 to 1, after it falls from 1 to 0.
  function step(hero, input, dt) {
    spent += dt
    h.lastFloor = h.y
    const late = !changed && spent > half
    if (late) hero.ride.overdue = spent > patience
    if (late && (w.lands.has(to.land) || spent > patience + 1)) change()
    const u = Math.max(0, changed ? 2 - spent / half : Math.min(1, spent / half))
    reel.speed = fast * u
    // What stands before her goes with the picture.
    hero.ride.cover = Math.min(1, 4 * u)
    reel.by = way * (changed ? -run * u * u : run * u * u + (late ? (spent - half) * fast : 0))
    if (u > 0) return
    w.remove(reel)
    stand(w, h, h)
  }

  w.wanted.add(to.land)
  w.noise('rewind', h.x, h.y, { duration: 2 * half })
  lay(from)
  return 'operate'
}

// The fire she was wound on to takes her back again, once.
const back = {
  always: true,
  reach: 30,
  first: () => 40,
  prompt: (it, w) => (sitting(w) ? prints.windBack : null),
  use(it, w, h) {
    w.remove(it)
    return wind(w, h, it.home)
  },
}

/** What the shore fire says to whoever sits at it and has rested at another. */
export const windsOn = (it, w) =>
  sitting(w) && w.rest && !same(w.rest, { land: 'road', x: it.x }) ? prints.windOn : null

export function windOn(it, w, h) {
  const to = { land: w.rest.land, x: w.rest.x, y: w.rest.y }
  const home = { land: 'road', x: it.x, y: it.y }
  return wind(w, h, to, () => {
    const land = w.lands.get(to.land)
    for (const one of land.things.filter(({ kind }) => kind === back)) w.remove(one)
    w.add(land, { kind: back, ...to, w: 24, h: 24, home })
  })
}
