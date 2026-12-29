import { mapViews } from '../map-view.js'
import { crouch, stature } from '../body.js'

// What is awake: everything within about a screen and a half of her. The rest
// waits, and what nobody looks at goes back to where it was.
import { prompts } from '../../words.js'

const awake = { x: 900, y: 620 }
// The same round a place the camera looks at from afar: a picture and a little more.
const shown = { x: 520, y: 340 }
// Farther from her than this nobody sees something come home.
const unseen = { x: 720, y: 440 }
// So many steps it waits for her in a land, and so many beside the old trails, where she may be long away.
const patience = { land: 240, road: 180 * 120 }
// So much nearer a load seems than what cannot be moved.
const loose = 6

// What the rules ask in every step, and by which hooks a kind has an answer. Most have only one or two.
const asked = {
  push: ['push'],
  light: ['light'],
  touch: ['touch'],
  use: ['use'],
  step: ['step', 'leave'],
  solid: ['box', 'floor', 'rope'],
}
const calls = Object.keys(asked)
/** An empty list for each of these, and `loose` for what may lie on something. */
export const roll = () => ({ ...Object.fromEntries(calls.map((name) => [name, []])), loose: [] })
/** @type {WeakMap<any, string[]>} */
const known = new WeakMap()
function callsOf(kind) {
  let own = known.get(kind)
  if (!own) known.set(kind, (own = calls.filter((name) => asked[name].some((hook) => kind[hook]))))
  return own
}
// What can lie on something: loads, animals, whatever tumbles.
const lies = (it) => it.under !== undefined || it.weight !== undefined || 'under' in it

const around = (it, { x, y }, far) => Math.abs(it.x - x) < far.x && Math.abs(it.y - y) < far.y
// All boxes are made alike: she asks them more often than anything else.
const boxOf = ({ left, top, right, bottom, ledge }, thing, era) => ({
  left,
  top,
  right,
  bottom,
  ledge,
  thing,
  era,
})
const homeOf = (it) => ({ x: it.homeX, y: it.homeY })

// From her head to her feet, or from her feet to her head if she is turned over.
const spanOf = (h, tall) => (h.turned ? [h.y, h.y + tall] : [h.y - tall, h.y])

const gapTo = (it, h) => {
  const x = Math.max(0, Math.abs(it.x - h.x) - it.w / 2)
  const [top, bottom] = spanOf(h, stature)
  return Math.hypot(x, Math.max(0, it.y - it.h - bottom, top - it.y))
}

/** What is near her, and what of it answers. */
export function reach(w) {
  w.among = roll()
  // What keeps her company is awake wherever she goes, however far its own land lies.
  w.company = new Set()

  // How long a whole land has been out of reach. Its things have slept as long.
  const apart = new Map()
  function near(land, h) {
    // A paused map jumps between places without spending steps away from a load.
    if (import.meta.env?.DEV && mapViews.has(w)) return within(land, h)
    if (!within(land, h)) return void apart.set(land, (apart.get(land) ?? 0) + 1)
    const long = apart.get(land)
    if (!long) return true
    apart.set(land, 0)
    for (const it of land.things)
      if (!it.kind.always && !w.lifted.has(it) && !w.company.has(it)) it.asleep += long
    return true
  }

  // The rides of a land may reach far out of it.
  const within = (land, h) => {
    const { left, top, right, bottom } = land.around ?? land
    return (
      h.x >= left - awake.x && h.x <= right + awake.x && h.y >= top - awake.y && h.y <= bottom + awake.y
    )
  }

  // Whatever was moved and left behind finds its way home meanwhile.
  function comeHome(it) {
    if (!it.kind.returns || w.kept(it)) return
    if (it.asleep <= (w.plane.landAt(it.x, it.y - 1) ? patience.land : patience.road)) return
    w.begin(it)
    w.lifted.delete(it)
  }

  /** Notes that a thing is awake, in every list where the rules look for it. */
  w.rouse = (it) => {
    const { among } = w
    const { kind } = it
    w.awake.push(it)
    for (const name of callsOf(kind)) among[name].push(it)
    if (lies(it)) among.loose.push(it)
  }
  /** Nobody is awake but these. */
  w.wakeOnly = (things) => {
    w.awake.length = 0
    for (const name in w.among) w.among[name].length = 0
    for (const it of things) w.rouse(it)
  }

  function stir(it, h) {
    if (it.gone) return
    const close = around(it, h, awake) || (w.gaze && around(it, w.gaze, shown))
    if (!close && !it.kind.always && w.carried !== it) {
      if (!import.meta.env?.DEV || !mapViews.has(w)) it.asleep++
      return
    }
    comeHome(it)
    it.asleep = 0
    w.rouse(it)
    const side = it.kind.pool && w.sideOf(it)
    if (!side) return
    const era = side === 'both' ? undefined : side
    for (const pool of w.poolsOf(it)) w.pools.push(Object.assign(pool, { thing: it, era }))
  }

  /** Wakes what is near her, and what the camera shows meanwhile, and lets the rest sleep. */
  w.waken = (h) => {
    w.wakeOnly([])
    w.pools.length = 0
    for (const land of w.lands.values()) if (near(land, h)) for (const it of land.things) stir(it, h)
    for (const it of w.lifted) {
      if (it.gone) {
        w.lifted.delete(it)
        continue
      }
      // What she carried out of a land that now lies far away.
      if (!within(it.land, h)) stir(it, h)
      // Back at its home she finds it there, also if she never passes the place again where she left it.
      if (it.asleep && !around(homeOf(it), h, unseen)) comeHome(it)
    }
    for (const it of w.company) {
      it.asleep = 0
      if (!it.gone && !w.awake.includes(it)) w.rouse(it)
    }
  }

  function addBoxes(it, list) {
    const side = it.kind.box && w.sideOf(it)
    const box = side && it.kind.box(it, w)
    if (!box) return list
    const era = side === 'both' ? undefined : side
    if (Array.isArray(box)) for (const one of box) list.push(boxOf(one, it, era))
    else list.push(boxOf(box, it, era))
    return list
  }
  /** The solid boxes of a thing, as long as it is here at all. */
  w.boxesOf = (it) => addBoxes(it, [])

  /** Collects everything that can carry or stop her and may move. */
  w.gather = () => {
    w.boxes.length = 0
    w.floors.length = 0
    w.ropes.length = 0
    for (const it of w.among.solid) {
      if (it === w.carried) continue
      const { floor, rope } = it.kind
      if ((floor || rope) && w.sideOf(it)) {
        if (floor) w.floors.push(it)
        if (rope) w.ropes.push(it)
      }
      addBoxes(it, w.boxes)
    }
  }

  // What E would do with a thing. With something on her head it still pulls a lever, but it lifts nothing more
  // and leaves alone what needs both hands. A kind that has `wants` decides that for itself.
  function labelOf(it) {
    const { kind } = it
    // On a rope one hand is free: enough to pull something, but not to lift or to wind.
    if (w.hero.hold && (it.weight !== undefined || kind.both || kind.stands)) return null
    if (!w.carried) return kind.prompt ? kind.prompt(it, w) : prompts.use
    if (kind.wants) return kind.wants(it, w, w.carried)
    if (it.weight !== undefined || kind.both) return null
    return kind.prompt ? kind.prompt(it, w) : prompts.use
  }
  // A niche for just this load, before anything that answers empty hands as well.
  const takes = (it, label) => !!w.carried && !!it.kind.wants && label !== it.kind.prompt?.(it, w)

  /**
   * The nearest thing that answers E right now. With Down held, E is for laying down what is in her hands.
   */
  w.target = (h, down = h.downFor > 0) => {
    let best = null
    let gap = Infinity
    if ((h.hold && h.hold.kind !== 'rope') || h.ride || (down && w.gear.full())) return null
    for (const it of w.among.use) {
      if (!w.here(it)) continue
      const reach = it.reach ?? it.kind.reach ?? 14
      let away = gapTo(it, h)
      if (away > reach) continue
      const label = labelOf(it)
      if (!label) continue
      if (takes(it, label)) away -= 60
      // Of two in the same place the load comes first, for it can be put aside, and then the one she is nearer to.
      if (it.weight !== undefined) away -= loose
      away += Math.min(1, Math.abs(it.x - h.x) / 32)
      // Prefer what she is looking at.
      if ((it.x - h.x) * h.dir < -4) away += 6
      // A ride that was just loaded answers before its load does.
      away -= it.kind.first?.(it, w) ?? 0
      if (away < gap) {
        gap = away
        best = { it, label }
      }
    }
    return best
  }

  w.operate = (it) => {
    // What answers only in passing does not keep E from her handheld if she goes on holding it.
    if (it.kind.passing) w.passed = { it, at: w.time }
    // Her picture asks what it was, also when it is gone afterwards.
    w.handled = { it, x: it.x, y: it.y }
    w.event = it.kind.use(it, w, w.hero) ?? w.event ?? 'operate'
    return w.event
  }

  w.touching = (it, h, margin = 0) => {
    const [top, bottom] = spanOf(h, h.low ? crouch : stature)
    return (
      Math.abs(it.x - h.x) < it.w / 2 + 6 + margin &&
      bottom > it.y - it.h - margin &&
      top < it.y + margin
    )
  }
}
