// Her real body, let loose on a land. From any place she can be, `tries` runs, jumps, climbs and swims
// through walk() and tells `meet` about every square she comes to rest in. explore.mjs decides where from.
import { fits, footingAt, crouch, sense } from '../../src/lands/kit/body.js'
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

/**
 * The ground of a land counted ahead, so asking whether a stretch of a pixel column is free costs two
 * reads. The answers are plane.filled's own.
 */
export function counted(land, filled) {
  const { left, top, right, bottom, sheet, col0, row0 } = land
  const wide = right - left
  const tall = bottom - top + 1
  const sum = new Uint16Array(wide * tall)
  const { cols, rows, bits, lean } = sheet
  const full = (c, r) => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return 1
    const i = r * cols + c
    return lean[i] ? -1 : bits[i] & solid
  }
  const plain = new Int8Array(cols * rows)
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const own = full(c, r)
      const same =
        own >= 0 && [-1, 0, 1].every((j) => [-1, 0, 1].every((i) => full(c + i, r + j) === own))
      plain[r * cols + c] = same ? own : -1
    }
  for (let c = 0; c < cols; c++)
    for (let u = 0; u < size; u++) {
      const x = c * size + u
      let n = 0
      for (let r = 0; r < rows; r++) {
        const known = plain[r * cols + c]
        const y = topOf(row0 + r)
        for (let v = 0; v < size; v++) {
          n += known >= 0 ? known : Number(filled(leftOf(col0 + c) + u, y + v, y + v + 1))
          sum[x * tall + r * size + v + 1] = n
        }
      }
    }
  return (px, from, to, old) => {
    const x = px - left
    if (old || x < 0 || x >= wide || from < top || to > bottom) return filled(px, from, to, old)
    return sum[x * tall + to - top] > sum[x * tall + from - top]
  }
}

const copy = (h) => ({ ...h, hold: h.hold && { ...h.hold } })
const none = {}
const side = (d, more) => (d ? { left: d < 0, right: d > 0, ...more } : { ...more })

/**
 * @param {any} w the world, with `boxes` and `awake` set to what is near
 * @param {any} land
 * @param {{ meet: Function, link: Function, brush: Function, tools?: boolean, page?: boolean, over?: boolean }} on
 *   `meet(kind, h)` for a place she can stay in, answered with its number and whether it was `known`;
 *   `link(number)` for a place she would come to as before; `brush(h)` for every step;
 *   `tools` lets what she carries act, `page` lets her walk through the old page, `over` says that something
 *   here turns her over: then a long fall may go right through water
 */
export function walker(
  w,
  land,
  { meet: found, link, brush, tools = false, page = false, over: turns = false },
) {
  const { plane } = w
  const stings = thorny(land)
  const differs = page ? torn(land) : null
  let hurt = false
  const { forces } = w
  const wind = (h, input, step) => {
    for (const it of w.awake) it.kind.push(it, w, h, input, step)
  }
  // Two falls that are alike in place, speed and keys end alike. What came of each is remembered.
  let falls = new Map()
  let log = []
  const logs = [log]
  const meet = (kind, h) => {
    const { n, known } = found(kind, h)
    log.push(n)
    return known
  }
  // Two pixels and sixteen a second make no difference worth a second look.
  const alike = (h, keys) =>
    ((((Math.round(h.x - land.left) >> 1) * 16384 + (Math.round(h.y - land.top) >> 1)) * 128 +
      ((h.vx + 1024) >> 4)) *
      128 +
      ((h.vy + 1024) >> 4)) *
      32 +
    (keys.left ? 1 : 0) +
    (keys.right ? 2 : 0) +
    (tools && keys.held ? 4 : 0) +
    (h.gliding ? 8 : 0) +
    (h.turned ? 16 : 0)
  function before(h, keys, look) {
    const state = alike(h, keys)
    const past = falls.get(state)
    if (past === undefined) falls.set(state, (logs.length - 1) * 256 + Math.min(255, log.length))
    // Slow as she sinks, she may well meet her own last step.
    else if (look && Math.floor(past / 256) < logs.length - 1) {
      for (const n of logs[Math.floor(past / 256)].slice(past % 256)) link(n)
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
    w.forces = tools ? forces : wind
  }
  function body(place) {
    const h = {
      x: place.x,
      y: place.y,
      vx: 0,
      vy: 0,
      dir: 1,
      ground: null,
      hold: null,
      buffer: 0,
      coyote: 0,
      landing: 0,
      lastFloor: place.y,
      low: false,
      swimming: false,
      sit: 0,
      grip: 0,
      dropping: 0,
      trail: [],
      turned: !!place.turned,
    }
    hurt = false
    w.hero = h
    // Whatever her tools were doing in the try before is over.
    if (tools) w.gear.drop(h)
    if (place.kind === hang) {
      h.hold = { kind: 'rope', travel: 0 }
      // On a rope she comes to its middle by herself.
      h.x = leftOf(colOf(place.x)) + size / 2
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
    if (tools) w.gear.drop(one)
    return one
  }

  /** One step. Returns false when it hurt. */
  function step(h, input) {
    w.time += dt
    w.ticks++
    if (tools && !w.gear.press(h, input, dt) && input.use) w.gear.use(h)
    walk(w, h, input, dt)
    if (tools) w.gear.after(h, input, dt)
    if (stings(h)) w.danger(h)
    if (hurt) return false
    brush(h)
    if (!h.hold && !h.low && !(h.grip > 0) && plane.rope(Math.round(h.x), h.y - palms)) meet(hang, h)
    return true
  }

  /**
   * Follows `keys(n, h)` until she comes to rest somewhere after having left her place, and tells every
   * place on the way. `leaving(h)` hears of the moment the ground ends, and after `calm` steps the keys stay
   * the same.
   */
  function follow(h, keys, { most = tools ? 1500 : 420, leaving = null, calm = 0 } = {}) {
    logs.push((log = []))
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
        // Faster than she swims she goes on through and out at the other side.
        if (turns && Math.abs(h.vy) > plunging) continue
        return
      }
      if (h.hold?.kind === 'rope') {
        settle()
        meet(hang, h)
        return
      }
      if (h.hold) continue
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
  const spotOf = (h) => (colOf(h.x) * 65536 + rowOf(h.turned ? h.y : h.y - 1)) * 2 + (h.turned ? 1 : 0)
  const place = (h) => ({ x: h.x, y: h.y, low: h.low, ground: h.ground, turned: h.turned })
  // How far from the middle of its square a place is.
  const offset = (p) => Math.abs(p.x - leftOf(colOf(p.x)) - size / 2)

  // Along the ground until it ends. Answers with her last moment on it, if it does.
  function along(at, d, crawl = false) {
    const h = body(at)
    if (!h) return null
    let end = null
    const keys = side(d, crawl || h.low ? { down: true } : none)
    follow(h, () => keys, { leaving: (now) => (end = copy(now)) })
    return end
  }

  // Along the ground and over its edge in every way she could.
  function over(at, d, crawl) {
    const end = along(at, d, crawl)
    if (!end) return
    follow(again(end), () => none)
    follow(again(end), () => side(-d))
    if (!end.low) leap(again(end), () => d, full)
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
    follow(h, (n) => side(steer(n), { jump: n === 0, held: n < held }), { calm })
  // Held longer, Jump would open the umbrella.
  const full = tools ? 44 : 200
  // The umbrella opens at the top of a jump when she presses again.
  const float = (h, steer) => {
    let open = false
    const keys = (n, now) => {
      const press = n > 0 && !open && now.vy > 0
      open ||= press
      return side(steer(n), { jump: n === 0 || press, held: true })
    }
    follow(h, keys, { calm: 60 })
  }

  function jumps(at, hard) {
    for (const d of [-1, 1]) {
      for (const steer of hard ? finer : steers) {
        const h = body(at)
        if (!h || h.low) return
        leap(h, steer(d), full, hard ? Infinity : 40)
      }
      for (const held of hard ? [5, 16, 24] : [10]) leap(body(at), () => d, held)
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
      const from = rowOf(h.y - palms)
      for (let n = 0; n < 40; n++) {
        if (!step(h, keys)) break
        if (h.hold && rowOf(h.y - palms) === from) continue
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
      const keys = (n) => side(d, { jump: n === 0, held: true })
      for (let n = 0; n < 60 && !left; n++) {
        if (!step(h, keys(n))) break
        left = !h.swimming
      }
      if (left && !hurt) follow(h, () => side(d, { held: true }))
    }
  }

  // Along the old page with the screen before her eyes, and out of it wherever there is room for her. She
  // walks slowly there and does not jump.
  function lookThrough(at, d) {
    const h = body(at)
    if (!h) return
    const now = { ...h, old: false }
    h.old = h.looking = true
    if (!fits(w, h, h.x, h.y)) return
    let square = spotOf(h)
    for (let n = 0; n < 1400; n++) {
      const x = h.x
      if (!step(h, side(d)) || (h.ground && Math.abs(h.x - x) < 0.05)) return
      if (!h.ground || spotOf(h) === square) continue
      square = spotOf(h)
      Object.assign(now, { x: h.x, y: h.y })
      const [u, v] = [Math.round(h.x), Math.round(h.y)]
      if (!fits(w, now, u, v)) continue
      now.ground = footingAt(w, now, u, v)
      if (now.ground) meet(stand, place(now))
    }
  }

  return {
    take,
    body,
    step,
    follow,
    /** The moves that always pay: a few steps to each side, up and down a rope, a few strokes. */
    stroll(at) {
      if (at.kind === hang) return climbing(at, false)
      if (at.kind === swim) return swimming(at, false)
      over(at, -1)
      over(at, 1)
      const under = plane.bitsAt(colOf(at.x), rowOf(at.y))
      if (under & (ledge | climb)) dropThrough(at)
      if (differs?.(at)) for (const d of [-1, 1]) lookThrough(at, d)
    },
    /** What she could do from there with the umbrella open. */
    glide(at) {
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
      over(at, -1, true)
      over(at, 1, true)
      jumps(at, hard)
    },
  }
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
const thorny = (land) => nearAny(land, (i) => land.sheet.bits[i] & thorn, 3)
const torn = (land) => {
  const [now, ...others] = land.pages.values()
  const differs = (page, i) => page.bits[i] !== now.bits[i] || page.stuff[i] !== now.stuff[i]
  return nearAny(land, (i) => others.some((page) => differs(page, i)), 4)
}

/**
 * Every square that could hold her, if only she got there: room to stand or to crawl on something, a rope
 * or water. Asked of the ground as it is painted, because natural floors leave their squares. With `turned`
 * every square where she could hang by her feet.
 */
export function goals(w, land, turned = false) {
  const { cols, rows, bits, lean } = land.sheet
  const open = (c, r) => r >= 0 && r < rows && !(bits[r * cols + c] & solid)
  const list = new Uint8Array(cols * rows)
  const h = { old: false, dropping: 0, turned }
  const holds = (c, r) => {
    const x = leftOf(land.col0 + c)
    const y = topOf(land.row0 + r)
    // Feet stand on the upper edge of what carries them, or hang from its lower edge.
    const first = turned ? size - 1 : size
    for (let v = y + first; v > y + first - size; v--)
      for (let u = 0; u < size; u += 2)
        if (footingAt(w, h, x + u, v) && fits(w, h, x + u, v, crouch)) return true
    return false
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      if (turned) {
        if (
          open(c, r) &&
          !(bits[i] & thorn) &&
          !(open(c, r - 1) && open(c - 1, r - 1) && open(c + 1, r - 1))
        )
          if (holds(c, r)) list[i] = 1
        continue
      }
      if (bits[i] & thorn || !(open(c, r) || open(c, r - 1))) continue
      const floor = !open(c, r) || !open(c, r + 1) || lean[i] || lean[i + cols] || bits[i + cols] & ledge
      if (bits[i] & (water | climb) || (floor && holds(c, r))) list[i] = 1
    }
  return list
}
