import { emit } from '../../../lighting/lights.js'
import { turned, size, topOf, leftOf } from '../../kit/tiles.js'
import { entrust, holderOf, release } from '../../kit/parts/loads/load.js'

// A round room that turns by a quarter at a time with everybody's furniture in it. What is nailed goes round, what
// is loose stays upright and falls to whatever is the floor afterwards.
const R = Math.round
const takes = 1.6
const rests = 0.8
const side = 14
const half = (side * size) / 2
// So far she and her things may be moved to find a place, in pixels.
const aside = 24
// Furniture is less particular.
const wider = 72

/**
 * The squares of a drum after so many quarters to the right. `ladder` hangs in its upper opening. `feet` of its
 * furniture bear her once they stick out to the right.
 */
function sheets(map, ladder, feet) {
  const shod = map.map((row, r) =>
    [...row].map((one, c) => (feet.some(([u, v]) => u === c && v === r) ? 'f' : one)).join(''),
  )
  return [0, 1, 2, 3].map((n) => {
    const rows = turned(shod, n).map((row) => row.replaceAll('f', n === 3 ? '-' : '.'))
    if (!ladder || rows[0][7] !== '.') return rows
    return rows.map((row, r) => (r < 7 && row[7] === '.' ? row.slice(0, 7) + '$' + row.slice(8) : row))
  })
}

const isRock = (sign) => sign !== '.' && sign !== '$' && sign !== '-'

/** Whether something of this size, its middle at `x, y` from the middle of the drum, is only in open squares. */
function fits(rows, x, y, w, h) {
  const [left, right, top, bottom] = [x - w / 2, x + w / 2 - 1, y - h / 2, y + h / 2 - 1]
  for (let v = Math.floor((top + half) / size); v <= Math.floor((bottom + half) / size); v++)
    for (let u = Math.floor((left + half) / size); u <= Math.floor((right + half) / size); u++)
      if (isRock(rows[v]?.[u] ?? '#')) return false
  return true
}

function place(rows, x, y, w, h, most = aside) {
  let best = null
  for (let dy = -most; dy <= most; dy += 4)
    for (let dx = -most; dx <= most; dx += 4) {
      const far = Math.abs(dx) + Math.abs(dy)
      if ((best && far >= best.far) || !fits(rows, x + dx, y + dy, w, h)) continue
      best = { far, x: x + dx, y: y + dy }
    }
  return best
}

const quarterOf = (it) => ((it.quarter % 4) + 4) % 4
const about = (x, y, way) => (way > 0 ? [-y, x] : [y, -x])

// Whoever stands in one of its doors, or in a shaft it would close, keeps it where it is.
function blocked(it, { left, right, top, bottom }) {
  const [x0, x1, y0, y1] = [it.cx - half, it.cx + half, it.cy - half, it.cy + half]
  const inBox = left < x1 && right > x0 && top < y1 && bottom > y0
  const within = left >= x0 + size && right <= x1 - size && top >= y0 + size && bottom <= y1 - size
  if (inBox && !within) return true
  return it.clear.some(([a, b, c, d]) => left < c && right > a && top < d && bottom > b)
}

const boxOf = (one, w, h) => ({
  left: one.x - w / 2,
  right: one.x + w / 2,
  top: one.y - h,
  bottom: one.y,
})

/** Everything loose in it with the place it will come to, or null if something has none. */
function riders(it, w, way) {
  const rows = it.sheets[(((it.quarter + way) % 4) + 4) % 4]
  const h = w.hero
  const found = []
  const loose = w.awake.filter((one) => one.weight !== undefined && one !== w.carried && !holderOf(one))
  for (const one of [h, ...loose]) {
    const [wide, tall] = one === h ? [18, 34] : [one.w, one.h]
    const box = boxOf(one, wide, tall)
    if (blocked(it, box)) return null
    if (box.right < it.cx - half || box.left > it.cx + half) continue
    if (box.bottom < it.cy - half || box.top > it.cy + half) continue
    const [x, y] = [one.x - it.cx, one.y - tall / 2 - it.cy]
    const spot = about(x, y, way)
    const to =
      place(rows, ...spot, wide, tall) ?? (one === h ? null : place(rows, ...spot, wide, tall, wider))
    if (!to) return null
    found.push({ one, x, y, tall, to })
  }
  return found
}

// Where a rider is after a part of the turn; at the end they are moved over into their place.
function carried(it, { x, y, tall, to }, part) {
  const a = (it.way * part * Math.PI) / 2
  const [u, v] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
  const [ex, ey] = about(x, y, it.way)
  return [it.cx + u + (to.x - ex) * part, it.cy + v + (to.y - ey) * part + tall / 2]
}

const strap = { seat: (holder) => [R(holder.x), R(holder.y)] }

/** Turns it a quarter, 1 to the right and -1 to the left. False if it could not. */
export function turn(it, w, way = 1) {
  if (it.riders || it.rest > 0) return false
  const found = riders(it, w, way)
  if (!found) {
    it.jolt = 0.35
    w.call('clank', it.cx, it.cy, it, 200)
    return false
  }
  Object.assign(it, { way, part: 0, riders: found, jolt: 0 })
  const h = w.hero
  for (const rider of found) {
    if (rider.one === h) {
      it.ride = h.ride = {
        land: it.land.id,
        stance: 'stand',
        step(body) {
          ;[body.x, body.y] = carried(it, rider, it.part)
          body.vx = body.vy = 0
          body.ground = null
          body.lastFloor = body.y
        },
      }
      continue
    }
    const holder = { kind: strap, land: it.land, x: rider.one.x, y: rider.one.y, has: null }
    Object.assign(rider, { holder })
    entrust(w, rider.one, holder)
  }
  w.call('gears', it.cx, it.cy, it, 200)
  return true
}

function arrive(it, w) {
  const { land } = it
  it.quarter = (((it.quarter + it.way) % 4) + 4) % 4
  if (it.keeps) land.kept[it.keeps] = it.quarter
  w.plane.put(land, { at: it.corner, map: it.sheets[it.quarter], if: 'let' })
  for (const rider of it.riders) {
    // Whoever was wound back meanwhile is no longer in it.
    if (rider.one === w.hero && w.hero.ride !== it.ride) continue
    const [x, y] = carried(it, rider, 1)
    if (rider.holder) {
      Object.assign(rider.holder, { x, y })
      release(w, rider.one)
    }
    Object.assign(rider.one, { x: R(x), y: R(y), vx: 0, vy: 0 })
  }
  if (it.ride && w.hero.ride === it.ride) w.hero.ride = null
  Object.assign(it, { riders: null, ride: null, rest: rests, part: 0 })
  w.call('thud', it.cx, it.cy, it, 200)
  tell(it, w)
  w.save()
}

// `up` is on while its upper opening is at the top and it stands.
function tell(it, w, on = quarterOf(it) === 0) {
  if (it.sets && w.on(it.land, it.sets) !== on) w.set(it.land, it.sets, on)
}

const kind = {
  always: true,
  layer: -3,
  start(it, w) {
    Object.assign(it, { riders: null, ride: null, rest: 0, part: 0, jolt: 0, way: 1 })
    it.quarter = it.at(it.land, w)
    it.cx = leftOf(it.land.col0 + it.corner[0]) + half
    it.cy = topOf(it.land.row0 + it.corner[1]) + half
    const px = ([a, b, c, d]) => [
      leftOf(it.land.col0 + a),
      topOf(it.land.row0 + b),
      leftOf(it.land.col0 + c + 1),
      topOf(it.land.row0 + d + 1),
    ]
    it.clear = (it.shafts ?? []).map(px)
    tell(it, w)
  },
  step(it, w, dt) {
    it.rest = Math.max(0, it.rest - dt)
    it.jolt = Math.max(0, it.jolt - dt)
    if (it.riders) {
      it.part = Math.min(1, it.part + dt / takes)
      // The shell rolls under her until the pawl drops into the next notch.
      const roll = Math.sin(Math.PI * it.part)
      w.hold('rolling', {
        id: it.id,
        x: it.cx,
        y: it.cy,
        pitch: -3 + 4 * roll,
        gain: 0.55 * roll,
        range: 420,
      })
      for (const { holder, ...rider } of it.riders)
        if (holder) [holder.x, holder.y] = carried(it, rider, it.part)
      if (it.part === 1) arrive(it, w)
      return
    }
    if (!it.follow) return
    // It goes by the clock, the shorter way round.
    const off = (it.follow(w) - it.quarter + 4) % 4
    if (!off || it.rest > 0 || it.jolt > 0) return
    tell(it, w, false)
    turn(it, w, off === 3 ? -1 : 1)
  },
  light: (it) => ({ x: it.cx, y: it.cy, radius: 120 }),
  paint(it, b, w) {
    // Eased, in steps of fifteen degrees, or at once with reduced motion.
    const eased = it.part * it.part * (3 - 2 * it.part)
    const steps = w.reduced ? (it.part > 0.5 ? 6 : 0) : Math.floor(eased * 6)
    const shake = it.jolt > 0 && !w.reduced ? (Math.floor(it.jolt * 12) % 2) * it.way : 0
    it.art(b, it.cx + shake, it.cy, it.quarter * 6 + it.way * steps, w)
    emit(b.ctx, it.cx, it.cy - 10, 150, it.glow ?? 0xffb35c, 0.85)
  },
}

/**
 * - `map` 14 by 14 squares with their rim, as they are at quarter 0, open to the top and to the right
 * - `corner` column and row of its upper left square
 * - `keeps` the name in `land.kept` for the quarter it stands at, or `follow(w)`: the quarter it wants to be at
 * - `ladder` a ladder hangs from its upper opening
 * - `feet` squares of the map into which a piece of furniture stretches its feet, `[column, row]`
 * - `shafts` places outside, `[column, row, column, row]`, in which nobody may be when it turns
 * - `sets` a signal that is on while it stands at quarter 0
 * - `art(b, x, y, pose, w)` draws it; a pose is fifteen degrees
 *
 * @param {any} options
 */
export function drum({ map, corner, keeps, follow, ladder = false, feet = [], ...more }) {
  const all = sheets(map, ladder, feet)
  const at = (land, w) => (follow ? follow(w) : land.kept[keeps])
  return {
    thing: {
      kind,
      sheets: all,
      corner,
      keeps,
      follow,
      at,
      w: 2 * half,
      h: 2 * half,
      free: true,
      ...more,
    },
    /** Its squares, before anything stands there. */
    ground: (land, w) => w.plane.put(land, { at: corner, map: all[at(land, w)], if: 'let' }),
  }
}

// A cord with a brass bell-pull. Its square is where the hand takes it.
const cordKind = {
  touchedBy:{ bobbin:true, key:true },
  layer: 2,
  reach: 12,
  start(it, w) {
    it.pulled = 0
    it.drum = null
  },
  prompt: () => 'Pull',
  wants: () => 'Pull',
  use(it, w) {
    it.drum ??= it.land.things.find((one) => one.name === it.turns)
    it.pulled = 0.4
    w.noise('grip', it.x, it.y, { material: 'rope', weight: 1.4 })
    // Which way it goes, or not at all, is a matter of the wheels that drive it.
    const way = it.way ? it.way(it.land, w) : 1
    if (!way) w.noise('clack', it.x, it.y)
    else turn(it.drum, w, way)
    return 'operate'
  },
  step(it, w, dt) {
    it.pulled = Math.max(0, it.pulled - dt)
  },
  paint(it, b) {
    const down = it.pulled > 0.1 ? 4 : 0
    const [x, y] = [it.x, it.y - 6 + down]
    b.d('#17101c', x - 1, it.y - it.long, 3, it.long - 12 + down)
    b.d('#a45658', x, it.y - it.long, 1, it.long - 12 + down)
    b.d('#17101c', x - 4, y - 8, 9, 12)
    b.d('#d98a52', x - 3, y - 7, 7, 10)
    b.d('#fff0c0', x - 3, y - 7, 6, 1)
    b.d('#a8624a', x + 2, y - 6, 2, 9)
    b.d('#a45658', x - 2, y + 3, 5, 5)
  },
}

/**
 * `turns` names the drum, `long` is how many pixels of cord are to be seen, `way(land, w)` 1, -1 or 0.
 * @param {any} options
 */
export const bellCord = ({ turns, long = 56, ...more }) => ({
  kind: cordKind,
  w: 12,
  h: 40,
  free: true,
  turns,
  long,
  ...more,
})
