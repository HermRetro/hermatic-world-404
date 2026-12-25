// Sets the things of a land going, to see where they end up: gates that open, lifts that travel, levers
// that change something elsewhere. This runs the real rules of the world, one step after the other.
import { fits } from '../../src/lands/kit/body.js'
import { wiresOf } from './specs.mjs'

const dt = 1 / 120
const idle = {}
// How many steps to wait for a ride to go on.
const patience = 300
const wake = { x: 1500, y: 1000 }

/** What she can pick up is not always where it was. */
export const loose = (it) => it.weight !== undefined

/**
 * @param {any} w a world of its own with this one land in it
 * @param {any} land
 * @param {string[]} gear
 */
export function prober(w, land, gear) {
  const found = [...w.found]
  // walker.mjs puts its own in the place of these.
  const { touching, hurt, forces } = w
  const solids = land.things.filter((it) => it.kind.box)
  // Every way a solid thing has been seen, as lists of boxes. The first is how it is by itself.
  const poses = new Map()

  const boxesOf = (it) =>
    it.gone
      ? []
      : [it.kind.box(it, w)]
          .flat()
          .filter(Boolean)
          .map((box) => ({ ...box, thing: it, era: it.era }))
  const same = (a, b, slack) =>
    a.length === b.length &&
    a.every((one, n) => Math.abs(one.left - b[n].left) <= slack && Math.abs(one.top - b[n].top) <= slack)

  function look(list, slack = 24) {
    for (const it of list) {
      const known = poses.get(it.id)
      const now = boxesOf(it)
      if (!known) poses.set(it.id, [now])
      else if (known.length < 12 && !known.some((one) => same(one, now, slack))) known.push(now)
    }
  }

  function set(signals) {
    Object.assign(w, { hurt, forces })
    w.restore(found)
    for (const name of signals) w.set(land, name, true)
  }
  const body = (x, y) => ({
    x,
    y,
    vx: 0,
    vy: 0,
    dir: 1,
    ground: null,
    hold: null,
    ride: null,
    buffer: 0,
    coyote: 0,
    landing: 0,
    lastFloor: y,
    low: false,
    swimming: false,
    sit: 0,
    grip: 0,
    dropping: 0,
    trail: [],
  })
  function step(h, input) {
    w.paper = w.line = null
    w.step(h, input, dt)
    w.noises.length = 0
  }
  const nearTo = (h) => solids.filter((it) => Math.abs(it.x - h.x) < 900 && Math.abs(it.y - h.y) < 620)

  /** Lets everything come to rest with these signals set, and notes where the solid things are. */
  function settle(signals) {
    set(signals)
    w.touching = () => false
    const pools = new Map()
    const rest = new Map()
    for (let y = land.top + wake.y / 2; y < land.bottom + wake.y / 2; y += wake.y)
      for (let x = land.left + wake.x / 2; x < land.right + wake.x / 2; x += wake.x) {
        const h = body(Math.min(x, land.right - 8), Math.min(y, land.bottom - 8))
        // Carried by nothing: only there so that the things around her are awake.
        h.ride = { land: land.id, step: () => null }
        const around = nearTo(h)
        if (!around.length && !land.things.some((it) => it.kind.pool)) continue
        for (let n = 0; n < 600; n++) {
          step(h, idle)
          if (n > 240 && n % 12 === 0) look(around)
        }
        for (const it of around) rest.set(it.id, boxesOf(it))
        for (const pool of w.pools) pools.set(pool.left + ',' + pool.top, { ...pool })
      }
    w.touching = touching
    for (const [id, now] of rest) {
      const others = (poses.get(id) ?? []).filter((one) => !same(one, now, 4))
      poses.set(id, [now, ...others])
    }
    return { poses, pools: [...pools.values()], on: signalsOn() }
  }

  const signalsOn = () =>
    [...w.signals]
      .filter(([name, value]) => value && name.startsWith(land.id + '/'))
      .map(([name]) => name.slice(land.id.length + 1))

  /** Whether a thing would answer now: its own signals are set, and she has what it takes. */
  function ready(it, signals) {
    if (it.mouth && !gear.includes('cable')) return false
    if (it.when === undefined) return true
    set(signals)
    w.hero = body(it.x, it.y)
    return w.meets(it)
  }

  /**
   * She does what can be done with a thing, standing at `at`: uses it, or gets on it and waits.
   * Answers with the signals that were set, where she ended up, and whether anything solid changed.
   */
  function handle(it, at, signals) {
    const sets = new Set(wiresOf(it).sets)
    const places = []
    const before = [...poses.values()].reduce((sum, list) => sum + list.length, 0)
    const tries = []
    if (at && it.kind.use && (it.hang || it.mouth)) swings(it, at, signals, places)
    if (at && it.kind.use && !loose(it)) tries.push([at.x, at.y, 'use'])
    if (it.kind.box && it.kind.step && !loose(it))
      for (const box of boxesOf(it).slice(0, 1))
        tries.push([(box.left + box.right) / 2, box.top, 'ride'])
    for (const [x, y, how] of tries)
      attempt(it, Math.round(x), Math.round(y), how, signals, sets, places)
    const after = [...poses.values()].reduce((sum, list) => sum + list.length, 0)
    return { sets, places, moved: after > before }
  }

  function attempt(it, x, y, how, signals, sets, places) {
    set(signals)
    const h = body(x, y)
    // Where she could only have crept she lies down, or she would be pushed out, past a barred door even.
    h.low = !fits(w, h, x, y)
    const watch = nearTo(h)
    for (let n = 0; n < 6; n++) step(h, idle)
    const known = new Set(signalsOn())
    const from = [h.x, h.y]
    if (how === 'use') {
      if (it.kind.prompt && !it.kind.prompt(it, w)) return
      w.operate(it)
      if (h.hold && h.hold.kind !== 'rope') return swings(it, { x, y }, signals, places)
    }
    // Rides may want to be steered: whatever still holds her after a while is given a push each way.
    const keys = [idle, { right: true }, { left: true }, { up: true, held: true }, { down: true }]
    const busy = () => h.ride || watch.some((one) => one.moving)
    // Some rides set her down on the old road or in another land.
    const away = () => !h.ride && w.plane.landAt(h.x, h.y - 8) !== land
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
      }
      if (!h.ride && how === 'use') break
      if (away()) break
    }
    for (const name of signalsOn()) if (!known.has(name)) sets.add(name)
    if (h.ground && !h.ride && !away() && Math.hypot(h.x - from[0], h.y - from[1]) > 24 && how === 'use')
      places.push(landing(h))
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
              const h = body(from.x, from.y)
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
  const landing = (h) => ({ kind: 0, x: Math.round(h.x), y: Math.round(h.y) })
  const stung = () => w.rewinding || w.reeling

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

  return { settle, ready, handle }
}
