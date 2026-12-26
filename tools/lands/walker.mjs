// Her real body, let loose on a land. From any place she can be, `tries` runs, jumps, climbs and swims
// through walk() and tells `meet` about every square she comes to rest in. explore.mjs decides where from.
import { fits, footingAt, crouch } from '../../src/lands/kit/body.js'
import { sense } from '../../src/lands/kit/sense.js'
import { body as at } from './world.mjs'
import { ropeAt } from '../../src/lands/kit/climb.js'
import { bodily } from './poses.mjs'
import { walk } from '../../src/lands/kit/walk.js'
import {
  solid,
  ledge,
  water,
  climb,
  thorn,
  colOf,
  rowOf,
  topOf,
  leftOf,
  size,
} from '../../src/lands/kit/tiles.js'

const dt = 1 / 120
export const stand = 0
export const hang = 1
export const swim = 2
// Where her hands are on a rope: the square they are in is the one she hangs at.
export const palms = 18
// No stroke of hers is as fast as this.
const plunging = 160
// A leap that only works closer to the edge than this many pixels is a matter of luck.
const slack = 4
// Air that carries the open umbrella is left at every so many pixels of the way up, and at its top once it has
// not taken her any higher for so many steps.
const floorsOfAir = 48
const bobbing = 24
// From so far beside it she gets into it in one leap.
const beside = 100
// Where the rules look for the rope she hangs from.
const grips = [26, 18, 1]
// So many pixels up the handheld eases her where the ground of the two pages differs a little.
const ease = 10

const copy = (h) => ({
  ...h,
  hold: h.hold && { ...h.hold },
  stair: h.stair && { ...h.stair },
  beneath: undefined,
})
const none = {}
const side = (d, more) => (d ? { left: d < 0, right: d > 0, ...more } : { ...more })
// The controls are read only. Millions of steps use just these nine combinations.
const jumping = [-1, 0, 1].map((d) => [
  side(d, { jump: false, held: false }),
  side(d, { jump: false, held: true }),
  side(d, { jump: true, held: true }),
])
const jumpKeys = (d, press, held) => jumping[d + 1][press ? 2 : held ? 1 : 0]

/**
 * @param {any} w the world, with `boxes` and `awake` set to what is near
 * @param {any} land
 * @param {{ meet: Function, link: Function, brush: Function, near: Function, tools?: boolean, page?: boolean,
 *   load?: any }} on
 *   `meet(kind, h)` for a place she can stay in, answered with its number and whether it was `known`;
 *   `link(number)` for a place she would come to as before; `brush(h)` for every step, answered with the square
 *   of her feet, or -1 outside;
 *   `near(h)` before every step, so that what is around her is there;
 *   `tools` lets what she carries act, `page` lets her go on the old page, `load` is on her head. There is an old page
 *   only near what differs on it, everywhere else a place on it is the place of today
 */
export function walker(
  w,
  land,
  { meet: found, link, brush, near, tools = false, page = false, load = null },
) {
  const { plane } = w
  const stings = thorny(land)
  const differs = page ? torn(land) : null
  let hurt = false
  const { forces } = w
  const wind = (h, input, step) => {
    for (const it of w.awake) if (w.here(it)) it.kind.push(it, w, h, input, step)
    if (load) w.gear.tools.carry.forces(h, input, step)
  }
  // What throws or carries her asks whether she stands on it, not on what stands in for it here.
  const truly = (push) => (h, input, step) => {
    const stand = h.ground
    const real = stand?.real
    if (real) h.ground = real
    push(h, input, step)
    if (real && h.ground === real) h.ground = stand
  }
  // Two falls that are alike in place, speed and keys end alike. What came of each is remembered.
  let falls = new Map()
  let log = { met: [], squares: [] }
  const logs = [log]
  const meet = (kind, h) => {
    const { n, known } = found(kind, h.old && !differs?.(h) ? { ...h, old: false } : h)
    log.met.push(n)
    return known
  }
  // Every square her feet have been in since somebody asked, in the order she came through them.
  let passed = new Set()
  function pass(square) {
    if (square < 0 || square === log.squares.at(-1)) return
    log.squares.push(square)
    passed.add(square)
  }
  // Two pixels and sixteen a second make no difference worth a second look.
  const alike = (h, keys) =>
    ((((Math.round(h.x - land.left) >> 1) * 16384 + (Math.round(h.y - land.top) >> 1)) * 128 +
      ((h.vx + 1024) >> 4)) *
      128 +
      ((h.vy + 1024) >> 4)) *
      16 +
    (keys.left ? 1 : 0) +
    (keys.right ? 2 : 0) +
    (tools && keys.held ? 4 : 0) +
    (h.gliding ? 8 : 0) +
    // Halves and quarters, so as not to run out of whole numbers.
    (h.turned ? 0.5 : 0) +
    (h.old ? 0.25 : 0)
  function before(h, keys, look) {
    const state = alike(h, keys)
    const past = falls.get(state)
    if (past === undefined) falls.set(state, (logs.length - 1) * 256 + Math.min(255, log.met.length))
    // Slow as she sinks, she may well meet her own last step.
    else if (look && Math.floor(past / 256) < logs.length - 1) {
      const { met, squares } = logs[Math.floor(past / 256)]
      for (let i = past % 256; i < met.length; i++) link(met[i])
      for (const square of squares) pass(square)
      return true
    }
    return false
  }

  /** Takes the world over: nothing happens in it but her own movement. `past` is what is known of it. */
  function take(past) {
    falls = past
    w.hurt = () => {
      hurt = true
    }
    w.puff = () => null
    w.carried = load
    w.forces = truly(tools ? forces : wind)
  }
  function body(place) {
    const h = { ...at(place.x, place.y), turned: !!place.turned, carry: !!load }
    hurt = false
    w.hero = h
    near(h)
    // Whatever her tools were doing in the try before is over.
    if (tools) w.gear.drop(h)
    h.old = h.looking = !!place.old
    if (place.kind === hang) {
      const s = sense(h)
      const rope = grips.map((up) => ropeAt(w, Math.round(h.x), h.y - s * up, h.old)).find(Boolean)
      if (!rope) return null
      h.hold = { kind: 'rope', travel: 0, ...rope }
      // On a rope she comes to its middle by herself.
      h.x = rope.x
    }
    if (place.kind === swim) h.swimming = true
    if (place.kind !== stand) return h
    h.low = !fits(w, h, h.x, h.y)
    h.ground = footingAt(w, h, h.x, h.y)
    return h.ground && fits(w, h, h.x, h.y) ? h : null
  }

  // The same moment once more, with her tools put away.
  function again(h) {
    const one = copy(h)
    w.hero = one
    near(one)
    if (tools) w.gear.drop(one)
    one.old = one.looking = !!h.old
    return one
  }

  /** One step. Returns false when it hurt. */
  function step(h, input) {
    near(h)
    w.time += dt
    w.ticks++
    if (tools && !w.gear.press(h, input, dt) && input.use) w.gear.use(h)
    walk(w, h, input, dt)
    if (tools) w.gear.after(h, input, dt)
    if (stings(h)) w.danger(h)
    if (hurt) return false
    pass(brush(h))
    if (
      !load &&
      !h.hold &&
      !h.low &&
      !(h.grip > 0) &&
      ropeAt(w, Math.round(h.x), h.y - sense(h) * palms, h.old)
    )
      meet(hang, h)
    return true
  }

  /**
   * Follows `keys(n, h)` until she comes to rest somewhere after having left her place, and tells every
   * place on the way. `leaving(h)` hears of the moment the ground ends, and after `calm` steps the keys stay
   * the same.
   */
  function follow(h, keys, { most = tools ? 1500 : 420, leaving = null, calm = 0 } = {}) {
    if (!h) return
    logs.push((log = { met: [], squares: [] }))
    let square = h.ground ? spotOf(h) : null
    let best = null
    let aloft = !h.ground
    let still = 0
    const settle = () => {
      const known = best && meet(stand, best)
      best = null
      return known
    }
    for (let n = 0; n < most; n++) {
      const from = h.x
      const now = keys(n, h)
      if (!step(h, now)) return
      if (h.swimming) {
        settle()
        meet(swim, h)
        // Faster than she swims, she goes on through water with two sides and out below.
        if (Math.abs(h.vy) > plunging && w.pools.some((pool) => pool.thing?.two)) continue
        return
      }
      if (h.hold?.kind === 'rope') {
        settle()
        meet(hang, h)
        return
      }
      // Halfway up a step there is no floor at her height, so nobody can be set down there.
      if (h.hold || h.stair) continue
      if (!h.ground) {
        if (!aloft) {
          settle()
          leaving?.(h)
        }
        aloft = true
        // From `calm` on she holds the same keys until she lands.
        if (n >= calm && h.vy * sense(h) > 0 && before(h, now, n % 3 === 0)) return
        continue
      }
      const spot = spotOf(h)
      if (spot !== square || aloft) {
        if (settle() && !aloft) return
        square = spot
        best = place(h)
      } else if (best && offset(h) < offset(best)) best = place(h)
      if (aloft) {
        settle()
        return
      }
      still = Math.abs(h.x - from) < 0.05 ? still + 1 : 0
      if (still > 12) break
    }
    settle()
  }
  const spotOf = (h) =>
    colOf(h.swimming ? h.x : Math.round(h.x)) * 65536 + rowOf(h.turned ? h.y : h.y - 1)
  const place = (h) => ({ x: h.x, y: h.y, low: h.low, ground: h.ground, turned: h.turned, old: h.old })
  // How far from the middle of its square a place is.
  const offset = (p) => Math.abs(p.x - leftOf(colOf(p.x)) - size / 2)

  // Along the ground until it ends. Answers with her last moment on it, if it does, or with the one `early` pixels
  // before that.
  function along(at, d, { crawl = false, early = 0 } = {}) {
    const h = body(at)
    if (!h) return null
    let end = null
    const past = [copy(h)]
    const keys = side(d, crawl || h.low ? { down: true } : none)
    const walks = (n, now) => {
      if (early && now.ground) past.push(copy(now))
      return keys
    }
    follow(h, walks, { leaving: (now) => (end = copy(now)) })
    return end && early ? (past.findLast((one) => Math.abs(end.x - one.x) >= early) ?? null) : end
  }

  // Whether what she tries just now begins on the very last pixels of the ground.
  let brink = false

  // Along the ground and over its edge in every way she could.
  function over(at, d, crawl) {
    const end = along(at, d, { crawl })
    if (!end) return
    follow(again(end), () => none)
    follow(again(end), () => side(-d))
    if (end.low) return
    brink = true
    leap(again(end), () => d, full)
    brink = false
  }

  // Which way she steers, by the step she is in: away first, then towards; or straight up, then over.
  const steers = [
    (d) => () => d,
    (d) => (n) => (n < 36 ? 0 : d),
    (d) => (n) => (n < 14 ? -d : d),
    (d) => (n) => (n < 28 ? -d : d),
    (d) => (n) => (n < 30 ? d : 0),
  ]
  const finer = [
    ...[8, 20, 48, 60].map((turn) => (d) => (n) => (n < turn ? -d : d)),
    ...[16, 50, 64].map((turn) => (d) => (n) => (n < turn ? 0 : d)),
    ...[14, 44, 60].map((turn) => (d) => (n) => (n < turn ? d : 0)),
    ...[20, 40, 60].map((turn) => (d) => (n) => (n < turn ? d : -d)),
  ]
  const leap = (h, steer, held, calm = 40) =>
    follow(h, (n) => jumpKeys(steer(n), n === 0, n < held), { calm })
  // Held longer, Jump would open the umbrella.
  const full = tools ? 44 : 200
  // The umbrella opens at the top of a jump when she presses again.
  const float = (h, steer) => {
    let open = false
    const keys = (n, now) => {
      const press = n > 0 && !open && now.vy * sense(now) > 0
      open ||= press
      return jumpKeys(steer(n), n === 0 || press, true)
    }
    follow(h, keys, { calm: 60 })
  }

  // Whatever moves the air at a place.
  const airAt = (x, y) =>
    w.awake.find((it) => Math.abs(it.x - x) < it.w / 2 && y <= it.y + 6 && y > it.y - it.h)
  /**
   * Under the open umbrella into the air that carries her, up in its middle until she has risen by `most`, and
   * then off to the side `d`. What she comes into on the way there takes her to its top as well. Answers how far
   * it took her.
   */
  function rise(h, into, d, most) {
    let open = false
    let from = 0
    let highest = 0
    let still = 0
    let air = null
    const left = new Set()
    const keys = (n, now) => {
      const s = sense(now)
      const press = n > 0 && !open && now.vy * s > 0
      open ||= press
      const found = airAt(now.x, now.y)
      if (found && found !== air && !left.has(found) && now.gliding) {
        air = found
        from = now.y
        still = 0
      }
      const risen = air ? (from - now.y) * s : 0
      if (air) {
        still = now.vy * s < -4 ? 0 : still + 1
        if (left.size === 0) highest = Math.max(highest, risen)
        if (still > bobbing || (left.size === 0 && risen >= most)) {
          left.add(air)
          air = null
        }
      }
      const goal = air ?? (left.size ? null : into)
      const off = goal && goal.x - now.x - now.vx * 0.2
      const way = goal ? (Math.abs(off) > 6 ? Math.sign(off) : 0) : d
      return jumpKeys(way, n === 0 || press, true)
    }
    follow(h, keys, { calm: Infinity })
    return highest
  }
  function upInAir(at) {
    const near = (it) =>
      Math.abs(it.x - at.x) < it.w / 2 + beside && at.y <= it.y + 60 && at.y > it.y - it.h
    for (const into of w.awake.filter(near))
      for (const d of [-1, 1])
        for (let most = Infinity, top = 0; most > 0; most = Math.min(most, top) - floorsOfAir) {
          const h = body(at)
          if (!h || h.low || h.swimming) return
          const risen = rise(h, into, d, most)
          if (most === Infinity) top = risen
          // No more than a jump would do.
          if (top < floorsOfAir) break
        }
  }

  function jumps(at, hard) {
    for (const d of [-1, 1]) {
      for (const steer of hard ? finer : steers) {
        const h = body(at)
        if (!h || h.low) return
        leap(h, steer(d), full, hard ? Infinity : 40)
      }
      for (const held of hard ? [5, 16, 24] : [10]) {
        // What moves under her may have left her place between two tries.
        const h = body(at)
        if (h) leap(h, () => d, held)
      }
      if (!hard) continue
      // From the far ends of her square, for whatever is only just in reach.
      for (const u of [-7, 7]) {
        const h = body({ ...at, x: leftOf(colOf(at.x)) + size / 2 + u })
        if (h) for (const steer of steers) leap(again(h), steer(d), full, Infinity)
      }
    }
  }

  function dropThrough(at) {
    for (const d of [0, -1, 1]) {
      const h = body(at)
      if (h) follow(h, (n) => side(d, { drop: n === 0, down: n === 0 }))
    }
  }

  function climbing(at, off) {
    for (const keys of [{ up: true }, { down: true }]) {
      const h = body(at)
      if (!h) return
      const hands = () => rowOf(h.y - sense(h) * palms)
      const from = hands()
      for (let n = 0; n < 40; n++) {
        if (!step(h, keys)) break
        if (h.hold && hands() === from) continue
        if (h.hold) meet(hang, h)
        else if (h.ground) meet(stand, place(h))
        else follow(h, () => none)
        break
      }
    }
    if (!off) return
    for (const d of [-1, 0, 1]) {
      for (const steer of [() => d, (n) => (n < 40 ? d : 0), (n) => (n < 26 ? d : -d)])
        leap(body(at), steer, full)
      follow(body(at), (n) => side(d, { jump: n === 0, down: n === 0 }))
    }
  }

  function swimming(at, out) {
    for (const d of [-1, 0, 1])
      for (const keys of [{ up: true }, { down: true }, none]) {
        const h = body(at)
        const from = spotOf(h)
        const held = side(d, keys)
        for (let n = 0; n < 60; n++) {
          if (!step(h, held)) break
          if (!h.ground && spotOf(h) === from) continue
          if (h.swimming) meet(swim, h)
          else follow(h, () => held)
          break
        }
      }
    if (!out) return
    for (const d of [-1, 0, 1]) {
      const h = body(at)
      // Up to the surface first: only from there does a jump carry her out.
      for (let n = 0; n < 40 && h.swimming; n++) if (!step(h, none)) return
      if (!h.swimming) return
      let left = false
      const keys = (n) => jumpKeys(d, n === 0, true)
      for (let n = 0; n < 60 && !left; n++) {
        if (!step(h, keys(n))) break
        left = !h.swimming
      }
      if (left && !hurt) follow(h, () => side(d, { held: true }))
    }
  }

  // The handheld up or down where she is, by the rules of gear/handheld.js. False where there is no room for her.
  function turn(h, old) {
    const now = { ...h, old }
    const [x, y, s] = [Math.round(h.x), Math.round(h.y), sense(h)]
    for (const low of old || h.low || !h.ground ? [h.low] : [false, true])
      for (let n = 0; n <= ease; n++) {
        now.low = low
        if (!fits(w, now, x, y - s * n)) continue
        Object.assign(h, { old, looking: old, low, y: n ? y - s * n : h.y })
        if (h.hold && !grips.some((up) => ropeAt(w, x, h.y - s * up, old))) h.hold = null
        h.ground = h.hold ? null : footingAt(w, h, x, Math.round(h.y))
        return true
      }
    return false
  }
  // What comes of it: she stands or hangs there, or she falls.
  function turned(at, old) {
    for (const d of [0, -1, 1]) {
      const h = body(at)
      if (!h || !turn(h, old)) return
      if (h.hold) return void meet(hang, h)
      if (h.ground) return void meet(stand, place(h))
      follow(h, () => side(d))
    }
  }
  // With the screen before her eyes she walks slowly and neither jumps nor crawls, but a rope of the old page
  // carries her like any other.
  function look(at) {
    if (at.kind === hang) climbing(at, false)
    else if (at.kind === swim) swimming(at, false)
    else for (const d of [-1, 1]) follow(body(at), () => side(d))
    turned(at, false)
  }
  // A leap at whose top she raises the screen.
  function lookAloft(at) {
    for (const d of [-1, 0, 1]) {
      const h = body(at)
      if (!h || h.low || h.swimming) return
      let up = false
      const keys = (n, now) => {
        if (n && !up && now.vy * sense(now) >= 0) {
          up = true
          turn(now, true)
        }
        return jumpKeys(d, n === 0, true)
      }
      follow(h, keys, { calm: Infinity })
    }
  }

  return {
    take,
    body,
    /** Whether the old page differs near a place, for whoever can see it. */
    differs: (at) => !!differs?.(at),
    /** Whether she has just leapt from the very end of the ground. */
    onBrink: () => brink,
    /** The leaps over an edge once more, from a few pixels before it. */
    leapEarly(at) {
      for (const d of [-1, 1]) {
        const h = at.kind === stand && !at.old && along(at, d, { early: slack })
        if (h && !h.low) leap(again(h), () => d, full)
      }
    },
    /** The squares her feet have come through since the last time this was asked. */
    swept() {
      const squares = passed
      passed = new Set()
      return squares
    },
    step,
    follow,
    /** The moves that always pay: a few steps to each side, up and down a rope, a few strokes. */
    stroll(at) {
      if (at.old) return look(at)
      if (differs?.(at)) turned(at, true)
      if (at.kind === hang) return climbing(at, false)
      if (at.kind === swim) return swimming(at, false)
      over(at, -1)
      over(at, 1)
      const under = plane.bitsAt(colOf(at.x), rowOf(at.y))
      if (under & (ledge | climb) || w.floors.length || w.ropes.length || w.boxes.some((b) => b.ledge))
        dropThrough(at)
    },
    /** What she could do from there with the umbrella open. */
    glide(at) {
      if (at.old) return
      upInAir(at)
      for (const d of [-1, 1]) {
        for (const steer of steers) {
          const h = body(at)
          if (!h || h.low || h.swimming) return
          float(h, steer(d))
        }
        const end = at.kind === stand && along(at, d)
        if (end && !end.low) float(again(end), () => d)
      }
    },
    /** Everything she could do from there. `hard` tries many more ways to steer. */
    leap(at, hard = false) {
      if (at.kind === hang) return climbing(at, true)
      if (at.kind === swim) return swimming(at, true)
      if (at.old) return
      if (differs?.(at)) lookAloft(at)
      over(at, -1, true)
      over(at, 1, true)
      jumps(at, hard)
    },
  }
}

/** The same for whoever has been turned over: room under a roof that is level enough to walk on. */
export function ceilings(w, land, { cols, rows, bits, lean } = land.sheet) {
  const list = new Uint8Array(cols * rows)
  const h = { old: false, dropping: 0, turned: true }
  for (let r = 1; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      if (bits[i] & (solid | thorn) || !(bits[i - cols] & solid || lean[i - cols] || lean[i])) continue
      const x = leftOf(land.col0 + c)
      const y = topOf(land.row0 + r)
      for (let v = y; v < y + size && !list[i]; v++)
        for (let u = 0; u < size && !list[i]; u += 2)
          if (footingAt(w, h, x + u, v) && fits(w, h, x + u, v, crouch)) list[i] = 1
    }
  return list
}

// Whether any square around her is one of a kind, answered by one read.
function nearAny(land, test, reach) {
  const { cols, rows } = land.sheet
  const marks = new Uint8Array(cols * rows)
  let any = false
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (!test(r * cols + c)) continue
      any = true
      for (let j = Math.max(0, r - reach); j <= Math.min(rows - 1, r + reach); j++)
        marks.fill(1, j * cols + Math.max(0, c - reach), j * cols + Math.min(cols, c + reach + 1))
    }
  if (!any) return () => false
  return (h) => marks[(rowOf(h.y - 1) - land.row0) * cols + colOf(h.x) - land.col0] > 0
}
const thorny = (land) => {
  const pages = [...land.pages.values()]
  return nearAny(land, (i) => pages.some((page) => page.bits[i] & thorn), 3)
}
const torn = (land) => {
  const [now, ...others] = land.pages.values()
  const differs = (page, i) => page.bits[i] !== now.bits[i] || page.stuff[i] !== now.stuff[i]
  // What is only there today, or only then, makes a difference as well.
  const lone = new Set()
  const { cols, rows } = land.sheet
  for (const it of land.things) {
    if (!(it.era || it.page) || !bodily(it) || !Number.isFinite(it.x)) continue
    for (let y = it.y - it.h; y <= it.y; y += size)
      for (let x = it.x - it.w / 2; x <= it.x + it.w / 2; x += size) {
        const [c, r] = [colOf(x) - land.col0, rowOf(y) - land.row0]
        if (c >= 0 && c < cols && r >= 0 && r < rows) lone.add(r * cols + c)
      }
  }
  return nearAny(land, (i) => lone.has(i) || others.some((page) => differs(page, i)), 4)
}

/**
 * Every square that could hold her, if only she got there: room to stand or to crawl on something, a rope
 * or water. Asked of the ground as it is painted, because natural floors leave their squares. `old` asks whoever
 * looks through the handheld.
 */
export function goals(w, land, sheet = land.sheet, old = false) {
  const { cols, rows, bits, lean } = sheet
  const open = (c, r) => r >= 0 && r < rows && !(bits[r * cols + c] & solid)
  const list = new Uint8Array(cols * rows)
  const h = { old, dropping: 0 }
  const holds = (c, r) => {
    const x = leftOf(land.col0 + c)
    const y = topOf(land.row0 + r)
    for (let v = y + size; v > y; v--)
      for (let u = 0; u < size; u += 2)
        if (footingAt(w, h, x + u, v) && fits(w, h, x + u, v, crouch)) return true
    return false
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      if (bits[i] & thorn || !(open(c, r) || open(c, r - 1))) continue
      const floor = !open(c, r) || !open(c, r + 1) || lean[i] || lean[i + cols] || bits[i + cols] & ledge
      if (bits[i] & (water | climb) || (floor && holds(c, r))) list[i] = 1
    }
  return list
}
