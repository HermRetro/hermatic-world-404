// Sets the things of a land going, to see where they end up: gates that open, lifts that travel, levers
// that change something elsewhere. This runs the real rules of the world, one step after the other.
import { fits } from '../../src/lands/kit/body.js'
import { body, reopen } from './world.mjs'
import { album, bodily } from './poses.mjs'
import { cartridges } from '../../src/lands/kit/tunes.js'
import { wiresOf } from './specs.mjs'

const dt = 1 / 120
const idle = {}
// How many steps to wait for a ride to go on.
const patience = 300
const wake = { x: 1500, y: 1000 }
// As often as this a thing is used in a row, as long as something new comes of it: the faces of a dial.
const turns = 12
// What is set only for a while goes off within so many steps after she has left.
const lasting = [120, 1200]

/** What she can pick up is not always where it was. */
export const loose = (it) => it.weight !== undefined && it.kind.lifts !== undefined
/** It does something according to what lies on it. */
export const weighs = (it) => /\bw\.load\(/.test(String(it.kind.step))
/** It takes a load from her hands. */
export const takes = (it) => it.kind.wants?.length > 2 && !loose(it)

// What something is that is more than a picture: she uses it, stands on it, is stopped or moved by it, or it notices
// what she does near it.
const lively = [
  ...['use', 'touch', 'hear', 'wants', 'seat', 'kindle', 'rests', 'summon'],
  ...['box', 'floor', 'rope', 'pool', 'push', 'landed', 'bumped'],
]
/** It is only there to be looked at, like a lamp on a high beam. */
export const scenery = (it) =>
  !lively.some((hook) => it.kind[hook]) &&
  it.weight === undefined &&
  // A find has a name that the whole world knows it by.
  !it.name.includes(':') &&
  !wiresOf(it).sets.length

/** Whether this is somebody with a list of things to say. For others `says` is only the word beside E. */
const tells = (it) => Array.isArray(it.says) && it.says.length > 0

/** What this thing asks of her pocket and is not there, by its name in a save: `item:key`, `letter:una`. */
export function needs(it, found) {
  const hooks = Object.values(it.kind).filter((hook) => typeof hook === 'function')
  const asked = hooks.flatMap((hook) => String(hook).match(/item:\w+/g) ?? [])
  if (typeof it.needs === 'string') asked.push(it.needs)
  // A tune comes out of her console, and the five old ones are in it from the beginning.
  const tune = it.kind.hear && /^tune:(\w+)/.exec(it.call ?? '')?.[1]
  if (tune) asked.push('gear:handheld', ...(cartridges.includes(tune) ? [] : ['tape:' + tune]))
  return [...new Set(asked)].filter((name) => !found.includes(name))
}

// What people wait for before they give or do something, as far as names tell. For the rest she only has to
// come at the right time: when it rains, when it is quiet, when they know her.
const conditions = {
  when: (it, w, what) => w.meets(it, what),
  found: (it, w, what) => [what].flat().every((name) => name[0] === '!' || w.found.has(name)),
  gear: (it, w, what) => w.found.has('gear:' + what),
}
const due = (it, w, beat) =>
  Object.keys(conditions).every((key) => beat[key] === undefined || conditions[key](it, w, beat[key]))

/**
 * @param {any} w a world of its own with this one land in it
 * @param {any} land
 * @param {string[]} gear what she carries, by the names in world.mjs
 * @param {any} views the ground as it was seen, see views.mjs
 * @param {{ kept?: any, change?: any }} state what the land remembers, and what is different in it now
 * @param {{ steps: number }} tally counts the steps the world takes
 */
export function prober(w, land, gear, views, state, tally) {
  const found = [...w.found]
  // walker.mjs puts its own in the place of these.
  const { touching, hurt, forces, puff } = w
  const { all: poses, note, rest, count } = album(w)
  // Where each thing has been, for finding it again: on a raft, on the back of something that moves.
  const spots = new Map()

  function look(list) {
    views.look()
    for (const it of list) {
      if (bodily(it)) note(it)
      const known = spots.get(it.id) ?? []
      if (
        known.length < 24 &&
        !known.some(([x, y]) => Math.abs(x - it.x) < 24 && Math.abs(y - it.y) < 24)
      )
        spots.set(it.id, [...known, [it.x, it.y]])
    }
  }

  function set(signals) {
    Object.assign(w, { hurt, forces, touching, puff })
    views.show(null)
    reopen(w, land, { found, ...state })
    for (const name of signals) w.set(land, name, true)
  }
  // Which way up she comes to the thing she tries.
  let over = false
  // Whether she does it on the old page.
  let past = false
  const herself = (x, y) => ({ ...body(x, y), turned: over, old: past, looking: past })
  // Carried by nothing: only there so that the things around her are awake.
  function nobody(x, y) {
    const h = body(x, y)
    h.ride = { land: land.id, step: () => null }
    return h
  }
  function step(h, input) {
    w.paper = w.line = null
    w.step(h, input, dt)
    tally.steps++
    w.noises.length = 0
  }
  const nearTo = (h) =>
    land.things.filter(
      (it) => it.kind.always || (Math.abs(it.x - h.x) < 900 && Math.abs(it.y - h.y) < 620),
    )

  // What is on by itself, with nobody near.
  let always = []
  // Wind and springs as they are once everything has come to rest. Trying something out begins the land anew, and
  // then the air stands still.
  let winds = []
  const calm = () => {
    for (const [it, how] of winds) Object.assign(it, how)
  }

  /** Lets everything come to rest with these signals set, and notes where things are. */
  function settle(signals) {
    set(signals)
    w.touching = () => false
    const resting = new Set()
    for (let y = land.top + wake.y / 2; y < land.bottom + wake.y / 2; y += wake.y)
      for (let x = land.left + wake.x / 2; x < land.right + wake.x / 2; x += wake.x) {
        const h = nobody(Math.min(x, land.right - 8), Math.min(y, land.bottom - 8))
        const around = nearTo(h)
        if (!around.length) continue
        for (let n = 0; n < 600; n++) {
          step(h, idle)
          if (n > 240 && n % 12 === 0) look(around)
        }
        for (const it of around) if (bodily(it)) resting.add(it)
      }
    w.touching = touching
    for (const it of resting) rest(it)
    views.look()
    always = signalsOn()
    winds = land.things.filter((it) => it.kind.push && !it.kind.lifts).map((it) => [it, { ...it }])
    return { poses, view: views.list.at, on: always }
  }

  const signalsOn = () =>
    [...w.signals]
      .filter(([name, value]) => value && name.startsWith(land.id + '/'))
      .map(([name]) => name.slice(land.id.length + 1))

  const lacks = (it) => needs(it, found)

  /** Whether a thing would answer now: its own signals are set, and she has what it takes. */
  function ready(it, signals) {
    if (it.mouth && !gear.includes('cable')) return false
    // What waits for the signal it sets itself is only not open yet, like a trapdoor with a handle.
    if (it.when === undefined || (it.when === it.sets && it.kind.use)) return true
    set(signals)
    w.hero = body(it.x, it.y)
    return w.meets(it)
  }

  /** What has changed so far, in one number: places, pages and signals. */
  const news = () => count() + views.list.length + signalsOn().length

  // What a try tells: signals, places she came to, lands and places outside it, and what lasts.
  const telling = () => ({
    // It did not answer her at all, but may do so later.
    mute: false,
    sets: new Set(),
    brief: new Set(),
    places: [],
    away: [],
  })

  /**
   * She does what can be done with a thing, standing at `at`: uses it, touches it, or gets on it and waits.
   * Answers with the signals that were set for good and those that go off again without her, where she ended
   * up, in the land and out of it, and whether anything solid or any page changed.
   */
  function handle(it, at, signals) {
    const told = telling()
    const before = count() + views.list.length
    const tries = []
    const near = at && beside(it, at)
    over = !!at?.turned
    past = !!at?.old
    if (near && it.kind.use && (it.hang || it.mouth)) swings(it, near, signals, told.places)
    if (near && it.kind.use && !loose(it)) tries.push([near.x, near.y, 'use'])
    if (it.kind.touch) tries.push([it.x, it.y, 'touch'])
    if (it.kind.step && !loose(it)) for (const [x, y] of seats(it, signals)) tries.push([x, y, 'ride'])
    for (const [x, y, how] of tries) attempt(it, Math.round(x), Math.round(y), how, signals, told)
    if (near && it.kind.use && told.places.length + told.away.length)
      for (const halt of haltsOf(it)) getOffAt(it, near, halt, signals, told.places)
    over = past = false
    // A thing that asks for more than a push of the button is taken to be solved once she can try it, and
    // people to say in the end what they have to say.
    const open = tells(it) || !takes(it)
    // What had no word for her where she stood is not hers to solve from there. The place of a letter says what it
    // needs instead: whoever it is for takes that from her.
    const answers = !told.mute || !!it.needs
    const given =
      it.kind.use && !loose(it) && open && answers && !lacks(it).length
        ? offers(it, signals).filter((name) => !told.sets.has(name) && !told.brief.has(name))
        : []
    return { ...told, given, moved: count() + views.list.length > before }
  }
  // What she would get out of it, or what it would set. What people do for a load is not said here.
  function offers(it, signals) {
    if (!tells(it)) return wiresOf(it).sets
    set(signals)
    return wiresOf({ says: it.says.filter((beat) => due(it, w, beat)) }).sets
  }
  // In something that moves she stands next to it, wherever that is at the moment.
  const beside = (it, at) => (it.aboard ? { x: it.x + Math.sign(at.x - it.x || 1) * 12, y: it.y } : at)

  // Where she could get on: the middle of its uppermost box, both ends and the middle of a floor.
  function seats(it, signals) {
    set(signals)
    w.hero = nobody(it.x, it.y)
    w.waken(w.hero)
    if (!w.sideOf(it)) return []
    const [box] = w.boxesOf(it)
    const list = box ? [[(box.left + box.right) / 2, box.top]] : []
    if (it.kind.floor)
      for (const u of [-0.4, 0, 0.4]) {
        const y = it.kind.floor(it, it.x + u * it.w, w)
        if (y !== null && y !== undefined) list.push([it.x + u * it.w, y])
      }
    return list
  }

  // What a thing puts down beside itself is made anew every time the land is.
  const again = (it) =>
    (it.fresh &&
      land.things.find(
        (one) => one.fresh && one.homeX === it.homeX && one.homeY === it.homeY && one.h === it.h,
      )) ||
    it

  function attempt(what, x, y, how, signals, told, uses = turns) {
    set(signals)
    const it = again(what)
    const h = herself(x, y)
    // Where she could only have crept she lies down, or she would be pushed out, past a barred door even.
    h.low = !fits(w, h, x, y)
    const watch = nearTo(h)
    const known = new Set([...signalsOn(), ...always])
    for (let n = 0; n < 6; n++) step(h, idle)
    const from = [h.x, h.y]
    look(watch)
    const before = news()
    const nothing = () => news() === before && Math.hypot(h.x - from[0], h.y - from[1]) < 2
    const busy = () => h.ride || watch.some((one) => one.moving)
    // Some rides set her down on the old road or in another land.
    const away = () => !h.ride && w.plane.landAt(h.x, h.y - 8) !== land
    // By which use each signal came on, and every state of them there has been.
    const came = new Map()
    const states = new Set([stateOf()])
    if (how === 'use') {
      if (it.kind.prompt && !it.kind.prompt(it, w)) return void (told.mute = true)
      for (let n = 1; n <= uses; n++) {
        const last = news()
        w.operate(it)
        if (h.hold && h.hold.kind !== 'rope') {
          if (it.hang || it.mouth) return swings(it, { x, y }, signals, told.places)
          held(h, watch)
          break
        }
        if (h.ride || away()) break
        for (let k = 0; k < 90; k++) step(h, idle)
        look(watch)
        for (const name of signalsOn()) if (!known.has(name) && !came.has(name)) came.set(name, n)
        const state = stateOf()
        if (states.has(state)) break
        states.add(state)
        if (news() === last || (it.kind.prompt && !it.kind.prompt(it, w))) break
      }
    }
    // Rides may want to be steered: whatever still holds her after a while is given a push each way.
    const keys = [idle, { right: true }, { left: true }, { up: true, held: true }, { down: true }]
    for (const key of keys) {
      let still = 0
      for (let n = 0; n < (h.ride ? 2400 : 720); n++) {
        const was = [h.x, h.y]
        step(h, n ? key : { ...key, jump: key.held, drop: key.down, upTap: key.up })
        still = h.x === was[0] && h.y === was[1] ? still + 1 : 0
        if (n % 12 === 0) look(watch)
        if (away() || (n > 60 && !busy() && h.ground && key !== idle)) break
        // A ride that has not stirred for so long is waiting for something else.
        if (h.ride && still > patience) break
        // Where nothing at all has come of it by now, nothing will.
        if (n > 240 && !busy() && nothing()) break
      }
      if (!h.ride && (how !== 'ride' || nothing())) break
      if (away()) break
    }
    const there = away()
    if (there && Math.hypot(h.x - from[0], h.y - from[1]) > 24) told.away.push(landing(h))
    const far = Math.hypot(h.x - from[0], h.y - from[1]) > 24
    if (h.ground && !h.ride && !there && far && how === 'use') told.places.push(landing(h))
    last(h, known, told)
    // A lever that is pulled again is off again, so once more, and only as often as it takes.
    for (const [name, n] of came)
      if (told.sets.has(name) || told.brief.has(name)) continue
      else if (n < uses) attempt(what, x, y, how, signals, told, n)
      else told.brief.add(name)
  }

  // The ledges on the way of a ride, from one of its posts. Once she has stood on one it is known.
  const visited = new Set()
  const haltsOf = ({ ride, which }) =>
    which === 2
      ? []
      : (ride?.halts ?? []).filter(({ id, when }) => !visited.has(id) && w.meets(ride, when))
  const besides = 100

  /** She takes a ride from one of its posts and lets go of it as soon as a ledge on its way is close enough. */
  function getOffAt(post, { x, y }, { id }, signals, places) {
    set(signals)
    const it = again(post)
    const h = herself(Math.round(x), Math.round(y))
    let left = false
    for (let n = 0; n < 2400; n++) {
      const halt = h.ride && it.ride.halts.find((one) => one.id === id)
      const jump = !!halt && !left && Math.hypot(halt.x - h.x, halt.y - h.y) < besides
      left ||= jump
      // It may have to come first.
      if (!h.ride && !left && n % 60 === 6 && it.kind.prompt(it, w)) w.operate(it)
      step(h, { jump, held: jump })
      if (left && !h.ride && h.ground) break
      if (stung()) return
    }
    if (!left || !h.ground || h.ride || w.plane.landAt(h.x, h.y - 8) !== land) return
    visited.add(id)
    places.push(landing(h))
  }

  // The signals with what they carry: a dial has a different word for each of its faces.
  const stateOf = () => [...w.signals].filter(([, value]) => value).join()

  // Which of the new signals are still on once she has gone.
  function last(h, known, told) {
    const fresh = signalsOn().filter((name) => !known.has(name))
    if (!fresh.length) return
    const ghost = nobody(Math.max(land.left + 8, h.x - 260), h.y - 60)
    let left = fresh
    let n = 0
    for (const until of lasting) {
      for (; n < until; n++) step(ghost, idle)
      const on = new Set(signalsOn())
      for (const name of left) if (!on.has(name)) told.brief.add(name)
      left = left.filter((name) => on.has(name))
    }
    for (const name of left) {
      told.sets.add(name)
      told.brief.delete(name)
    }
  }

  // Something with a handle: turned one way and the other for as long as it takes, and let go.
  function held(h, watch) {
    for (const key of [{ right: true }, { left: true }, { up: true, held: true }, { down: true }]) {
      for (let n = 0; n < 480 && h.hold; n++) {
        step(h, key)
        if (n % 12 === 0) look(watch)
      }
    }
    if (h.hold) step(h, { jump: true })
  }

  /**
   * She jumps for something overhead, takes hold of it early or late, swings one way and the other, and
   * lets go when it carries her best.
   */
  function swings(it, from, signals, places) {
    for (const grab of [0, 30, 55])
      for (const d of [-1, 1])
        for (const wait of [40, 200, 420])
          for (const late of [false, true])
            for (const length of [idle, { up: true }, { down: true }]) {
              set(signals)
              const h = herself(from.x, from.y)
              if (!reachFor(it, h, grab)) return
              if (length !== idle && h.hold.long === undefined) continue
              letFly(h, d, wait, late, length)
              if (!stung() && h.ground && !h.ride) places.push(landing(h))
            }
  }

  function reachFor(it, h, grab) {
    for (let n = 0; n < 4; n++) step(h, idle)
    const way = Math.sign(it.x - h.x)
    for (let n = 0; n < 100 && !h.hold; n++) {
      if (n >= grab && w.target(h)?.it === it) w.operate(it)
      step(h, { jump: n === 0, held: true, left: way < 0, right: way > 0 })
    }
    return h.hold && h.hold.kind !== 'rope'
  }
  const landing = (h) => ({
    kind: 0,
    x: Math.round(h.x),
    y: Math.round(h.y),
    turned: !!h.turned,
    old: !!h.old,
    ground: h.ground,
    // Where that was just then. By the time anybody asks it has moved on.
    was: h.ground?.kind ? { x: h.ground.x, y: h.ground.y } : null,
  })
  const stung = () => !!w.rewinding

  function letFly(h, d, wait, late, length) {
    let way = d
    let fastest = 0
    for (let n = 0; n < 900 && h.hold; n++) {
      const from = [h.x, h.y]
      step(h, { left: way < 0, right: way > 0, ...(n < 60 ? length : idle) })
      const [dx, dy] = [h.x - from[0], h.y - from[1]]
      if (dx) way = Math.sign(dx)
      const speed = Math.hypot(dx, dy)
      fastest = Math.max(fastest, speed)
      if (n < wait || way !== d || dy >= 0 || (late && speed > fastest * 0.7)) continue
      step(h, { jump: true, held: true, left: d < 0, right: d > 0 })
      break
    }
    for (let n = 0; n < 420 && !h.ground && !h.swimming && !stung(); n++)
      step(h, { held: true, left: d < 0, right: d > 0 })
  }

  // ---- loads

  const topOf = (it) => w.boxesOf(it)[0]?.top ?? it.y

  /**
   * Puts loads where she can carry them, all at once: `[[load, place], ...]`. Answers with the signals that
   * come on by it and stay on while she is somewhere else.
   */
  function put(pairs, signals) {
    set(signals)
    const known = new Set(signalsOn())
    const [[, first]] = pairs
    const h = body(first.x, first.y)
    w.waken(h)
    w.gather()
    const watch = nearTo(h)
    const side = new Map()
    for (const [load, it] of pairs) {
      if (takes(it)) {
        w.hero = h
        w.carried = load
        if (it.kind.wants(it, w, load)) w.operate(it)
        w.carried = null
        continue
      }
      // Beside one another, as long as there is room.
      const n = side.get(it) ?? 0
      side.set(it, n + 1)
      const shift = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (load.w + 1)
      Object.assign(load, { x: Math.round(it.x) + shift, y: topOf(it), vx: 0, vy: 0, under: null })
      load.inside = false
    }
    const ghost = nobody(first.x, first.y - 90)
    for (let n = 0; n < 300; n++) {
      step(ghost, idle)
      if (n % 12 === 0) look(watch)
    }
    return signalsOn().filter((name) => !known.has(name))
  }

  /** Pushes a load along the ground, one way and then the other, and answers like `put`. */
  function push(load, signals) {
    const on = new Set()
    for (const d of [-1, 1]) {
      set(signals)
      const known = new Set(signalsOn())
      const h = body(load.x - d * (load.w / 2 + 9), load.y)
      if (!fits(w, h, Math.round(h.x), Math.round(h.y))) continue
      const watch = nearTo(h)
      const fresh = () => signalsOn().filter((name) => !known.has(name))
      for (let n = 0, still = 0; n < 2400 && still < 60 && !fresh().length; n++) {
        const x = load.x
        step(h, d > 0 ? { right: true } : { left: true })
        still = Math.abs(load.x - x) < 0.01 ? still + 1 : 0
        if (n % 12 === 0) look(watch)
      }
      const ghost = nobody(h.x - d * 120, h.y - 60)
      for (let n = 0; n < 240; n++) step(ghost, idle)
      for (const name of fresh()) on.add(name)
    }
    return [...on]
  }

  return { settle, calm, ready, lacks, handle, put, push, spots }
}
