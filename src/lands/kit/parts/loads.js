import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'
import { boxFits, shove, stature } from '../body.js'

// Everything she can lift onto her headphones, and the places that wait for it.
// A load is a plain box to the rest of the world: it falls, floats, rides on
// whatever is under it and calls out 'thud' when it lands. Whoever hears that
// finds in `by.speed` how hard it struck and in `by.weight` how heavy it is.
const gravity = 900
const fastest = 460
const R = Math.round
const edge = 4
const over = 10

// The drawings by name, so a place can show what it is missing.
const shapes = new Map()

function shapeOf(name, w, h, paint) {
  const known = shapes.get(name)
  if (known?.paint === paint) return known
  const shape = { paint, w, h, image: null, shades: new Map() }
  shapes.set(name, shape)
  return shape
}

function imageOf(shape) {
  if (shape.image) return shape.image
  shape.image = canvas(shape.w + 2 * edge, shape.h + over)
  const ctx = shape.image.getContext('2d')
  ctx.translate(edge, over)
  shape.paint(brush(ctx, 71), shape.w, shape.h)
  return shape.image
}

// Only its outline and its hollow, for a wall where something used to stand.
function shadeOf(shape, color) {
  let shade = shape.shades.get(color)
  if (shade) return shade
  const image = imageOf(shape)
  shade = canvas(image.width, image.height)
  const ctx = shade.getContext('2d')
  ctx.drawImage(image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, image.width, image.height)
  shape.shades.set(color, shade)
  return shade
}

/** Draws rows of signs a pixel at a time; `mirrored` turns them round. */
function plot(b, rows, tones, x = 0, y = 0, mirrored = false) {
  for (const [j, row] of rows.entries())
    for (let i = 0; i < row.length; i++) {
      const tone = tones[row[mirrored ? row.length - 1 - i : i]]
      if (tone) b.d(tone, x + i, y + j)
    }
}

const span = (it) => [it.x - it.w / 2, it.y - it.h, it.x + it.w / 2, it.y]
const free = (w, it) => boxFits(w, it, ...span(it))

// What carries it: another thing, the ground, or null for nothing.
const soil = { kind: 'ground' }
function footing(w, it) {
  const [left, , right, y] = span(it)
  for (const b of w.boxes)
    if (b.thing !== it && b.top === y && b.left < right && b.right > left) return b.thing ?? soil
  for (const x of [left + 1, it.x, right - 1]) if (w.plane.boards(x, y)) return soil
  return boxFits(w, it, left, y, right, y + 1) ? null : soil
}

// Should something close around it, it comes out at the nearest gap, upwards first.
function loosen(w, it, reach = 64) {
  const { x, y } = it
  for (let n = 1; n <= reach; n++) {
    for (const [i, j] of [
      [0, -n],
      [-n, 0],
      [n, 0],
      [-n, -n],
      [n, -n],
      [0, n],
    ]) {
      it.x = x + i
      it.y = y + j
      if (free(w, it)) return
    }
  }
  it.x = x
  it.y = y
}

// One move, with whoever stands on it. Being held up by her counts as a bump.
function move(w, it, dx, dy) {
  const { x, y } = it
  const hit = shove(w, it, dx, dy)
  if ((it.x === x && it.y === y) || !w.boxes.some((b) => b.thing === it)) return hit
  const to = [it.x, it.y]
  it.x = x
  it.y = y
  return w.glide(it, ...to) ? hit : { hitX: true, hitY: true }
}

// The ground under its two lower corners, to lean on a slope instead of
// standing on one toe. Past an edge it stays level.
function lean(w, it) {
  const at = (x) => {
    for (let n = 0; n <= 14; n++) if (w.plane.filled(x, it.y + n, it.y + n + 1)) return n
    return null
  }
  const a = it.under === soil ? at(it.x - it.w / 2 + 1) : null
  const b = a === null ? null : at(it.x + it.w / 2 - 2)
  const level = b === null || Math.abs(a - b) < 2
  it.leanA = level ? 0 : a
  it.leanB = level ? 0 : b
}
const sunk = (it) => R(((it.leanA ?? 0) + (it.leanB ?? 0)) / 2)

// Lifts, plates and other loads, as opposed to plain ground.
const carries = (under) => !!under && under !== soil && !under.gone
const seatOn = (it, under) => [R(under.x) + it.seatX, R(under.y) + it.seatY]

function drift(w, it, level, dt) {
  const deep = it.y - level
  if (it.kind.floats) {
    // Half in the water, and a little deeper with somebody on it.
    const draft = it.h * 0.55 + Math.min(4, 3 * w.load(it))
    it.vy += (clamp((draft - deep) * 7, -110, 90) - it.vy) * Math.min(1, dt * 7)
  } else it.vy += (58 - it.vy) * Math.min(1, dt * 9)
  it.vx -= it.vx * Math.min(1, dt * 1.6)
}

function slide(it, dt) {
  const slope = ((it.leanB ?? 0) - (it.leanA ?? 0)) / it.w
  const { rolls } = it.kind
  if (Math.abs(slope) > (rolls ? 0.14 : 0.62)) {
    const goal = Math.sign(slope) * (rolls ? 130 : 46)
    it.vx += clamp(goal - it.vx, -300 * dt, 300 * dt)
  } else {
    const rub = (rolls ? 90 : 620) * dt
    it.vx -= clamp(it.vx, -rub, rub)
  }
}

function splash(w, it) {
  w.call('splash', it.x, it.y, it, 160 + 40 * it.weight)
  w.puff({
    x: it.x,
    y: it.y - 2,
    vy: -70,
    spread: 34,
    wide: it.w / 2,
    count: 9,
    gravity: 320,
    colors: ['#a5f3ee', '#5fb7c6', cream],
  })
}

function strike(w, it, speed) {
  it.speed = speed
  it.kind.onLand?.(it, w, speed)
  if (speed < 110) return
  if (it.kind.breaks && speed > 285) return shatter(w, it)
  w.call('thud', it.x, it.y - it.h / 2, it, 110 + speed * 0.45)
  w.puff({ x: it.x, y: it.y - 1, vy: -14, spread: 20, wide: it.w / 2, count: 3 + 2 * it.weight })
}

function shatter(w, it) {
  it.broken = true
  w.call('crack', it.x, it.y - it.h / 2, it, 240)
  const colors = it.kind.shards
  w.puff({
    x: it.x,
    y: it.y - 6,
    vy: -80,
    spread: 80,
    count: 12,
    size: 2,
    gravity: 420,
    life: 0.8,
    colors,
  })
  if (it.holds) it.spilled = w.add(it.land, { ...it.holds, x: it.x, y: it.y })
}

/**
 * One step of falling, floating, sliding and riding along. Give any thing with
 * `x, y, w, h`, `weight` and a `kind` to it and it behaves like a load.
 */
export function tumble(it, w, dt) {
  it.vx ??= 0
  it.vy ??= 0
  const { under } = it
  if (carries(under)) {
    const [x, y] = seatOn(it, under)
    // What it lay on went on its way while nobody was near.
    if (Math.abs(x - it.x) + Math.abs(y - it.y) > 24) Object.assign(it, { x, y })
    else if (x !== it.x || y !== it.y) move(w, it, x - it.x, y - it.y)
  }
  if (!free(w, it)) loosen(w, it)

  const level = w.levelAt(it.x, it.y - 1)
  if (level !== null && !it.wet && it.vy > 90) splash(w, it)
  it.wet = level !== null
  if (it.wet) drift(w, it, level, dt)
  const held = it.vy >= 0 ? footing(w, it) : null
  if (held && !(it.wet && it.kind.floats)) {
    it.vy = it.restY = 0
    if (!it.wet) slide(it, dt)
  } else if (!it.wet) it.vy = Math.min(fastest, it.vy + gravity * dt)

  const { vx, vy, x, y } = it
  const { hitX, hitY } = vx || vy ? move(w, it, vx * dt, vy * dt) : {}
  if (hitX) {
    it.vx = Math.abs(vx) > 60 ? -vx * 0.28 : 0
    if (Math.abs(vx) > 60) strike(w, it, Math.hypot(vx, vy))
  }
  if (hitY) {
    if (vy > 0 && !it.broken) strike(w, it, vy)
    it.vy = vy > 210 ? -vy * 0.2 : 0
  }
  const now = it.vy >= 0 ? footing(w, it) : null
  if (now !== under || it.x !== x || it.y !== y) {
    it.under = now
    lean(w, it)
  }
  if (carries(now)) {
    it.seatX = it.x - R(now.x)
    it.seatY = it.y - R(now.y)
  }
}

// What is round starts to roll when she walks into it.
function roll(it, w, dt) {
  const h = w.hero
  if (!h.against || !h.ground || h.ground === it || Math.abs(h.y - it.y) > it.h - 4) return
  const ahead = (it.x - h.x) * h.against
  if (ahead > 0 && ahead < it.w / 2 + 11 && it.vx * h.against < 150) it.vx += h.against * 700 * dt
}

// Thrown up, it comes down on her head again if she is there to take it.
function caught(it, w, from, speed) {
  const h = w.hero
  if (it.loose < 0.2 || speed < 40 || w.carried || h.hold || h.ride || h.low || h.swimming) return false
  const crown = h.y - stature
  return Math.abs(it.x - h.x) < 11 && from <= crown + 2 && it.y >= crown && !w.gear.tools.stick.lit
}

const middle = (it, h) =>
  Math.abs(h.x - it.x) < it.w / 2 && h.y > it.y - it.h + sunk(it) && h.y - (h.low ? 20 : 34) < it.y
const touching = (it, h) =>
  Math.abs(h.x - it.x) < it.w / 2 + 8 && h.y > it.y - it.h && h.y - (h.low ? 20 : 34) < it.y

/** What a place that took a load holds it by. Forgotten with everything else when a game is loaded. */
const holders = (it) => (it.land.state.holders ??= new Map())
const holderOf = (it) => holders(it).get(it)

function rehome(it, land) {
  if (!land || land === it.land) return
  it.native ??= it.land
  it.land.things = it.land.things.filter((one) => one !== it)
  it.land = land
  land.things.push(it)
}

function face(it, x, y, ctx) {
  const image = imageOf(it.kind.shapes[it.pose ?? 0])
  const left = x - it.w / 2 - edge
  const top = y - it.h - over
  if (!it.leanA && !it.leanB) return ctx.drawImage(image, left, top)
  // On a slope every two columns stand on their own piece of ground.
  for (let u = 0; u < image.width; u += 2) {
    const part = clamp((u - edge) / it.w, 0, 1)
    const drop = R(it.leanA + (it.leanB - it.leanA) * part)
    ctx.drawImage(image, u, 0, 2, image.height, left + u, top + drop, 2, image.height)
  }
}

const own = new Set(['start', 'step', 'light', 'cold', 'kindle', 'hear', 'near', 'over', 'touch'])

/**
 * Something she can carry on her head. Keep it within 16 px of width if it should
 * fit wherever she does; an odd width is rounded up.
 *
 * - `name` what places like `rest({ takes: name })` know it by
 * - `weight` 1 is her own; 2 makes her slow, jump lower and sink in water
 * - `paint(b, w, h)` draws it once, (0, 0) being its top left corner. It may reach 4 px past its sides
 *   and 10 px above. A list gives several poses, chosen by `it.pose`
 * - `live(it, b, w, t, x, y)` draws what moves on it every frame, (x, y) being the middle of its foot
 * - `floats` swims half out of the water, otherwise it sinks
 * - `solid` can be stood on (and stands in the way); `seat` only its first so many pixels, from above
 * - `breaks` goes to pieces when it lands hard and spills `holds`, any other thing; `shards` are colours
 * - `rolls` keeps going on slopes and level ground, and starts when she walks into it
 * - `returns` goes back to where it belongs when it was left out of sight (true). What stands on a plate or a
 *   lift, hangs on a hook or lies in a niche was put there and stays
 * - `onLand(it, w, speed)` whenever it comes down, gently or not
 *
 * `start, step, light, cold, kindle, hear, touch, over, near` are called as for any kind. Everything else, such as
 * `id`, `dx` or `when`, stays with the thing itself.
 */
export function load({
  name,
  w,
  h,
  weight = 1,
  paint,
  live = null,
  floats = false,
  solid = false,
  seat = 0,
  breaks = false,
  shards = ['#a5d8d8', '#65818b', cream],
  rolls = false,
  returns = true,
  onLand = null,
  ...rest
}) {
  const more = Object.fromEntries(Object.entries(rest).filter(([key]) => own.has(key)))
  const options = Object.fromEntries(Object.entries(rest).filter(([key]) => !own.has(key)))
  w += w % 2
  const list = [paint].flat()
  const kind = {
    ...more,
    returns,
    floats,
    breaks,
    shards,
    rolls,
    onLand,
    shapes: list.map((one, n) => shapeOf(name + (n || ''), w, h, one)),
    reach: 12,
    layer: 2,
    // Clear of her face while she stands before it.
    sign: { x: 0, y: Math.min(0, h - 38) },
    start(it, world) {
      if (holderOf(it)) return
      // On a plate or a lift it was put there, not left behind.
      if (it.placed && it.placed === it.land.state && carries(it.under)) {
        ;[it.x, it.y] = seatOn(it, it.under)
        return
      }
      rehome(it, it.native)
      if (it.spilled) world.remove(it.spilled)
      it.x = R(it.homeX)
      it.y = R(it.homeY)
      it.vx = it.vy = it.slipX = it.slipY = it.speed = it.leanA = it.leanB = 0
      it.under = it.spilled = it.placed = null
      it.broken = it.inside = false
      it.loose = 1
      more.start?.(it, world)
    },
    step(it, world, dt) {
      const ease = Math.max(0, 1 - dt * 16)
      it.slipX *= ease
      it.slipY *= ease
      it.loose += dt
      const { y: from, vy: speed } = it
      const holder = holderOf(it)
      if (holder) [it.x, it.y] = holder.kind.seat(holder, it)
      else if (world.carried !== it && !it.broken) {
        if (rolls) roll(it, world, dt)
        tumble(it, world, dt)
        it.placed = carries(it.under) && !it.under.kind.shapes ? it.land.state : null
      }
      if (!it.broken && !holder && caught(it, world, from, speed)) world.gear.tools.carry.lift(it)
      if (!it.broken) more.step?.(it, world, dt)
    },
    box(it, world) {
      const hero = world.hero
      // Fallen onto her or set down at her feet, it lets her out first.
      if (!hero || !touching(it, hero)) it.inside = false
      else if (middle(it, hero)) it.inside = true
      if (!(solid || seat) || it.inside || it.broken || holderOf(it)) return null
      const top = it.y - (seat || it.h) + sunk(it)
      return { left: it.x - it.w / 2, right: it.x + it.w / 2, top, bottom: it.y, ledge: !!seat }
    },
    prompt: (it, world) =>
      !it.broken && !holderOf(it)?.kind.fast && world.plane.landAt(it.x, it.y - 4) ? 'Lift' : null,
    use: (it, world) => world.gear.tools.carry.lift(it),
    light: more.light && ((it, world) => (it.broken ? null : more.light(it, world))),
    paint(it, b, world, t) {
      if (it.broken) return
      const x = R(it.x + it.slipX)
      const y = R(it.y + it.slipY)
      face(it, x, y, b.ctx)
      live?.(it, b, world, t, x, y + sunk(it))
    },
  }
  return { ...options, kind, what: name, w, h, weight }
}

/**
 * Puts a load somewhere else at once: `it` stands at `x, y` and is seen to get there.
 * Belongs to her hands and to whatever else hands things over.
 */
export function hand(w, it, x, y) {
  it.slipX += it.x - x
  it.slipY += it.y - y
  it.x = x
  it.y = y
  it.vx = it.vy = it.restX = it.restY = it.leanA = it.leanB = 0
  it.under = null
  it.wet = false
  if (w.plane.landAt(x, y - 4)) rehome(it, w.plane.landAt(x, y - 4))
}

/** Takes a load out of the hook or niche it was in, and says which one that was. */
export function release(w, it) {
  const holder = holderOf(it)
  if (!holder) return null
  holders(it).delete(it)
  holder.has = null
  if (holder.sets) w.set(holder.land, holder.sets, false)
  return holder
}

/** Gives a load to a place made with `rest`. */
export function entrust(w, it, holder) {
  hand(w, it, ...holder.kind.seat(holder, it))
  holders(it).set(it, holder)
  holder.has = it
  if (holder.sets) w.set(holder.land, holder.sets, true, holder.kind.fast)
  if (holder.kind.fast) w.keep(holder)
}

const wood = { deep: '#6d3746', mid: '#975049' }

function paintCrate({ d, line }, w, h) {
  d(ink, 0, 0, w, h)
  d(wood.deep, 1, 1, w - 2, h - 2)
  for (const x of [3, 7, 11]) d(wood.mid, x, 3, 3, h - 6)
  line(ink, 3, h - 4, w - 5, 3, 2)
  line(rose, 3, h - 5, w - 5, 3)
  line(peach, 5, h - 7, 8, h - 10)
  for (const x of [1, w - 3]) {
    d(rose, x, 1, 2, h - 2)
    d('#7d404a', x + 1, 3, 1, h - 5)
  }
  d(rose, 1, 1, w - 2, 2)
  d(rose, 1, h - 3, w - 2, 2)
  d(peach, 1, 1, w - 2)
  d(peach, 1, h - 3, 5)
  for (const x of [2, w - 3]) for (const y of [2, h - 2]) d(ink, x, y)
  d(ink, 10, 0, 2)
}

/** A wooden box of exactly one square. It floats, and she can stand on it. */
export const crate = (more = {}) =>
  load({ name: 'crate', w: 16, h: 16, paint: paintCrate, floats: true, solid: true, ...more })

const boulder = [
  '....KKKKKKK.....',
  '..KKPPPPCPPKK...',
  '.KPPRVVPPVVRPK..',
  'KPRVVVVVVVVVVRK.',
  'KRVVVDVVVVVDVVVK',
  'KVVVVVDVVVVDDVDK',
  'KVVVVVDDVVVVDVDK',
  'KDVVVVVDVVVVVDDK',
  'KDVVDVVVVVVVVDDK',
  'KDDVVDVVVVVVDDBK',
  'KBDDVVVVVVVDDBBK',
  '.KBDDDDDDDDDBBK.',
  '.KKBBBBBBBBBKK..',
  '...KKKKKKKKK....',
]
const paintStone = (b) =>
  plot(b, boulder, { K: ink, P: peach, C: cream, R: rose, V: violet, D: plum, B: '#242644' })

/** A heavy stone. It sinks, drags her down with it, and lands hard enough to break what is cracked. */
export const stone = (more = {}) =>
  load({ name: 'stone', w: 16, h: 14, weight: 2, paint: paintStone, solid: true, ...more })

function paintBarrel({ d }, w, h) {
  const staves = ['#74384b', '#c87758', '#a7564a', '#79404b', '#533044']
  for (let v = 0; v < h; v++) {
    const half = 6 + R(2 * Math.sin((Math.PI * v) / (h - 1)))
    const x = w / 2
    d(ink, x - half, v, 2 * half)
    for (let i = 0; i < 5; i++) {
      const from = R(x - half + 1 + ((2 * half - 2) * i) / 5)
      d(staves[i], from, v, R(x - half + 1 + ((2 * half - 2) * (i + 1)) / 5) - from)
    }
  }
  for (const v of [0, 4, 13, 17]) {
    const half = v % 17 ? 8 : 7
    d(ink, w / 2 - half, v, 2 * half, 3)
    d('#64526a', w / 2 - half + 1, v + 1, 2 * half - 2)
    d('#da8d71', w / 2 - half + 2, v + 1, 6)
    d(peach, w / 2 - half + 3, v + 1, 2)
  }
  d(peach, 3, 0, 9)
  d(ink, 9, 9, 2, 2)
}

/** A barrel floats high, carries her across water, and rolls down slopes or wherever she pushes it. */
export const barrel = (more = {}) =>
  load({
    name: 'barrel',
    w: 16,
    h: 20,
    paint: paintBarrel,
    floats: true,
    solid: true,
    rolls: true,
    ...more,
  })

const fillings = {
  jam: ['#be5152', '#d97a63'],
  moss: ['#4d7a5e', '#84ad75'],
  honey: ['#d2854d', '#ffcc87'],
  dusk: ['#6b4a7c', '#9a6fa0'],
}

/**
 * A glass jar. Thrown or dropped from high up it breaks, and `holds` (any thing) comes out.
 * `filled` is 'jam', 'moss', 'honey' or 'dusk'.
 */
export function jar({ filled = 'jam', holds = null, ...more } = {}) {
  const [deep, light] = fillings[filled]
  return load({
    name: 'jar',
    w: 12,
    h: 14,
    weight: 0.5,
    breaks: true,
    shards: ['#a5d8d8', '#65818b', cream, light],
    holds,
    paint: paints.get(filled) ?? remember(paints, filled, (b) => paintJar(b, deep, light)),
    ...more,
  })
}
const paints = new Map()
const remember = (map, key, value) => (map.set(key, value), value)

function paintJar({ d }, deep, light) {
  d(ink, 0, 4, 12, 10)
  d(ink, 1, 3, 10, 1)
  d('#65818b', 1, 4, 10, 9)
  d(deep, 2, 7, 8, 6)
  d(light, 2, 7, 8)
  d(light, 3, 9, 1, 3)
  d('#e6bb87', 5, 9, 4, 3)
  d('#8b534d', 6, 10, 2)
  d('#dff7ee', 2, 5, 1, 3)
  d('#a5d8d8', 9, 5)
  d(ink, 1, 0, 10, 4)
  d('#8b534d', 2, 1, 8, 2)
  d(peach, 2, 1, 7)
}

function paintLantern(b, w, h, lit) {
  const { d } = b
  d(ink, 3, -4, 6, 1)
  d(ink, 2, -3, 1, 3)
  d(ink, 9, -3, 1, 3)
  d(rose, 4, -4, 3)
  d(ink, 1, 0, 10, 12)
  d(lit ? '#87404a' : plum, 2, 2, 8, 8)
  d(lit ? '#ff994c' : '#2b3050', 3, 2, 6, 7)
  if (lit) {
    d('#ffdf85', 4, 3, 4, 6)
    d(cream, 5, 5, 2, 3)
  } else {
    d('#65708e', 3, 3, 1, 4)
    d(ink, 6, 6, 1, 3)
  }
  for (const y of [0, 9]) {
    d(ink, 0, y, 12, 3)
    d(rose, 1, y + (y ? 1 : 0), 10)
    d(peach, 1, y + (y ? 1 : 0), 5)
  }
}
const lanterns = [(b, w, h) => paintLantern(b, w, h, true), (b, w, h) => paintLantern(b, w, h, false)]

/**
 * A lantern lights whatever is near it, on her head or on the ground. Water puts it out;
 * a fire, a burning stick or a brazier lights it again. `lit: false` starts it dark.
 */
export const lantern = ({ lit = true, radius = 92, ...more } = {}) =>
  load({
    name: 'lantern',
    w: 12,
    h: 12,
    weight: 0.5,
    paint: lanterns,
    start(it) {
      it.lit = lit
      it.pose = lit ? 0 : 1
    },
    step(it, w) {
      if (!it.lit || w.levelAt(it.x, it.y - 4) === null) return
      it.lit = false
      it.pose = 1
      w.noise('hiss', it.x, it.y)
      w.puff({
        x: it.x,
        y: it.y - 10,
        vy: -30,
        spread: 10,
        gravity: -30,
        colors: ['#8993ae', '#dff7ee'],
      })
    },
    cold: (it, w) => !it.lit && w.levelAt(it.x, it.y - 4) === null,
    kindle(it, w) {
      if (it.lit || w.levelAt(it.x, it.y - 4) !== null) return false
      it.lit = true
      it.pose = 0
      w.puff({ x: it.x, y: it.y - 8, count: 4, glow: true })
      return true
    },
    light: (it) => (it.lit ? { x: it.x, y: it.y - 6, radius } : null),
    live(it, b, w, t, x, y) {
      if (!it.lit) return
      if (!w.reduced) b.d('#ffffff', x - 1 + (Math.sin(t * 5 + it.homeX) > 0 ? 1 : 0), y - 8)
      emit(b.ctx, x, y - 6, radius, undefined, 1.15)
    },
    ...more,
  })

const tones = {
  K: ink,
  P: peach,
  C: cream,
  E: red,
  F: '#cf6a5d',
  R: rose,
  T: '#2f6f7d',
  L: '#4d9a9d',
  W: wood.deep,
  M: wood.mid,
  D: plum,
  V: violet,
  Y: '#e8a95e',
  S: '#e89a7a',
}
const drawn = (rows, mirrored = false) => {
  return (b) => plot(b, rows, tones, 0, 0, mirrored)
}

const gnomeRows = [
  '....KK......',
  '...KPEK.....',
  '...KFEEK....',
  '...KFEEEK...',
  '..KFFEEEK...',
  '..KFEEEEEK..',
  '.KPFFEEEEEK.',
  '.KKKKKKKKKK.',
  '..KSSSSSSK..',
  '..KKSKSSSK..',
  '.KYYSSSRRCK.',
  '.KCCRRRCCCK.',
  '.KCCCCCCCCK.',
  '.KCCCCCCCTK.',
  '.KLCCCCCTTK.',
  '.KLLCCCTTTK.',
  '.KKKKPKKKKK.',
  '.KLLTTTTTTK.',
  '.KMMMKKMMWK.',
  '.KKKKKKKKKK.',
]
const gnomes = [drawn(gnomeRows), drawn(gnomeRows, true)]

/** A garden gnome. It never moves while she looks, but it always ends up looking at her. */
export const gnome = (more = {}) =>
  load({
    name: 'gnome',
    w: 12,
    h: 20,
    paint: gnomes,
    step(it, w) {
      const h = w.hero
      const watched = (it.x - h.x) * h.dir > 0
      if (w.carried !== it && !watched) it.pose = h.x < it.x ? 0 : 1
    },
    ...more,
  })

const loafRows = [
  '....KKKKKKKK....',
  '..KKPPPCPPPPKK..',
  '.KPPYPPPYPPPYPK.',
  'KPPYPPPYPPPYPPRK',
  'KYPPPYPPPYPPPYRK',
  'KRYYYYYYYYYYYRMK',
  'KMRRRRRRRRRRRMMK',
  '.KWMMMMMMMMMMWK.',
  '..KKKKKKKKKKKK..',
]
const loafPicture = drawn(loafRows)

/** A loaf of bread. Light, floats, and somebody somewhere is hungry. */
export const loaf = (more = {}) =>
  load({ name: 'loaf', w: 16, h: 9, weight: 0.5, floats: true, paint: loafPicture, ...more })

const spines = ['...K..K..K......', '.KKRKKRKKRKK....', '.KYRKYRKYRRRKK..', 'KRMRRMRRMRRSSSK.']
const nose = ['KKK..', 'SSKK.', 'KSSSK', 'SSSKK', 'SSKK.']

function paintHatbox({ d }, w, h) {
  d(ink, 0, 4, w, h - 4)
  d('#c98f86', 1, 6, w - 2, h - 7)
  for (const x of [2, 6, 10, 14]) d('#f3d3b0', x, 6, 2, h - 7)
  d('#8f5a67', 13, 6, 2, h - 7)
  d(ink, 0, 4, w, 3)
  d(peach, 1, 5, w - 2)
  d(red, 7, 6, 2, h - 7)
  d(ink, 5, 8, 6, 3)
  d('#cf6a5d', 5, 8, 2, 2)
  d('#cf6a5d', 9, 8, 2, 2)
  d(cream, 7, 8, 2, 2)
}

/**
 * A hat box with a hedgehog asleep in it. A bump or any noise nearby wakes it: it puts its
 * nose out for a moment (`it.awake` counts the seconds down) and then sleeps on.
 */
export const hatbox = (more = {}) =>
  load({
    name: 'hatbox',
    w: 16,
    h: 14,
    paint: paintHatbox,
    start: (it) => (it.awake = 0),
    step: (it, w, dt) => (it.awake = Math.max(0, it.awake - dt)),
    hear: (it, w, { by }) => by !== it && (it.awake = 2.4),
    onLand: (it, w, speed) => speed > 110 && (it.awake = 3.2),
    live(it, b, w, t, x, y) {
      const up = it.awake > 0
      const breath = up || (!w.reduced && Math.sin(t * 1.7 + it.homeX) > 0.2) ? 1 : 0
      plot(b, spines, tones, x - 8, y - 14 - breath)
      if (breath) b.d(rose, x - 6, y - 10, 9)
      if (up) plot(b, nose, tones, x + 3, y - 14)
      if (up && it.awake % 1.6 > 0.2) b.d(ink, x + 4, y - 13)
      if (up || w.reduced) return
      const n = (t * 0.45 + it.homeX * 0.1) % 1
      if (n < 0.7) b.d('#8993ae', x + 5 + R(3 * n), y - 15 - R(n * 14), n < 0.35 ? 1 : 2)
    },
    ...more,
  })

const signRows = [
  '................',
  '...KKKKKKKKKK...',
  '..KPPPPPPPPPPK..',
  '.KPRRRRRRRRRRMK.',
  'KRRRCRRRRRRRMMK.',
  'KRRCCCCCCCRRRMK.',
  'KMRRCRRRRRRMMMK.',
  '.KMMMMMMRRMMMWK.',
  '..KWWWWWWWWWWK..',
  '...KKKKKKKKKK...',
  '......KRMK......',
  '......KPMK......',
  '......KRMK......',
  '......KRMK......',
  '......KPMK......',
  '......KRWK......',
  '......KRMK......',
  '.....KKRMKK.....',
  '...KKRRPMMRKK...',
  '..KPPPRRRMMMMK..',
  '..KKKKKKKKKKKK..',
]
const signs = [drawn(signRows), drawn(signRows, true)]

/** A road sign with a foot. Wherever it is carried, it points to where it belongs (or to `points`, an x). */
export const roadsign = ({ points = null, ...more } = {}) =>
  load({
    name: 'sign',
    w: 16,
    h: 21,
    paint: signs,
    floats: true,
    start: (it) => (it.pose = 0),
    step(it) {
      const goal = points ?? it.homeX
      if (Math.abs(goal - it.x) > 12) it.pose = goal < it.x ? 0 : 1
    },
    ...more,
  })

const chairRows = [
  '.KKK..........',
  '.KPRK.........',
  '.KRKKKK.......',
  '.KRKYYK.......',
  '.KRKRRK.......',
  '.KRKKKK.......',
  '.KRKYYK.......',
  '.KRKRRK.......',
  '.KPKKKKKKKKKK.',
  'KKPPPPPPPPPPPK',
  'KRRRRRRRRRRRMK',
  'KKKKKKKKKKKKKK',
  '.KRK......KRK.',
  '.KRK......KRK.',
  '.KRKKKKKKKKMK.',
  '.KRRRMMMMMMMK.',
  '.KRKKKKKKKKMK.',
  '.KRK......KMK.',
  '.KMK......KMK.',
  '.KKK......KKK.',
]
const chairs = [drawn(chairRows), drawn(chairRows, true)]

/** A kitchen chair. She can jump up onto its seat. `left: true` turns its back to the right. */
export const chair = ({ left = false, ...more } = {}) =>
  load({
    name: 'chair',
    w: 14,
    h: 20,
    seat: 11,
    floats: true,
    paint: chairs,
    start: (it) => (it.pose = left ? 1 : 0),
    ...more,
  })

// Where a load ends up in each kind of place, counted from the foot of the thing,
// and what the button says.
const styles = {
  shelf: { w: 34, h: 22, seat: () => 0, word: 'Place', paint: shelf, back: true },
  hook: { w: 20, h: 32, seat: (size) => size - 24, word: 'Hang', paint: hook, back: true },
  niche: { w: 32, h: 34, seat: () => -3, word: 'Place', paint: niche, back: true },
  pedestal: { w: 28, h: 22, seat: () => -22, word: 'Place', paint: pedestal },
  hands: { w: 28, h: 36, seat: () => -34, word: 'Give', paint: hands },
}

/**
 * A place that waits for one load and sets a signal once it is there. The missing thing shows as a
 * worn shape on the wall, or cut into the stone.
 *
 * - `takes` the name of a load ('crate', 'lantern', 'gnome' …), its id, a list of those, or `(load, w) => bool`
 * - `sets` the signal, on for as long as the load is there
 * - `keep` holds it for good, also in the save; the load must then belong to the same land
 * - `style` 'shelf', 'hook', 'niche' on a wall, 'pedestal' or 'hands' (a statue) on the ground
 * - `onTake(it, w, load)` whenever something is put there
 */
export function rest({ takes, sets, keep = false, style = 'niche', onTake = null, ...more }) {
  const look = styles[style]
  const names = typeof takes === 'function' ? [] : [takes].flat()
  const fitting = (load, w) =>
    typeof takes === 'function' ? takes(load, w) : names.includes(load.what) || names.includes(load.name)
  return {
    ...more,
    w: look.w,
    h: look.h,
    sets,
    free: more.free ?? look.back,
    kind: {
      layer: look.back ? -1 : 0,
      reach: 16,
      fast: keep,
      start: (it) => (it.has = null),
      step(it, w) {
        if (!keep || it.has || !w.kept(it)) return
        const mine = it.land.things.find(
          (one) => !one.gone && one !== w.carried && isLoose(one, fitting, w),
        )
        if (!mine) return
        entrust(w, mine, it)
        mine.slipX = mine.slipY = 0
      },
      seat: (it, one) => [R(it.x), R(it.y) + look.seat(one.h)],
      prompt: (it) => (it.has && !keep ? 'Take' : null),
      wants: (it, w, one) => (!it.has && fitting(one, w) ? look.word : null),
      use(it, w) {
        const one = w.carried
        if (!one) return w.gear.tools.carry.lift(it.has)
        w.carried = null
        entrust(w, one, it)
        w.call('knock', it.x, it.y - it.h / 2, it, 160)
        onTake?.(it, w, one)
        return 'operate'
      },
      paint(it, b) {
        const shape = shapes.get(names[0])
        look.paint(b, R(it.x), R(it.y), it.has, (x, y, tone, dark) => {
          if (it.has || !shape) return
          const put = (color, u, v) =>
            b.ctx.drawImage(shadeOf(shape, color), x - shape.w / 2 - edge + u, y - shape.h - over + v)
          for (const [u, v] of around) put(tone, u, v)
          put(dark, 0, 0)
        })
      },
    },
  }
}
const isLoose = (one, fitting, w) => one.weight !== undefined && !holderOf(one) && fitting(one, w)
const around = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
]

function shelf({ d }, x, y, has, missing) {
  missing(x, y, '#6b4456', '#1a1f3f')
  for (const u of [-13, 10]) {
    d(ink, x + u - 1, y, 5, 10)
    d(rose, x + u, y + 4, 1, 5)
    d('#6d3746', x + u + 1, y + 4, 2, 3)
  }
  d(ink, x - 18, y - 1, 36, 6)
  d('#9f514b', x - 17, y, 34, 4)
  d('#6d3746', x - 17, y + 3, 34)
  d(peach, x - 17, y, 34)
  // The middle of the board is worn pale.
  d(cream, x - 7, y, 14)
  d(ink, x - 3, y + 2, 5)
}

function hook({ d, line }, x, y, has, missing) {
  const top = y - 32
  if (has) {
    d(ink, x - 1, top + 5, 3, 5)
    d('#d48a59', x, top + 5, 1, 4)
  } else missing(x, y - 6, '#6b4456', '#1a1f3f')
  // A plate with two nails, an arm with a stay below it, and the hook bent up at its end.
  d(ink, x - 14, top - 5, 7, 19)
  d(violet, x - 13, top - 4, 5, 17)
  d('#8a7f9e', x - 13, top - 4, 1, 17)
  d(peach, x - 13, top - 4, 5)
  d(ink, x - 11, top - 2)
  d(ink, x - 11, top + 10)
  line(ink, x - 9, top + 9, x - 3, top + 1, 3)
  d(ink, x - 9, top - 1, 14, 4)
  d('#8a7f9e', x - 8, top, 12, 2)
  d(peach, x - 7, top, 6)
  line('#8a7f9e', x - 8, top + 9, x - 3, top + 2)
  d(ink, x - 2, top + 2, 5, 5)
  d('#8a7f9e', x - 1, top + 2, 2, 3)
  d('#8a7f9e', x - 1, top + 4, 4)
  d(ink, x + 2, top - 1, 4, 7)
  d('#8a7f9e', x + 3, top, 2, 5)
  d(peach, x + 3, top, 2)
}

function niche({ d, disk }, x, y, has, missing) {
  disk(ink, x, y - 21, 16, 14)
  d(ink, x - 16, y - 21, 33, 21)
  disk(rose, x, y - 21, 15, 13)
  disk('#4a3349', x, y - 20, 14, 13)
  d('#4a3349', x - 15, y - 20, 31, 19)
  d(rose, x - 15, y - 20, 1, 18)
  disk(ink, x, y - 20, 11, 10)
  d(ink, x - 11, y - 20, 23, 17)
  disk('#161b38', x, y - 19, 10, 9)
  d('#161b38', x - 10, y - 19, 21, 16)
  // The stones of the arch, and light on their upper edges.
  for (const [u, v] of [
    [-14, -14],
    [12, -14],
    [-13, -26],
    [11, -26],
    [-1, -34],
  ])
    d(ink, x + u, y + v, 3, 1)
  d(peach, x - 6, y - 34, 11)
  d(ink, x - 18, y - 4, 37, 5)
  d('#6f4a55', x - 17, y - 3, 35, 3)
  d(peach, x - 17, y - 3, 35)
  missing(x, y - 3, '#5a4560', '#0d1228')
}

function pedestal({ d }, x, y, has, missing) {
  d(ink, x - 13, y - 5, 27, 6)
  d('#4d4a68', x - 12, y - 4, 25, 4)
  d('#8a86a6', x - 12, y - 4, 25)
  d(ink, x - 10, y - 19, 21, 15)
  d('#4d4a68', x - 9, y - 18, 19, 14)
  d('#625f80', x - 9, y - 18, 5, 14)
  d('#34314f', x + 7, y - 18, 3, 14)
  // A small round of the thing it is for, cut into its face.
  d('#252541', x - 3, y - 15, 7, 7)
  d('#8a86a6', x - 3, y - 8, 7)
  d(has ? cream : '#6b678a', x - 1, y - 13, 3, 3)
  d(ink, x - 14, y - 23, 29, 5)
  d('#6f6b8c', x - 13, y - 22, 27, 3)
  d(peach, x - 13, y - 22, 27)
  d(ink, x + 5, y - 21, 1, 2)
  missing(x, y - 22, '#4d4a68', '#1a1f3f')
}

const statue = [
  '...KKKK..............KKKK...',
  '..KPPPPKK..........KKPPPPK..',
  '..KSSSSSSK........KSSSSSSK..',
  '..KSSSSSDK........KSSSSSDK..',
  '..KKSSSDK..........KSSSDKK..',
  '...KSSSK............KSSDK...',
  '...KSSDK............KSSDK...',
  '...KSSDK............KSSDK...',
  '...KSSSK..KKKKKKKK..KSSDK...',
  '....KSSDKKPPPPPPSSKKSSDK....',
  '....KSSDKPSSSSSSSSDKSSDK....',
  '....KSSSKPSSSSSSSSDKSSDK....',
  '.....KSSKSSKKSSKKSDKSDK.....',
  '.....KSSDSSSSSSSSSDSSDK.....',
  '......KSSKSSSSSSSDKSDK......',
  '......KSSKDDSSSDDDKSDK......',
  '.......KSSKKKKKKKKSDK.......',
  '.......KSPPSSSSPPSSDK.......',
  '........KSSSSSSSSDDK........',
  '.........KSSSSSSDDK.........',
  '.........KSSKSSSDDK.........',
  '.........KSSKSSSDDK.........',
  '........KSSSKSSSSDDK........',
  '........KSSSSSKSSDDK........',
  '........KSSKSSKSSDDK........',
  '.......KSSSKSSKSSSDDK.......',
  '.......KSSSKSSSSSSDDK.......',
  '.......KSSSSSSSKSSDDK.......',
  '.......KSSSSSSSSSDDDK.......',
  '......KKKKKKKKKKKKKKKK......',
  '.....KPPPPPPPPPPPPPPPPK.....',
  '.....KSSSSSSSDKSSSSSDDK.....',
  '.....KSDDSSSDDKDSSSDDDK.....',
  '.....KKKKKKKKKKKKKKKKKK.....',
]
const slate = { K: ink, P: '#c4a3a8', S: '#6a6787', D: '#45425f' }

// It stands with its arms up, the way she carries things herself. Its palms are worn.
function hands(b, x, y, has, missing) {
  missing(x, y - 34, '#4d4a68', '#1a1f3f')
  plot(b, statue, slate, x - 14, y - 34)
}
