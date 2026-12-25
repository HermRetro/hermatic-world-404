import { floorAt } from '../../../../trails/atlas.js'
import { act } from '../../../stance.js'
import { hand } from '../loads/load.js'
import { speck } from '../../paint/raster.js'
import { kind } from './kind.js'
import { square } from './square.js'
import { squares } from './list.js'
import { dayLength } from '../../../../nature/climate.js'
import { sunsetHour } from '../../../../nature/sun.js'
import { groundAt, hop, sound } from './moves.js'
import { enter } from './moods.js'

const others = Object.keys(squares).filter((art) => art !== 'gold')
const stride = 44
const steps = 8
const light = 0.4

/** Whether the other sixty-three are home. */
export const allHome = (w) => others.every((art) => w.found.has('home:' + art))

// Which evening it is, counted from noon to noon.
const eveningOf = (w) => Math.floor((w.sky?.seconds ?? 0) / dayLength + (sunsetHour - 12) / 24)

// Where it is this evening: at the first place when the game was opened, then somewhere else every time.
function placeOf(it, w) {
  if (it.stays) return it.last
  const { places } = it
  const now = eveningOf(w)
  if (it.first === undefined || now < it.first) it.first = now
  let n = 0
  for (let evening = it.first + 1; evening <= now; evening++) {
    const on = 1 + Math.floor(speck(evening, 3, 61) * (places.length - 2))
    n =
      n === 0
        ? 1 + Math.floor(speck(evening, 7, 61) * (places.length - 1))
        : 1 + ((n - 1 + on) % (places.length - 1))
  }
  return places[n]
}

// Nobody ever sees it change its place.
const unseen = (it, w, x) => Math.min(Math.abs(w.hero.x - it.x), Math.abs(w.hero.x - x)) > 760

function move(it, x) {
  it.homeX = x
  it.homeY = it.floor(x)
}

function settle(it, w) {
  if (w.ticks % 30) return
  it.stays = allHome(w)
  const x = placeOf(it, w)
  if (x === it.homeX || w.carried === it || !unseen(it, w, x)) return
  move(it, x)
  w.begin(it)
}

// Too heavy for her after a few steps. It tips over the edge of the headphones and is off.
function tipOff(it, w) {
  const h = w.hero
  w.carried = null
  h.carry = false
  const y = Math.round(h.y) - 34
  hand(w, it, Math.round(h.x), y)
  it.loose = 0
  it.trusts = false
  act(h, 'startle')
  sound(w, it, 'gold-drop')
  const x = Math.round(h.x) + h.dir * 24
  const ground = groundAt(w, it, x, h.y)
  enter(it, 'flee')
  if (ground === null) enter(it, 'put')
  else hop(it, x, ground, 0.34, 10, h.dir)
}

function weigh(it, w, dt) {
  const h = w.hero
  if (w.carried !== it) {
    it.borne = 0
    it.weight = light
    return
  }
  if (it.stays) return
  const before = Math.floor(it.borne / stride)
  it.borne += Math.abs(h.vx) * dt
  const now = it.borne / stride
  it.weight = light + 1.7 * Math.min(1, now / steps) ** 2
  // It never lets go of her while she jumps, falls or swims.
  if (now >= steps && h.ground) return tipOff(it, w)
  if (Math.floor(now) > before && before > steps - 4) sound(w, it, 'gold-creak')
}

const shy = {
  ...kind,
  always: true,
  start(it, w) {
    it.borne = 0
    it.stays = allHome(w)
    // Opened again after everything else is home, it is by the fire already.
    if (it.stays && !w.hero) {
      move(it, it.last)
      Object.assign(it, { x: it.homeX, y: it.homeY })
    }
    kind.start(it, w)
    if (it.stays && it.mode === 'wait') Object.assign(it, { mode: 'put', trusts: true })
  },
  step(it, w, dt) {
    if (it.mode === 'home') return
    settle(it, w)
    kind.step(it, w, dt)
    weigh(it, w, dt)
  },
}

/**
 * The gold square. Hurried it rolls away, landed beside it plays dead, and when she sits still it comes
 * and sits with her. Lifted, it grows heavier with every step, and after eight it tips off her headphones
 * and rolls away. It never walks behind her and never leaps into a hole. Put it among the things of the old
 * road: it finds its own places there.
 *
 *   things: [gold()]
 *
 * - `places` x of where it can be. At the first it is whenever the game is opened, at another one every
 *   evening after that, never at the same twice in a row
 * - `last` x where it stays once the other sixty-three are home. Lifted then, it stays light
 * - `floor(x) => y` the ground at such a place, otherwise the main trail
 *
 * `square:gold` is set the first time she lifts it, `home:gold` by `deliver(w, 'gold')` of company.js, while
 * it is on her head.
 *
 * @param {{ places?: number[], last?: number, floor?: (x: number) => number, id?: string }} [options]
 */
export function gold({ floor = (x) => floorAt(x, ''), ...own } = {}) {
  const places = own.places ?? [140, 1390, 2380, 3950, 5380, 6740, 8100, 9460]
  const at = { x: places[0], y: floor(places[0]) }
  const nature = { kind: shy, weight: light, loner: true, free: true, last: 40 }
  return { ...square({ art: 'gold' }), ...nature, places, floor, ...at, ...own }
}
