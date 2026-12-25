import { ink, plum, violet, rose, peach, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../paint/raster.js'
import { still } from '../paint/decor.js'

// Moving air in open country. Nobody sees wind, so everything it is about to
// touch shows it first: grass bows, washing lifts, leaves set off. Only then
// does it push.
const R = Math.round
const S = Math.sin
const usual = 160
// Grass knows this many seconds before she does.
const notice = 0.7

function inside(it, x, y) {
  return Math.abs(x - it.x) < it.w / 2 && y <= it.y + 6 && y > it.y - it.h
}

/** How hard the air blows at a place, in pixels a second; the sign is its direction. */
export function windAt(w, x, y) {
  let sum = 0
  for (const it of w.awake) sum += it.kind.wind?.(it, x, y) ?? 0
  return sum
}

// Where the ground lies under every few pixels, so grass grows on the slopes.
function lawn(it, w, gap) {
  const blades = []
  for (let x = it.x - it.w / 2 + 3; x < it.x + it.w / 2 - 2; x += gap) {
    const u = R(x + speck(R(x), 1) * gap)
    let y = R(it.y) - 40
    while (y < it.y + 60 && !w.plane.filled(u, y, y + 1)) y++
    const open = y > it.y - 40 && y < it.y + 60 && !w.plane.wet(u, y - 2)
    if (open) blades.push({ x: u, y, tall: 6 + R(speck(u, 2) * 9), tone: R(speck(u, 3) * 2) })
  }
  return blades
}

// Air that reaches far up has to be awake before she is anywhere near its foot.
const aloft = (kind, h) => (h > 500 ? { ...kind, always: true } : kind)

const wind = {
  layer: -1,
  wind: (it, x, y) => (inside(it, x, y) ? it.dir * it.speed * it.lean : 0),
  start(it, w) {
    it.lean = it.power = 0
    it.flown = false
    it.blades = it.grass ? lawn(it, w, 5) : []
    // Leaves keep their place in the wind, not on the ground.
    it.run = 0
  },
  step(it, w, dt) {
    const [blow, rest] = it.rhythm ?? [1, 0]
    const round = blow + rest
    const at = (((w.time + it.late) % round) + round) % round
    const on = w.meets(it)
    // A gust comes in three parts: a warning, the blow itself, and a breath after.
    const warned = on && (!rest || at < blow || at > round - notice)
    const blowing = on && (!rest || at < blow)
    it.lean += ((warned ? (blowing ? 1 : 0.5) : 0) - it.lean) * Math.min(1, dt * (warned ? 6 : 3))
    it.power += ((blowing ? 1 : 0) - it.power) * Math.min(1, dt * (blowing ? 7 : 5))
    if (it.power < 0.02 && !blowing) {
      it.power = 0
      it.flown = false
    }
    it.run += it.dir * it.speed * (0.05 + 0.95 * it.lean) * dt * 0.9
    if (blowing && !it.heard) w.noise('wind', it.x, it.y - it.h / 2, { seconds: blow })
    it.heard = blowing
  },
  push(it, w, h, input, dt) {
    if (!it.power || !inside(it, h.x, h.y - 12)) return
    const { umbrella, cable } = w.gear.tools
    const full = it.dir * it.speed
    const strong = it.speed / usual
    if (h.gliding) {
      if (it.speed >= 300 && it.power > 0.7 && !it.flown) {
        it.flown = true
        umbrella.flip(h)
      }
      // Leaning along with the wind she is a little faster than it.
      const own = 60 * (Number(!!input.right) - Number(!!input.left))
      h.vx += (full + own - h.vx) * Math.min(1, 6 * it.power * dt)
      // Tied to the ground she is a kite.
      if (cable.tight(h)) h.vy -= 1500 * strong * it.power * dt
    } else if (h.hold) {
      h.vx += full * 1.3 * it.power * dt
    } else if (h.ground && !h.low) {
      // On her feet it is only a bother: slower against it, quicker along with it.
      const along = h.vx * it.dir
      const most = 196 * (1 - Math.min(0.75, 0.24 * strong) * it.power)
      if (along < -most) h.vx = -most * it.dir
      else if (along > 150) h.vx = Math.max(along, 196 + 40 * strong * it.power) * it.dir
    } else if (!h.ground && !h.swimming) {
      h.vx += full * 1.5 * it.power * dt
    }
  },
  paint(it, b, w) {
    const still = w.reduced
    const wave = still ? 0 : w.time * 7 * it.dir
    const left = -b.ctx.getTransform().e
    const right = left + b.ctx.canvas.width
    for (const { x, y, tall, tone } of it.blades) {
      if (x < left - 20 || x > right + 20) continue
      // Bowing runs through the grass as a wave, not all at once.
      const bow = it.lean * (0.75 + (still ? 0 : 0.35 * S(x * 0.045 - wave)))
      const idle = still ? 0 : 0.12 * S(w.time * 1.3 + x * 0.21)
      blade(b, x, y, tall, (it.dir * bow + idle) * Math.min(1.4, 0.5 + it.speed / 260), it.tones, tone)
    }
    if (!it.leaves) return
    streaks(it, b)
    drift(it, b, w)
  },
}

function blade(b, x, y, tall, lean, tones, tone) {
  let last = x
  for (let i = 0; i < tall; i += 2) {
    const u = i / tall
    const px = R(x + lean * tall * 0.95 * u * u)
    const py = y - R(i * (1 - 0.35 * Math.abs(lean) * u))
    b.d(tones[u > 0.65 ? 2 : u > 0.3 ? 1 : 0], Math.min(px, last), py - 2, 1 + Math.abs(px - last), 2)
    last = px
  }
  if (tone === 2) b.d(tones[3], last, y - R(tall * (1 - 0.35 * Math.abs(lean))) - 2, 2, 2)
}

// Long thin lines where the air is fastest.
function streaks(it, b) {
  if (it.power < 0.3) return
  const count = R(it.w / 90)
  for (let n = 0; n < count; n++) {
    const speed = 1.7 + speck(n, 5) * 0.8
    const u = wrap(it.run * speed + speck(n, 6) * it.w * 3, it.w * 1.6)
    const long = R((16 + speck(n, 7) * 26) * it.power)
    if (u + long > it.w) continue
    const y = R(it.y - 14 - speck(n, 8) * (it.h - 24))
    const x = R(it.x - it.w / 2 + u)
    b.d('#8d88a8', x, y, long, 1)
    b.d('#c3bfd6', x + (it.dir > 0 ? long - 6 : 0), y, 6, 1)
  }
}

const wrap = (x, n) => ((x % n) + n) % n

function drift(it, b, w) {
  const count = Math.min(26, R((it.w * it.h) / 5200))
  for (let n = 0; n < count; n++) {
    const pace = 0.7 + speck(n, 9) * 0.6
    const u = wrap(it.run * pace + speck(n, 10) * it.w, it.w)
    // Leaves lie about until something lifts them.
    if (speck(n, 11) > 0.25 + it.lean) continue
    const y = R(
      it.y -
        10 -
        speck(n, 12) * (it.h - 26) * (0.35 + 0.65 * it.lean) +
        5 * S(u * 0.05 + n * 2) * (w.reduced ? 0 : 1),
    )
    const x = R(it.x - it.w / 2 + u)
    if (w.plane.filled(x, y, y + 1)) continue
    if (it.leaves === 'seeds') {
      b.d(cream, x, y, 1, 1)
      b.d('#c3bfd6', x - 1, y - 2, 3, 1)
      b.d('#8d88a8', x, y - 1, 1, 1)
      continue
    }
    const flat = Math.floor(u / 14 + n) % 3
    const [dark, light] = n % 3 ? ['#a45658', '#ed965b'] : ['#52734f', '#8fbf6a']
    b.d(dark, x - 1, y, flat ? 4 : 2, flat === 1 ? 2 : 1)
    b.d(light, x, y - (flat === 2 ? 1 : 0), flat ? 2 : 1, 1)
  }
}

/**
 * Wind over open ground, `w` by `h` px, standing on its letter. Without an umbrella it is only a
 * bother; under an open one it carries her along at nearly its own speed.
 *
 * dir     1 to the right, -1 to the left
 * speed   160 is a good breeze, 240 a strong one; from 300 on it blows the umbrella inside out
 *         once a gust, so she drops eight squares before it catches again
 * rhythm  `[seconds it blows, seconds it rests]`; leave it out for wind that never stops.
 *         Grass and washing lean 0.7 s before each gust
 * late    seconds to shift the rhythm by, so two winds can take turns
 * when    signals it waits for
 * leaves  true, 'seeds', or false for none; `grass: false` where there is nothing to grow on;
 *         `tones` recolours the grass: root, middle, tip, seed head
 *
 * How far a glide goes for every square it falls: 2.3 squares in still air, 3 with a wind of 160
 * behind her, 3.7 with one of 240, and 1.8 and 3 when she only lets herself be carried. Against a
 * wind of 160 she hangs on the spot. A leap over level ground is 14 squares with the umbrella
 * opened at its top, 8 without it.
 * With the cable plugged in at the ground and the umbrella open, a wind of 160 lifts her like a kite.
 * @param {any} [options]
 */
export const gust = ({
  w = 480,
  h = 200,
  dir = 1,
  speed = usual,
  rhythm = null,
  late = 0,
  leaves = true,
  grass = true,
  tones = ['#3a2f4c', '#a45658', '#ed965b', '#ffcc87'],
  ...more
} = {}) => ({ kind: aloft(wind, h), w, h, dir, speed, rhythm, late, leaves, grass, tones, ...more })

// ---- warm air ----

const vent = still(46, 12, (b) => {
  b.rock(9, 12, 9, 8)
  b.rock(37, 12, 9, 9)
  b.rock(23, 12, 13, 5)
  b.d(ink, 13, 7, 20, 4)
  b.d('#a45658', 15, 8, 16, 2)
  b.d('#ed965b', 17, 8, 12, 1)
  b.d(peach, 20, 8, 5, 1)
  b.d(peach, 4, 4, 6, 1)
  b.d(peach, 34, 3, 6, 1)
})

const column = {
  layer: -1,
  start(it) {
    it.power = 0
  },
  step(it, w, dt) {
    it.power += ((w.meets(it) ? 1 : 0) - it.power) * Math.min(1, dt * 3)
  },
  push(it, w, h, input, dt) {
    if (it.power < 0.3 || !inside(it, h.x, h.y)) return
    if (!h.gliding) return w.gear.tools.umbrella.fill()
    // It thins out near its top, where she bobs until she leans away.
    const up = it.y - h.y
    const force = it.power * Math.min(1, (it.h - up) / 34)
    h.vy += (-(it.rise + 34) - h.vy) * Math.min(1, 9 * force * dt)
  },
  light: (it) =>
    it.source === 'vent' && it.power > 0.3 ? { x: it.x, y: it.y - 6, radius: 40, hot: true } : null,
  paint(it, b, w) {
    const x = R(it.x)
    const y = R(it.y)
    if (it.source === 'vent') {
      vent(b.ctx, x, y + 2)
      if (it.power > 0.1) emit(b.ctx, x, y - 6, 34, undefined, 0.7 * it.power)
    }
    if (it.power < 0.05) return
    haze(it, b, w)
    seeds(it, b, w)
  },
}

// Warm air bends what is behind it: short curved strokes that climb.
function haze(it, b, w) {
  const t = w.reduced ? 0 : w.time
  const count = R(it.h / 34)
  for (let n = 0; n < count; n++) {
    const u = wrap(t * 0.55 * (it.rise / 90) + n / count, 1)
    const wide = it.w * (0.3 + 0.16 * u)
    const y = it.y - 8 - u * (it.h - 14)
    const x = it.x + (speck(n, 21) - 0.5) * 2 * wide
    const long = R(22 * Math.min(1, 4 * (1 - u)) * it.power)
    for (let i = 0; i < long; i++)
      b.d(u < 0.35 ? rose : u < 0.7 ? violet : plum, x + 1.6 * S(i * 0.24 + n + t * 2), y - i, 1, 1)
  }
}

function seeds(it, b, w) {
  const t = w.reduced ? 0 : w.time
  const count = Math.min(22, R(it.h / 13))
  for (let n = 0; n < count; n++) {
    const u = wrap(t * (it.rise / it.h) * (0.6 + 0.5 * speck(n, 31)) + speck(n, 32), 1)
    const top = Math.min(1, 5 * (1 - u))
    if (top * it.power < 0.3) continue
    const sway = S(u * 9 + n * 1.7 + t * 0.6)
    const x = R(it.x + sway * it.w * (0.18 + 0.24 * u))
    const y = R(it.y - 6 - u * (it.h - 10))
    if (it.source === 'vent' && n % 3 === 0 && u < 0.6) {
      b.d(u < 0.3 ? peach : '#ed965b', x, y, 1, 1)
      continue
    }
    b.d('#8d88a8', x, y - 1, 1, 2)
    b.d(cream, x - 1, y - 2, 3, 1)
    if (n % 2) b.d(cream, x, y - 3, 1, 1)
  }
}

/**
 * A column of warm air, `w` wide. Under an open umbrella it lifts her at `rise` px a second to
 * about `h` px above its foot, where it thins out and she bobs; she keeps her way when she leaves
 * it, so from the top she glides 2.3 squares for every square the column is high.
 * In it a held Jump opens the umbrella as soon as she falls, so a jump from the ground is enough.
 *
 * source  'vent' draws a warm crack between stones; 'none' when a fire or a chimney is there already
 * when    signals it waits for
 * @param {any} [options]
 */
export const thermal = ({ w = 56, h = 180, rise = 90, source = 'vent', ...more } = {}) => ({
  kind: aloft(column, h),
  w,
  h,
  rise,
  source,
  ...more,
})

// ---- what shows it ----

const cloths = [
  { wide: 15, tall: 17, tones: ['#fff3bb', '#e0b58a', '#a9706a'], kind: 'shirt' },
  { wide: 21, tall: 21, tones: ['#a9d3d8', '#5b8ba5', '#3a5478'], kind: 'sheet' },
  { wide: 7, tall: 14, tones: ['#e58a6a', '#a45658', '#6d3945'], kind: 'sock' },
  { wide: 7, tall: 12, tones: ['#ffcc87', '#c57351', '#6d3945'], kind: 'sock' },
  { wide: 14, tall: 19, tones: ['#8fbf9a', '#4d8a80', '#2f4f63'], kind: 'trousers' },
]

const laundry = {
  layer: -2,
  start(it) {
    it.lift = 0
  },
  step(it, w, dt) {
    const pull = windAt(w, it.x, it.y - it.up + 12) / usual
    const goal = Math.max(-1.5, Math.min(1.5, pull))
    it.lift += (goal - it.lift) * Math.min(1, dt * 4)
  },
  paint(it, b, w) {
    const l = R(it.x - it.w / 2)
    const r = R(it.x + it.w / 2)
    const y = R(it.y) - it.up
    for (const x of [l, r]) {
      const foot = footOf(it, w, x)
      b.d(ink, x - 3, y - 6, 6, foot - y + 7)
      b.d('#694459', x - 2, y - 5, 4, foot - y + 5)
      b.d(rose, x - 2, y - 5, 1, foot - y + 5)
      b.d(peach, x - 3, y - 6, 6, 1)
      b.d(ink, x - 6, y - 3, 12, 3)
      b.d('#9f514b', x - 5, y - 3, 10, 2)
    }
    const sag = (x) => 5 * 4 * ((x - l) / (r - l)) * (1 - (x - l) / (r - l))
    for (let x = l; x <= r; x += 4) b.d('#d48a59', x, y + sag(x), 4, 1)
    let x = l + 9
    for (let n = 0; x + cloths[(n + it.first) % cloths.length].wide < r - 5; n++) {
      const cloth = cloths[(n + it.first) % cloths.length]
      garment(b, x, y + R(sag(x + cloth.wide / 2)), cloth, it, w, n)
      x += cloth.wide + 6
    }
  },
}

function footOf(it, w, x) {
  it.feet ??= new Map()
  if (!it.feet.has(x)) {
    let y = R(it.y) - 24
    while (y < it.y + 40 && !w.plane.filled(x, y, y + 1) && !w.plane.boards(x, y)) y++
    it.feet.set(x, y)
  }
  return it.feet.get(x)
}

// Cloth hangs in rows, and every row is blown a little further than the one above.
function garment(b, x, y, { wide, tall, tones, kind }, it, w, n) {
  const t = w.reduced ? 0 : w.time
  const flutter = Math.min(1, Math.abs(it.lift))
  const drop = 1 - 0.42 * flutter
  let last = -1
  for (let i = 0; i < tall; i++) {
    const u = i / tall
    const row = R(i * drop)
    if (row === last) continue
    last = row
    const wave = S(t * (3 + 5 * flutter) - i * 0.5 + n) * (0.4 + 1.5 * flutter) * u
    const px = R(x + it.lift * tall * 0.62 * u * u ** 0.4 + wave)
    const [from, to, gap] = cut(kind, wide, u)
    const tone = tones[i === 0 ? 0 : wave > 0.5 ? 0 : wave < -0.6 || u > 0.86 ? 2 : 1]
    b.d(ink, px + from - 1, y + row, to - from + 2, 2)
    b.d(tone, px + from, y + row, to - from, 1)
    b.d(tones[0], px + from, y + row, 2, 1)
    if (gap) b.d(ink, px + (wide >> 1) - 1, y + row, 2, 1)
  }
  for (const u of kind === 'sock' ? [3] : [1, wide - 3]) {
    b.d(ink, x + u - 1, y - 2, 3, 4)
    b.d(peach, x + u, y - 2, 1, 3)
  }
}

function cut(kind, wide, u) {
  if (kind === 'shirt') return u < 0.4 ? [0, wide] : [3, wide - 3]
  if (kind === 'trousers') return [1, wide - 1, u > 0.35]
  if (kind === 'sock') return u > 0.65 ? [0, wide] : [0, wide - 3]
  return [0, wide]
}

/**
 * A line of washing between two posts, `w` wide and `up` px high. It lifts with any `gust` it
 * stands in, a moment before the gust can be felt. `first` chooses which piece hangs first.
 * @param {any} [options]
 */
export const washing = ({ w = 112, up = 58, first = 0, ...more } = {}) => ({
  kind: laundry,
  w,
  h: up,
  up,
  first,
  ...more,
})
