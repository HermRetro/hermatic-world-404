import { prints } from '../texts.js'
import { inBelfry } from '../tower/way.js'

// The bell of the belfry. A stroke is remembered by its moment: behind that moment it has been rung, before it it
// has not been yet, and whenever T comes past, it rings again. At T 30 the bell falls on the floor, mouth down,
// and from then on it only says "tock".
const R = Math.round
const [ink, dark, body, light, rim] = ['#2a2440', '#8f4d49', '#c57351', '#d99a5f', '#ffe3a3']
const high = 42
const drop = { at: 30, lasts: 0.75, far: 104 }
/** No stroke yet. Far enough before everything that no ring of it is left. */
export const never = -99
const swings = 5

const half = (v) => R(7 + 12 * (v / high) ** 0.7 + (v > 34 ? (v - 34) * 0.6 : 0))
const fallen = (t) => {
  const u = Math.max(0, Math.min(1, (t - drop.at) / drop.lasts))
  return R(drop.far * u * u)
}

/** Where the bell hung at a time, in pixels of the world. */
export function placeOf(land, t) {
  const [col, row] = inBelfry(3.5, 3.6, t)
  return [land.left + col * 16, land.top + row * 16]
}

const ringing = (it, w) => {
  const [x, y] = placeOf(it.land, it.land.kept.t)
  w.call('bell', x, y, it, 260, { sound: 'great-bell', shown: true })
}

const kind = {
  always: true,
  layer: -2,
  reach: 10,
  touchedBy: { fork: true, bobbin: true },
  acceptsTool: (it) => it.land.kept.t < drop.at,
  toolPoint: (it) => ({ x: it.x, y: it.y - 34 }),
  start: (it) => (it.was = it.land.kept.t),
  step(it, w) {
    const { t, rung } = it.land.kept
    if (it.was < rung && t >= rung) ringing(it, w)
    if (it.was < drop.at + drop.lasts && t >= drop.at + drop.lasts) {
      w.call('thud', it.x, it.y + 32, it, 260)
      if (!w.reduced) w.shake = 0.12
    }
    it.was = t
  },
  prompt: () => 'Ring',
  wants: () => 'Ring',
  use(it, w) {
    const { kept } = it.land
    if (kept.t >= drop.at) {
      w.noise('hollow', it.x, it.y)
      it.tocked = w.time
      w.say([prints.fallenBell], it)
      return 'operate'
    }
    kept.rung = kept.t
    ringing(it, w)
    return 'operate'
  },
  paint(it, b, w) {
    const { t, rung } = it.land.kept
    const [x, y] = [R(it.x), R(it.y) - it.h]
    const age = t - rung
    // It swings by T, so it hangs askew for as long as she stands.
    const swing =
      age >= 0 && age < swings && t < drop.at
        ? 7 * Math.cos(age * 5) * (1 - age / swings) * (w.reduced ? 0.4 : 1)
        : 0
    yoke(b, x, y)
    const down = fallen(t)
    const jolt = w.time - (it.tocked ?? -9) < 0.12 ? 1 : 0
    if (!down) rope(b, x, y + high + 12, 62, swing)
    shape(b, x + jolt, y + 9 + down, swing, down > 0)
  },
}

// Two timbers under the roof, let into the wall, with an iron strap.
function yoke({ d }, x, y) {
  d(ink, x - 30, y - 8, 60, 12)
  d('#5a3142', x - 30, y - 7, 60, 10)
  d(light, x - 30, y - 7, 60, 1)
  d(dark, x - 30, y - 6, 60, 3)
  for (const u of [-22, 18]) d(ink, x + u, y - 8, 3, 12)
}

function rope({ d }, x, y, long, swing) {
  for (let v = 0; v < long; v++) {
    const u = x + R(swing * (1.5 - v / long))
    d(ink, u - 1, y + v, 4, 1)
    d(v % 4 < 2 ? '#e9c98f' : '#c99e78', u, y + v, 2, 1)
  }
  const u = x + R(swing * 0.5)
  d(ink, u - 3, y + long, 8, 9)
  d(dark, u - 2, y + long, 6, 8)
  d(rim, u - 2, y + long, 6, 1)
}

function shape({ d, disk }, x, y, swing, stands) {
  if (!stands) {
    const c = x + R(swing * 1.5)
    disk(ink, c, y + high + 1, 5, 4)
    disk(dark, c, y + high + 1, 4, 3)
  }
  d(ink, x - 4, y - 6, 9, 7)
  d(body, x - 3, y - 5, 7, 5)
  for (let v = 0; v < high; v++) {
    const h = half(v)
    const u = x + R((swing * v) / high)
    d(ink, u - h - 1, y + v, 2 * h + 3)
    d(body, u - h, y + v, 2 * h + 1)
    d(light, u - h + 1, y + v, R(h * 0.7))
    d(rim, u - h + 2, y + v, v % 7 < 5 ? 2 : 1)
    d(dark, u + R(h * 0.4), y + v, h - R(h * 0.4) + 1)
    if (v === 7 || v === 31 || v === 33) d(dark, u - h, y + v, 2 * h + 1)
  }
  const h = half(high - 1)
  d(ink, x - h - 1 + R(swing), y + high, 2 * h + 3)
}

/** Hangs over its square; the rope with its handle reaches down to it. */
export const bell = () => ({ kind, id: 'bell', free: true, w: 34, h: 156 })
