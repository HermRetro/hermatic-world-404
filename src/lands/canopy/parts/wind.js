import { size } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { col0, left, row0, top, yOf } from '../squares.js'

// The wind of this land blows in lanes: some rows, a direction, a speed. It never pauses, but it breathes, and all
// lanes breathe together: a gust is a wave that runs along them, so one sees it come before one feels it. Rock and
// trunks stop it, and so do crowns of leaves. Whoever wants to know asks `windAt(w, x, y)` of the kit.
const R = Math.round
/** Pixels a second at which a gust runs along a lane. */
const pace = 300
// Every so many seconds another gust sets out.
const every = 7
const calm = 0.8
const fading = 0.6

const wrap = (x, n) => ((x % n) + n) % n
const ease = (u) => u * u * (3 - 2 * u)

/** How hard it blows `along` pixels from where the lane begins: 0.8 between gusts, up to 1.2 in one. */
function breath(time, along) {
  const at = time - along / pace
  const n = Math.floor(at / every)
  const late = speck(n, 1) * 2.4
  const u = (at - n * every - late) / 3.4
  if (u <= 0 || u >= 1) return calm
  const rise = u < 0.18 ? ease(u / 0.18) : ease(1 - (u - 0.18) / 0.82)
  return calm + (0.22 + 0.18 * speck(n, 2)) * rise
}

/**
 * How much of a gust there is in a lane over a place in the world, 0 between two gusts and 1 in a strong one. Whoever
 * shows the wind without standing in it, a crown behind the boards or one far away, asks for this.
 */
export const gustIn = (it, x) =>
  it.still ? 0.4 : (breath(it.time, alongOf(it, (x - left) / size)) - calm) / 0.4

/** The rows a crown or a curtain takes up now, as `[first, last + 1]` in squares, with fractions. */
function rowsOf({ bough, over = 2, under = 2, rows }) {
  const tip = bough.homeRow + bough.sunk
  return rows ? [tip + rows[0], tip + rows[1]] : [tip - over, tip + under + 1]
}
const covers = (stop, row) => {
  const [from, to] = rowsOf(stop)
  return row + 0.5 > from - 0.1 && row + 0.5 < to + 0.1
}

// The rows of a lane in one column. Where it changes its height it does so over six columns.
function spanAt(it, col) {
  const { parts } = it
  for (const [n, [from, to, first, last]] of parts.entries()) {
    if (col < Math.min(from, to) || col >= Math.max(from, to) + 1) continue
    const next = parts[n + 1]
    const rest = (to + (it.dir > 0 ? 1 : 0) - col) * it.dir
    if (!next || rest > 6) return [first, last + 1]
    const u = 1 - rest / 6
    return [first + (next[2] - first) * u, last + 1 + (next[3] - last) * u]
  }
  return null
}

const partAt = (it, col) =>
  it.parts.find(([from, to]) => col >= Math.min(from, to) && col < Math.max(from, to) + 1)
/** How much of the wind gets this far in one row, 0 to 1. */
function reaches(it, col, row) {
  let left = 1
  for (const stop of it.stops) {
    if ((col - stop.face) * it.dir < 0) continue
    left *= 1 - (stop.shade[row] ?? 0)
  }
  return left
}
const alongOf = (it, col) => (col - it.begin) * it.dir * size

/** What blows at a place, in px a second to the right. */
function blows(it, x, y) {
  const col = (x - left) / size
  const row = Math.floor((y - top) / size)
  const part = partAt(it, col)
  if (!part || row < part[2] || row > part[3]) return 0
  return it.dir * it.strong * reaches(it, col, row) * (it.still ? 1 : breath(it.time, alongOf(it, col)))
}

function shut(it, stop, dt) {
  const { bough, shade } = stop
  if (!bough) return
  const part = partAt(it, stop.face)
  const cut = it.open?.() ? () => false : (row) => covers(stop, row)
  for (let row = part[2]; row <= part[3]; row++) {
    // A gap of a single row lets nothing through.
    const gap = !cut(row) && (row === part[2] || cut(row - 1)) && (row === part[3] || cut(row + 1))
    const all = cut(row) || (gap && (cut(row - 1) || cut(row + 1)))
    const step = dt / fading
    shade[row] += Math.max(-step, Math.min(step, Number(all) - shade[row]))
  }
}

// Where wind strikes a wall or a crown it climbs, up to three rows over it.
function lifts(it, h) {
  const col = (h.x - left) / size
  const row = (h.y - 12 - top) / size
  for (const [from, to, first, last] of it.climbs)
    if (col >= from && col < to + 1 && row >= first && row < last + 1) return row - first
  for (const stop of it.stops) {
    if (!stop.bough || !stop.shade.some((one) => one > 0.6)) continue
    const before = (stop.face - col) * it.dir
    const high = Math.max(3, rowsOf(stop)[0] - 3)
    const part = partAt(it, stop.face)
    if (before >= 0 && before < 3 && row >= high && row < part[3] + 1) return row - high
  }
  return null
}

const kind = {
  always: true,
  layer: 3,
  wind: blows,
  start(it) {
    it.time = it.run = 0
    it.strong = it.speed
    it.begin = it.parts[0][0] + (it.dir > 0 ? 0 : 1)
    const end = it.parts.at(-1)
    it.long = alongOf(it, end[1] + (it.dir > 0 ? 1 : 0))
    it.stops = it.crowns.map(({ on, wide = 3, ...more }) => ({
      ...more,
      on,
      wide,
      bough: null,
      face: 0,
      shade: new Float32Array(80),
    }))
  },
  step(it, w, dt) {
    it.time = w.time
    it.still = w.reduced
    const wild = ['wind', 'storm'].includes(w.weather()) ? 40 : 0
    it.strong += (it.speed + wild - it.strong) * Math.min(1, dt)
    it.run += it.strong * dt
    for (const stop of it.stops) {
      if (!stop.bough) {
        stop.bough = it.land.things.find((one) => one.name === stop.on)
        stop.bough.homeRow = R((stop.bough.homeY - top) / size)
        const tip = (stop.bough.x + (stop.bough.dir * stop.bough.w) / 2 - left) / size
        stop.face = tip - it.dir * stop.wide
        for (const row of stop.shade.keys()) stop.shade[row] = Number(covers(stop, row))
      }
      shut(it, stop, dt)
    }
    const h = w.hero
    if (!h) return
    const force = it.still ? 1 : Math.abs(blows(it, h.x, h.y - 16)) / it.strong
    if (force > 1 && !it.heard) w.noise('wind', h.x - it.dir * 90, h.y - 30, { seconds: 2 })
    it.heard = force > 0.95
  },
  push(it, w, h, input, dt) {
    const now = blows(it, h.x, h.y - 14)
    if (h.gliding) {
      const high = lifts(it, h)
      if (high !== null) h.vy += (-(120 * Math.min(1, high / 2 + 0.1)) - h.vy) * Math.min(1, 9 * dt)
      if (!now) return
      const own = 60 * (Number(!!input.right) - Number(!!input.left))
      h.vx += (now + own - h.vx) * Math.min(1, 6 * dt)
      return
    }
    if (lifts(it, h) !== null) w.gear.tools.umbrella.fill()
    if (!now) return
    const against = h.vx * it.dir < 0
    if (h.hold) h.vx += now * 0.8 * dt
    else if (against && !h.aloft && !h.swimming) {
      // On her feet it is a bother, and it takes a little of every jump.
      const most = 196 * (1 - (h.ground ? 0.17 : 0.08) * Math.abs(now / 200))
      if (Math.abs(h.vx) > most) h.vx = -most * it.dir
    } else if (h.ground && (it.dir > 0 ? input.right : input.left) && Math.abs(h.vx) > 150 && !h.low) {
      h.vx = it.dir * Math.max(Math.abs(h.vx), 196 + Math.abs(now) * 0.1)
    }
  },
  paint(it, b, w) {
    const from = -b.ctx.getTransform().e
    const to = from + b.ctx.canvas.width
    streaks(it, b, from, to)
    leaves(it, b, w, from, to)
  },
}

// Where something that drifts in the lane is: `along` it, and how high in it from 0 to 1.
function spot(it, along, high) {
  const x = left + (it.begin + (it.dir * along) / size) * size
  const col = (x - left) / size
  const span = spanAt(it, col)
  if (!span) return null
  const row = span[0] + 0.2 + (span[1] - span[0] - 0.4) * high
  return { x: R(x), y: R(yOf(0) + row * size), far: reaches(it, col, Math.floor(row)) }
}

/** @type {[string, string][]} */
const tones = [
  ['#3a7a55', '#b9c46a'],
  ['#9f514b', '#ffcc87'],
  ['#6fa05c', '#ffe59a'],
  ['#703a48', '#d48a59'],
]
function leaves(it, b, w, from, to) {
  const count = R(it.long / 36)
  for (let n = 0; n < count; n++) {
    const quick = 0.75 + speck(n, 9) * 0.5
    const along = wrap(it.run * quick + speck(n, 10) * it.long, it.long)
    const x = left + it.begin * size + it.dir * along
    if (x < from - 8 || x > to + 8) continue
    const gust = it.still ? 0.5 : (breath(it.time, along) - calm) / 0.3
    // Between gusts only every third one is up.
    if (speck(n, 11) > 0.34 + gust) continue
    const sway = it.still ? 0 : Math.sin(along * 0.035 + n * 2.1) * 0.07
    const at = spot(it, along, Math.max(0, Math.min(1, speck(n, 12) + sway)))
    if (!at || at.far < 0.5 || w.plane.filled(at.x, at.y, at.y + 1)) continue
    leaf(b, at.x, at.y, Math.floor(along / 15 + n) % 4, tones[n % 4], it.dir)
  }
}

function leaf(b, x, y, turn, [dark, light], dir) {
  if (turn === 0) {
    b.d(dark, x - 2, y, 5, 2)
    b.d(light, x - 1, y, 3, 1)
  } else if (turn === 2) {
    b.d(dark, x - 1, y - 1, 2, 4)
    b.d(light, x, y - 1, 1, 2)
  } else {
    const s = turn === 1 ? dir : -dir
    b.d(dark, x - 1, y, 3, 2)
    b.d(light, x + s, y - 1, 2, 1)
    b.d(dark, x - 2 * s, y + 1, 1, 1)
  }
}

// Long thin lines, only where a gust is just passing. They lie where the lane is open and end at the crown.
function streaks(it, b, from, to) {
  const count = R(it.long / 64)
  for (let n = 0; n < count; n++) {
    const along = wrap(it.run * (1.25 + speck(n, 5) * 0.4) + speck(n, 6) * it.long, it.long)
    const x = left + it.begin * size + it.dir * along
    if (x < from - 60 || x > to + 60) continue
    const gust = it.still ? 0.6 : (breath(it.time, along) - calm) / 0.3
    if (gust < 0.3) continue
    const long = R((18 + speck(n, 7) * 40) * Math.min(1, gust))
    const high = speck(n, 8)
    for (let u = 0; u < long; u += 6) {
      const at = spot(it, along - u, high)
      if (!at || at.far < 0.6) continue
      b.d(u < 12 ? '#e9c9b4' : '#8f7f9b', at.x, at.y, 6, 1)
    }
  }
}

/**
 * One lane of wind. All places are squares of the land.
 *
 * - `parts` one after the other in the direction it blows: `[from, to, first row, last row]`
 * - `speed` px/s, below 260: a gust adds a fifth, and from 300 on it would turn her umbrella over
 * - `crowns` what can stand in it: `{ on: name of a bough, wide }`; its crown of five rows, or with
 *   `rows: [first, last]` whatever hangs under its tip. `wide` columns before the tip it begins
 * - `climbs` where it strikes a wall and goes up: `[from, to, first row, last row]`, first is the highest
 * - `open` true once nothing holds it any more
 *
 * @param {any} options
 */
export const lane = ({ parts, dir, speed, crowns = [], climbs = [], ...more }) => {
  const cols = parts.flatMap(([from, to]) => [from, to])
  const rows = parts.flatMap(([, , first, last]) => [first, last])
  const [a, z] = [Math.min(...cols), Math.max(...cols) + 1]
  const [up, down] = [Math.min(...rows), Math.max(...rows) + 1]
  return {
    kind,
    free: true,
    x: ((a + z) / 2 + col0) * size,
    y: (down + row0) * size + 4,
    w: (z - a) * size,
    h: (down - up) * size,
    parts,
    dir,
    speed,
    crowns,
    climbs,
    ...more,
  }
}
