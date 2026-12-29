import { ink, cream } from '../../../../art/brush.js'
import { wayOf } from '../../keys.js'
import { looks } from '../movers/machinery.js'
import { butterfly, follow, owns, recall, unsolved } from './hand.js'
import { prompts } from '../../../words.js'

const R = Math.round
const winding = 0.9
const turns = 3

// Round and round with the key. Whoever lets go before the third turn hears it all run back.
function wind(it, w, h, input, dt) {
  const way = wayOf(input)
  const hold = h.hold
  // A key she still held down when she came running does not count.
  if (!way) hold.still = true
  const away = input.jump || input.drop || (way && hold.still)
  if (away || !(h.swimming || w.footing(h))) {
    h.hold = null
    it.wound = 0
    w.noise('key-spring', it.x, it.y - it.h / 2)
    return
  }
  const before = it.wound
  it.wound = Math.min(1, before + dt / winding)
  hold.turn = it.wound * turns
  if (Math.floor(before * turns) !== Math.floor(it.wound * turns))
    w.noise('key-ratchet', it.x, it.y - it.h / 2)
  if (it.wound < 1) return
  h.hold = null
  run(it, w)
}

function run(it, w) {
  it.until = w.time + it.seconds
  it.runs = true
  if (it.keep) {
    it.done = true
    w.keep(it)
  }
  if (it.sets) w.set(it.land, it.sets, true, it.keep)
  w.call('key-click', it.x, it.y - it.h / 2, it, 120)
  it.onWound?.(it, w)
}

// Where a wing of the key is, for her hand.
function wingOf(it) {
  const a = it.wound * turns * 2 * Math.PI
  return [it.x + 2 * Math.cos(a), it.y - it.h + 7 + 2 * Math.sin(a)]
}

const keyholes = {
  touchedBy: { key: true },
  winds: true,
  always: true,
  runsOn: true,
  stands: true,
  reach: 15,
  layer: 3,
  mark: (it, w) => unsolved(it, w, 'item:key'),
  start(it, w) {
    recall(it, w)
    it.host = null
    it.runs = false
    it.until = it.wound = 0
    it.dull = -9
  },
  grip: (it) => [it.x, it.y - it.h + 6],
  prompt(it, w) {
    if (it.done || !w.meets(it) || (it.runs && !it.again)) return null
    return owns(w, it, 'item:key') ? prompts.wind : prompts.try
  },
  use(it, w, h) {
    if (!owns(w, it, 'item:key')) {
      it.dull = w.time
      w.noise('key-knock', it.x, it.y - it.h / 2)
      return 'locked'
    }
    it.wound = 0
    h.vx = 0
    h.hold = {
      kind: 'keyhole',
      stance: 'crank',
      turn: 0,
      hands: () => [wingOf(it)],
      room: 3,
      still: false,
      step: (her, input, dt) => wind(it, w, her, input, dt),
    }
    return 'operate'
  },
  step(it, w, dt) {
    follow(it, w)
    // Wound back by thorns, she has let go of the key as well.
    if (it.wound && it.wound < 1 && w.hero.hold?.kind !== 'keyhole') it.wound = 0
    if (!it.runs || it.done) return
    // While she winds it, it does not run down.
    if (it.wound > 0 && it.wound < 1) return void (it.until += dt)
    const left = Math.max(0, (it.until - w.time) / it.seconds)
    const notch = Math.ceil(left * turns * 8)
    if (notch !== it.notch) w.noise('key-tick', it.x, it.y - it.h / 2, { soft: true })
    it.notch = notch
    if (left) return
    it.runs = false
    it.wound = 0
    if (it.sets) w.set(it.land, it.sets, false)
    w.noise('key-tock', it.x, it.y - it.h / 2)
  },
  paint(it, b, w) {
    const x = R(it.x)
    const top = R(it.y) - it.h
    const c = looks.brass
    b.d(ink, x - 5, top + 1, 10, 10)
    b.d(ink, x - 4, top, 8, 12)
    b.d(c.mid, x - 4, top + 1, 8, 10)
    b.d(c.base, x - 4, top + 8, 8, 3)
    b.d(c.rim, x - 4, top + 1, 8, 1)
    b.d(c.light, x - 4, top + 2, 1, 6)
    const twitch = w.time - it.dull
    const shake = twitch < 0.36 ? (w.reduced ? 0.125 : [0.125, 0, -0.125][Math.floor(twitch / 0.12)]) : 0
    // Running down, the wings go back by all the turns she gave them. For good, they stay upright.
    const left = it.runs ? Math.max(0, (it.until - w.time) / it.seconds) * turns : 0
    butterfly(b, x, top + 6, it.done ? 0.25 : (it.wound < 1 ? it.wound * turns : left) + shake)
    b.d(cream, x + 2, top + 3)
  },
  near(it, b, w) {
    if (it.wound > 0 && it.wound < 1 && w.hero.hold?.kind === 'keyhole') {
      // While she winds, the key sits in the hole and its own wings go round.
      const [x, y] = [R(it.x), R(it.y) - it.h + 6]
      b.d(ink, x - 1, y - 1, 3, 3)
      butterfly(b, x + 1, y + 1, it.wound * turns)
      butterfly(b, x, y, it.wound * turns, '#ffcc87')
      b.d(cream, x, y)
    }
  },
}
/** @type {any} */
const kind = { ...keyholes, wants: keyholes.prompt }

/**
 * A brass plate with a hole like a butterfly. With `item:key` she winds it up: three turns, then it
 * runs down over `seconds` while the wings turn back. Without the key they only twitch.
 *
 * - `sets` on while it runs
 * - `seconds` how long that is
 * - `keep` winding it once is enough for good
 * - `again` false: does not answer while it runs. Otherwise every winding fills it up again
 * - `onWound(it, w)` after each winding, for whatever is more than a signal
 * - `up` how high the plate sits over the floor its letter stands on
 * - `on`, `at` belongs to another thing of the land and goes where that goes, see `follow`
 * - `when` answers only while this holds
 *
 * @param {Record<string, any>} [options]
 */
export function keyhole({ sets, seconds = 40, keep = false, again = true, up = 14, ...more } = {}) {
  return { kind, sets, seconds, keep, again, free: true, dy: -up, w: 10, h: 12, ...more }
}
