import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, peach, cream, rose } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { boxFits } from '../boxes.js'
import { size } from '../tiles.js'

// What gates, switches, movers and currents have in common: four materials,
// the small iron parts they are put together from, and how a box moves with
// weight without ever squeezing anybody.
const R = Math.round

/**
 * The four materials every machine comes in, as `style`.
 * @type {Record<string, { dark: string, base: string, mid: string, light: string, rim: string }>}
 */
export const looks = {
  wood: { dark: '#3a2236', base: '#6d3945', mid: '#9f514b', light: '#c57351', rim: peach },
  iron: { dark: '#232743', base: '#454a68', mid: '#656985', light: '#928a9c', rim: '#efc49a' },
  stone: { dark: '#242644', base: '#3a3656', mid: '#555073', light: '#77708c', rim: peach },
  brass: { dark: '#562b3b', base: '#9b4c40', mid: '#c9744c', light: '#ef9954', rim: cream },
}
const mint = '#86ffdc'

/**
 * Where a thing of some squares' width belongs: its letter is the middle square,
 * or the one left of the middle. `free` keeps its top on the line of the square.
 *
 * @param {number} wide
 * @param {{ dx?: number, dy?: number }} [more]
 */
export const span = (wide, { dx = 0, dy = 0 } = {}) => ({
  w: wide * size,
  dx: dx + (wide % 2 ? 0 : size / 2),
  dy,
})

/** A drawing made once, of which any upright slice can be copied. */
export function sheet(w, h, paint, seed = 71) {
  let image = null
  return (ctx, x, y, from = 0, to = h, left = 0, right = w) => {
    if (to <= from || right <= left) return
    if (!image) {
      image = canvas(w, h)
      paint(brush(image.getContext('2d'), seed), w, h)
    }
    const wide = right - left
    ctx.drawImage(image, left, from, wide, to - from, R(x) + left, R(y) + from, wide, to - from)
  }
}

/** Keeps one drawing per name, so twenty gates of a kind share one picture. */
export function shelf(make) {
  const made = new Map()
  return (...key) => {
    const name = key.join()
    if (!made.has(name)) made.set(name, make(...key))
    return made.get(name)
  }
}

/** A slanted bar in as few strokes as it has steps. */
export function bar(b, color, x0, y0, x1, y1, thick = 1) {
  const dx = x1 - x0
  const dy = y1 - y0
  const flat = Math.abs(dx) >= Math.abs(dy)
  const steps = Math.max(1, Math.min(Math.abs(R(dx)), Math.abs(R(dy))) + 1)
  for (let i = 0; i < steps; i++) {
    const a = i / steps
    const z = (i + 1) / steps
    if (flat) {
      const from = R(Math.min(x0 + dx * a, x0 + dx * z))
      const to = R(Math.max(x0 + dx * a, x0 + dx * z))
      b.d(color, from, y0 + dy * ((a + z) / 2), Math.max(1, to - from) + (thick > 1 ? 1 : 0), thick)
    } else {
      const from = R(Math.min(y0 + dy * a, y0 + dy * z))
      const to = R(Math.max(y0 + dy * a, y0 + dy * z))
      b.d(color, x0 + dx * ((a + z) / 2), from, thick, Math.max(1, to - from) + (thick > 1 ? 1 : 0))
    }
  }
}

/** Links between two heights. `shift` slides them along. */
export function chain(b, x, from, to, shift = 0) {
  b.d(ink, x - 2, from, 5, to - from)
  const step = 6
  for (let y = from - step + (((R(shift) % step) + step) % step); y < to; y += step) {
    const top = Math.max(from, y)
    const end = Math.min(to, y + 4)
    if (end > top) b.d('#76607a', x - 1, top, 3, end - top)
    if (y + 1 >= from && y + 1 < to) b.d('#c5a597', x - 1, y + 1, 1, 1)
    if (y + 2 >= from && y + 2 < to) b.d(ink, x, y + 1, 1, 2)
    if (y + 5 >= from && y + 5 < to) b.d('#99839a', x, y + 4, 1, 2)
  }
}

/** Hemp between two heights, with a whipping now and then. */
export function rope(b, x, from, to, shift = 0) {
  b.d('#452b3e', x - 1, from, 3, to - from)
  b.d('#d48a59', x, from, 1, to - from)
  for (let y = from + (((R(shift) % 23) + 23) % 23); y < to - 1; y += 23) b.d(peach, x - 1, y, 3, 1)
}

/** A toothed wheel seen from the front, at one of twelve angles. */
export const cog = shelf((r, style) => {
  const { dark, base, mid, light, rim } = looks[style]
  const wide = 2 * r + 7
  const teeth = Math.max(8, 4 * R(r / 4))
  const turn = (2 * Math.PI) / teeth
  const poses = Array.from({ length: 12 }, (_, pose) =>
    sheet(wide, wide, (b) => {
      const m = r + 3
      const angle = (pose * turn) / 12
      for (let i = 0; i < teeth; i++) {
        const u = m + (r + 0.5) * Math.cos(angle + i * turn)
        const v = m + (r + 0.5) * Math.sin(angle + i * turn)
        b.d(ink, u - 2, v - 2, 5, 5)
        b.d(v < m ? light : mid, u - 1, v - 1, 3, 3)
      }
      b.disk(ink, m, m, r)
      b.disk(base, m, m, r - 1)
      b.disk(mid, m - 1, m - 1, r - 2)
      if (r > 7) {
        b.disk(dark, m, m, r - 4)
        for (let i = 0; i < 3; i++) {
          const a = angle * (teeth / 6) + (i * Math.PI) / 3
          const [u, v] = [(r - 4) * Math.cos(a), (r - 4) * Math.sin(a)]
          bar(b, light, m - u, m - v, m + u, m + v, 2)
        }
      }
      for (let i = -r + 2; i < r - 2; i++)
        if (i % 5) b.d(rim, m + i * 0.7, m - Math.sqrt((r - 1) ** 2 - (i * 0.7) ** 2))
      b.disk(ink, m, m, 2)
      b.d(rim, m - 1, m - 1, 2, 2)
    }),
  )
  return (b, x, y, angle) => {
    const pose = ((R((angle / turn) * 12) % 12) + 12) % 12
    poses[pose](b.ctx, R(x) - r - 3, R(y) - r - 3)
  }
})

/** A small lamp in a socket: mint when something runs, dull when it does not. */
export function pilot(b, x, y, on) {
  b.d(ink, x - 3, y - 4, 7, 8)
  b.d(on ? '#3d9c8d' : '#3a3656', x - 2, y - 3, 5, 5)
  b.d(on ? mint : '#555073', x - 2, y - 3, 4, 4)
  b.d(on ? '#eafff6' : '#8b7f97', x - 1, y - 2, 2, 2)
  b.d('#9b4c40', x - 3, y + 2, 7, 2)
  b.d(rose, x - 2, y + 2, 4, 1)
  if (on) emit(b.ctx, x, y - 1, 30, cool, 0.6)
}

/** A bolted iron plate with a peach edge, for whatever sits on a wall. */
export function casing(b, x, y, w, h, style) {
  const { dark, base, mid, light, rim } = looks[style]
  b.d(ink, x, y + 1, w, h - 2)
  b.d(ink, x + 1, y, w - 2, h)
  b.d(base, x + 1, y + 1, w - 2, h - 2)
  b.d(mid, x + 1, y + 1, w - 4, Math.max(2, h * 0.45))
  b.d(dark, x + 1, y + h - 3, w - 2, 2)
  b.d(light, x + 1, y + 2, 1, h - 6)
  b.d(rim, x + 2, y + 1, w - 4, 1)
  for (const u of [3, w - 5]) if (h > 9) b.d(light, x + u, y + h - 5, 2, 1)
}

/** The surface of a deck `w` pixels wide and a square thick, its upper left corner at (3, 1). */
const drawDeck = {
  wood(b, w, c) {
    b.d(ink, 5, 9, w - 4, 8)
    for (const u of [6, w - 8]) {
      b.d(c.dark, u, 9, 6, 7)
      b.d(c.base, u, 9, 4, 6)
      b.d(c.mid, u, 9, 1, 6)
    }
    b.d(c.dark, 12, 11, w - 20, 3)
    b.d(c.base, 12, 11, w - 20, 1)
    b.d(ink, 2, 0, w + 2, 10)
    for (let u = 0; u < w; u += 16) {
      const wide = Math.min(16, w - u) - 1
      b.d(c.base, 3 + u, 1, wide, 8)
      b.d(c.mid, 3 + u, 1, wide, 6)
      b.d(c.light, 3 + u, 1, 4 + b.rnd() * 8, 4)
      b.d(c.rim, 3 + u, 1, wide, 1)
      b.d(ink, 5 + u, 5, 1, 1)
      b.d(ink, 1 + u + wide, 5, 1, 1)
      if (b.rnd() < 0.4) b.d(c.base, 6 + u + b.rnd() * 5, 3, 4, 1)
    }
  },
  iron(b, w, c) {
    b.d(ink, 2, 0, w + 2, 8)
    b.d(c.base, 3, 1, w, 6)
    b.d(c.mid, 3, 1, w, 4)
    b.d(c.rim, 3, 1, w, 1)
    for (let u = 4; u < w; u += 8) b.d(c.light, 3 + u, 4, 2, 1)
    // A truss carries the plate.
    for (let u = 0; u < w - 7; u += 16) {
      bar(b, ink, 4 + u, 7, 12 + u, 15, 3)
      bar(b, ink, 12 + u, 15, 20 + u, 7, 3)
      bar(b, c.light, 5 + u, 7, 12 + u, 14)
      bar(b, c.mid, 12 + u, 14, 19 + u, 7)
    }
    b.ctx.clearRect(w + 4, 0, 40, 20)
    b.d(ink, 6, 13, w - 6, 4)
    b.d(c.base, 7, 14, w - 8, 2)
    b.d(c.light, 7, 14, w - 12, 1)
  },
  stone(b, w, c) {
    for (let u = 0; u < w; u++) {
      const edge = Math.min(u, w - 1 - u)
      const deep = R(15 - Math.max(0, 4 - edge) * 1.4 + Math.sin(u * 0.41) * 0.9)
      const lip = edge < 2 ? 2 - edge : 0
      b.d(ink, 3 + u, lip, 1, deep + 2 - lip)
      b.d(c.dark, 3 + u, 1 + lip, 1, deep - 1 - lip)
      b.d(c.base, 3 + u, 1 + lip, 1, deep - 4 - lip + (u % 7 < 3 ? 1 : 0))
      b.d(c.mid, 3 + u, 1 + lip, 1, 5 + Math.sin(u * 0.7))
      b.d(c.rim, 3 + u, 1 + lip)
      if (u % 23 < 8) b.d(c.light, 3 + u, 2 + lip)
    }
    b.d(ink, 2, 3, 1, 9)
    b.d(ink, w + 3, 3, 1, 9)
    for (let u = 19; u < w - 8; u += 21 + R(b.rnd() * 8)) {
      bar(b, ink, 3 + u, 5, 1 + u, 9)
      bar(b, ink, 1 + u, 9, 4 + u, 12)
    }
  },
  brass(b, w, c) {
    b.d(ink, 3, 0, w, 16)
    b.d(ink, 2, 1, w + 2, 13)
    b.d(c.dark, 3, 1, w, 14)
    b.d(c.base, 3, 1, w, 11)
    b.d(c.mid, 3, 1, w, 7)
    b.d(c.light, 3, 3, w, 2)
    b.d(c.rim, 3, 1, w, 1)
    for (let u = 0; u <= w - 6; u += Math.max(12, (w - 6) / Math.max(1, R((w - 6) / 24)))) {
      b.d(ink, 2 + u, 0, 8, 17)
      b.d(c.base, 3 + u, 1, 6, 15)
      b.d(c.light, 3 + u, 1, 3, 14)
      b.d(cream, 3 + u, 1, 5, 1)
      b.d(ink, 5 + u, 10, 2, 2)
    }
  },
}

/** A standing surface one square thick; `deck(wide, style)(ctx, left, top)`. */
export const deck = shelf((wide, style) => {
  const draw = sheet(wide + 6, 18, (b) => drawDeck[style](b, wide, looks[style]), 400 + wide)
  return (ctx, x, y, left = 0, right = wide + 6) => draw(ctx, x - 3, y - 1, 0, 18, left, right)
})

/** The nearest ground below or roof above a point, within some squares, or null. */
export function floorUnder(w, x, y, squares = 12) {
  for (let v = R(y); v < y + squares * size; v++) if (w.plane.filled(x, v, v + 1)) return v
  return null
}
export function roofOver(w, x, y, squares = 14) {
  for (let v = R(y); v > y - squares * size; v--) if (w.plane.filled(x, v - 1, v)) return v
  return null
}

// Would the thing, moved this far, run into something that is not riding on it,
// or press what rides on it against the rock?
function clear(w, it, dx, dy) {
  for (const box of w.boxes) {
    const { thing } = box
    if (thing === it ? box.ledge : !w.rests(thing, it)) continue
    const [left, right] = [box.left + dx, box.right + dx]
    const [top, bottom] = [box.top + dy, box.bottom + dy]
    if (thing !== it && !openRock(w, left, top, right, bottom)) return false
    for (const other of w.boxes) {
      if (other.ledge || other.thing === it || w.rests(other.thing, it)) continue
      if (other.left >= right || other.right <= left || other.top >= bottom || other.bottom <= top)
        continue
      // What already overlaps was built that way.
      if (
        other.left < box.right &&
        other.right > box.left &&
        other.top < box.bottom &&
        other.bottom > box.top
      )
        continue
      return false
    }
  }
  return true
}

function openRock(w, left, top, right, bottom) {
  for (let x = left; x < right; x += 6) if (w.plane.filled(x, top, bottom)) return false
  return !w.plane.filled(right - 1, top, bottom)
}

/**
 * Moves a solid thing with everything on it, and answers whether it could. It
 * stays where it is rather than squeeze her, a crate or whoever rides on it.
 */
export function slide(w, it, x, y) {
  const dx = R(x) - R(it.x)
  const dy = R(y) - R(it.y)
  if ((dx || dy) && !clear(w, it, dx, dy)) return false
  if (w.glide(it, x, y)) return true
  // With one foot on firm ground she stays behind when the floor sinks away.
  const h = w.hero
  if (dy <= 0 || h.ground !== it) return false
  h.ground = null
  return w.glide(it, x, y)
}

/** The same for what never waits, a seat on a wheel: whoever does not fit is left behind. */
export function sweep(w, it, x, y) {
  if (slide(w, it, x, y)) return
  if (w.hero && w.rests(w.hero.ground, it)) w.hero.ground = null
  for (const other of w.awake) if (other.under === it) other.under = null
  w.glide(it, x, y)
}

/** A load remembers where it sits on what carries it. Whoever moves it there says so. */
export function reseat(other, it) {
  if (!('seatX' in other)) return
  other.seatX = other.x - R(it.x)
  other.seatY = other.y - R(it.y)
}

/** Carries whatever rests on a thing sideways, whole pixels at a time, as far as there is room. */
export function carryLoad(w, it, dx) {
  const step = Math.sign(dx)
  for (const other of w.awake) {
    if (other.under !== it || other === w.carried) continue
    for (let n = 0; n !== dx; n += step) {
      const x = other.x + step
      if (!boxFits(w, other, x - other.w / 2, other.y - other.h, x + other.w / 2, other.y)) break
      if (!slide(w, other, x, other.y)) break
      reseat(other, it)
    }
  }
}

/**
 * The first time something moves out of her sight, the camera takes a look, if it is no farther than the
 * camera can travel there and back.
 */
export function reveal(w, it, x = it.x, y = it.y - it.h / 2) {
  const h = w.hero
  if (it.shown || !h || (Math.abs(x - h.x) < 290 && Math.abs(y - h.y) < 150)) return
  if (Math.hypot(x - h.x, y - h.y) > 1600) return
  it.shown = true
  w.glance(x, y)
}

/** Dust where something heavy meets the ground. */
export const dust = (w, x, y, wide = 10, count = 8) =>
  w.puff({
    x,
    y: y - 1,
    vx: 0,
    vy: -14,
    spread: 26,
    wide,
    count,
    colors: ['#bf7161', '#77708c', '#555073'],
  })

/** Moves a value towards a goal, never past it. */
export const toward = (value, goal, most) => value + Math.max(-most, Math.min(most, goal - value))

/** One step of a spring that swings a little past its goal; keeps its speed in `it[name + 'V']`. */
export function spring(it, name, goal, dt, stiff = 260, damp = 15) {
  const speed = name + 'V'
  it[speed] = (it[speed] ?? 0) + ((goal - it[name]) * stiff - (it[speed] ?? 0) * damp) * dt
  it[name] += it[speed] * dt
}
