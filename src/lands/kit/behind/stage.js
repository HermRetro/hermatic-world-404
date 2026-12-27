import { mapViews } from '../map-view.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { ahead, goOn } from '../paint/patience.js'
import { air, colOf, rowOf, rowsOf, wide, tall } from '../tiles.js'

// Where things far away seem to be. A layer of depth d moves (1 - d) times as
// fast as the ground she walks on. It has its own pixels: what an author puts
// at (x, y) lies at (x * rate, y * rate) there, and because of that it is in
// the middle of the picture exactly when the camera is at (x, y).
const R = Math.round

/**
 * She stands so far below the middle of the picture. The rules use this instead of the camera, which only
 * exists where somebody is watching; whoever draws an actor of a land needs it as well.
 */
export const lift = 44

/**
 * Where she would be if she had never been moved to a place that looks the same (`w.shift`). Whatever is
 * far away asks with this x, so that it goes on without a break.
 */
export const alongOf = (it, w) => w.hero.x - (it.land.shifted ?? 0)

/** Where something in a layer appears to her, counted from the middle of the picture. */
export function seen(it, w) {
  const { rate } = it.layer
  return { x: it.x - alongOf(it, w) * rate, y: it.y - (w.hero.y - lift) * rate }
}

/** The spot in a layer that lies right behind a place in the world, from where she is now. */
export function behindOf(it, w, { x, y }) {
  const away = 1 - it.layer.rate
  return { x: x - (it.land.shifted ?? 0) - alongOf(it, w) * away, y: y - (w.hero.y - lift) * away }
}

/** The place in the world that something in a layer appears at. */
export function frontOf(it, w) {
  const away = 1 - it.layer.rate
  return { x: it.x + (it.land.shifted ?? 0) + alongOf(it, w) * away, y: it.y + (w.hero.y - lift) * away }
}

/** The height of the ground of its layer at `x`, for whatever stands or walks there. */
export function groundAt(it, x) {
  const { y, rate, art, drift } = it.layer
  return y * rate + (art?.ground?.(x - (Number(drift) || 0)) ?? 0)
}

/**
 * Something is heard from where it seems to be, the softer the farther away it is.
 * @param {any} it
 * @param {any} w
 * @param {string} name
 * @param {{ dx?: number, volume?: number, range?: number, duration?: number, note?: number }} [more]
 */
export function sound(it, w, name, more = {}) {
  const at = frontOf(it, w)
  w.noise(name, at.x + (more.dx ?? 0), at.y, {
    depth: Math.max(0, 1 - it.layer.rate),
    range: 1100,
    ...more,
  })
}

/** Rooms by name or position, or plain rectangles, as rectangles in the world. */
export function areasOf(land, rooms) {
  if (!rooms) return null
  const list = Array.isArray(rooms) && typeof rooms[0] !== 'number' ? rooms : [rooms]
  return list.map((one) => {
    if (one.left !== undefined) return one
    const room = (land.def.rooms ?? []).find((r) =>
      Array.isArray(one) ? r.at[0] === one[0] && r.at[1] === one[1] : r.name === one,
    )
    if (!room) throw Error(land.id + ' has no room ' + one + ' for something behind it')
    const map = rowsOf(room.map)
    const left = land.left + room.at[0] * wide * 16
    const top = land.top + room.at[1] * tall * 16
    return { left, top, right: left + map[0].length * 16, bottom: top + map.length * 16 }
  })
}

export const inside = (areas, x, y) =>
  areas.some((a) => x >= a.left && x < a.right && y >= a.top && y < a.bottom)

const soon = 900
/** How far a place is from the nearest of some rooms; 0 inside, and for what is behind every room. */
function gap(areas, x, y) {
  if (!areas) return 0
  let best = Infinity
  for (const a of areas)
    best = Math.min(best, Math.max(a.left - x, x - a.right, 0) + Math.max(a.top - y, y - a.bottom, 0))
  return best
}

// The distance changes when she comes into another room. What is new comes up
// over the old, or the old goes away in front of the new, so the emptiness
// between them is never seen. It takes a moment and then it is done: standing
// in a doorway she does not see two places at once.
const fade = 0.7
function blend(layers, x, y, w) {
  const own = layers.filter((layer) => layer.areas)
  if (!own.length) return
  const nearest = Math.min(...own.map((layer) => gap(layer.areas, x, y)))
  const passed = w.time - (own[0].seenAt ?? -9)
  own[0].seenAt = w.time
  const goal = (layer) => gap(layer.areas, x, y) <= nearest
  // Paused map cameras jump between rooms without advancing the clock.
  if (passed < 0 || passed > 1 || (import.meta.env?.DEV && mapViews.has(w))) {
    for (const layer of own) layer.alpha = goal(layer) ? 1 : 0
    return
  }
  // What is still being painted has nothing to come up with: until it is ready everything stays as it is.
  if (!own.filter((layer) => goal(layer) && layer.alpha < 1).every(ready)) return
  const last = own.findLastIndex((layer) => layer.alpha > 0 && !goal(layer))
  let whole = true
  for (const [n, layer] of own.entries()) {
    if (!goal(layer)) continue
    layer.alpha = n < last ? 1 : Math.min(1, layer.alpha + passed / fade)
    whole &&= layer.alpha === 1
  }
  for (const layer of own)
    if (!goal(layer) && whole) layer.alpha = Math.max(0, layer.alpha - passed / fade)
}

// A strip ends where it began. Whatever crosses the seam is drawn at both ends.
function seamless(ctx, period) {
  return {
    canvas: ctx.canvas,
    set fillStyle(color) {
      ctx.fillStyle = color
    },
    fillRect(x, y, w, h) {
      const from = ((x % period) + period) % period
      ctx.fillRect(from, y, w, h)
      if (from + w > period) ctx.fillRect(from - period, y, w, h)
    },
  }
}

// Strips are large, and it takes a while to paint one. They are begun before she can see them and painted a few
// milliseconds a frame; one that is not ready yet when she sees it comes up once it is. The ones nobody has
// looked at for longest are let go.
const most = 16
const strips = new Map()

function stripOf(art) {
  let strip = strips.get(art)
  if (strip) strips.delete(art)
  else {
    const image = canvas(art.period, art.up + art.down)
    const ctx = image.getContext('2d')
    ctx.translate(0, art.up)
    strip = { image, late: -1, job: art.paint(brush(seamless(ctx, art.period), 4711 + (art.seed ?? 0))) }
    if (strips.size >= most) strips.delete(strips.keys().next().value)
  }
  strips.set(art, strip)
  return strip
}

const ready = ({ art }) => !art || goOn(stripOf(art))

/** How much of a strip there is to be seen: nothing until it is painted. */
function shown(strip, { time, reduced }) {
  if (!goOn(strip)) {
    strip.late = time
    return 0
  }
  const instant = reduced || strip.late < 0 || time < strip.late
  const part = instant ? 1 : Math.min(1, (time - strip.late) / fade)
  if (part === 1) strip.late = -1
  return part
}

// How far a layer has gone by itself: so many pixels a second, or as far as the land says.
/** @param {{ drift?: number | ((w: any, t: number) => number) }} layer */
const drifted = ({ drift = 0 }, w, t) => R(typeof drift === 'function' ? drift(w, t) : drift * t)

/** What a painter needs to know about the picture, in the pixels of one layer. */
function frame(ctx, layer, scene, alpha) {
  const { ox, oy, W, H, w } = scene
  const { shifted = 0 } = scene.land
  const dx = R((ox - shifted + W / 2) * (1 - layer.rate)) + shifted
  // With reduced motion time stands still behind her.
  const t = w.reduced ? 0 : scene.t
  const dy = R((oy + H / 2) * (1 - layer.rate) + (layer.sways?.(w, t) ?? 0))
  const left = ox - dx
  const top = oy - dy
  return {
    ctx,
    t,
    w,
    dx,
    dy,
    left,
    top,
    right: left + W,
    bottom: top + H,
    foot: R(layer.y * layer.rate),
    // A light far away must not shine through the rock in front of it. Whoever paints it may have moved or turned
    // the picture round.
    shine(x, y, radius, color, power = 1) {
      const { a = 1, d = 1, e, f } = ctx.getTransform()
      if (w.plane.bitsAt(colOf(x * a + e + ox), rowOf(y * d + f + oy)) & air)
        emit(ctx, x, y, radius, color, power * alpha)
    },
    /** Draws a piece of this layer somewhere else, as if it had been cut out. */
    piece(x, y, w, h, toX, toY) {
      const { image, job } = stripOf(layer.art)
      if (job) return
      const from = R(x) - drifted(layer, w, t)
      const u = ((from % image.width) + image.width) % image.width
      const v = R(y - this.foot + layer.art.up)
      const long = Math.min(w, image.width - u)
      ctx.drawImage(image, u, v, long, h, R(toX), R(toY), long, h)
      if (long < w) ctx.drawImage(image, 0, v, w - long, h, R(toX) + long, R(toY), w - long, h)
    },
  }
}

function hang(layer, s) {
  const { art } = layer
  const { ctx, left, right, top, bottom, foot } = s
  const strip = stripOf(art)
  const { image } = strip
  const { width: P, height: tall } = image
  const shift = drifted(layer, s.w, s.t)
  const first = Math.floor((left - shift) / P) * P + shift
  const row = (y) => {
    for (let x = first; x < right; x += P) {
      // Only the part in sight is handed over: strips are much larger than the picture.
      const a = Math.max(0, left - x)
      const b = Math.min(P, right - x)
      const c = Math.max(0, top - y)
      const e = Math.min(tall, bottom - y)
      if (b > a && e > c) ctx.drawImage(image, a, c, b - a, e - c, x + a, y + c, b - a, e - c)
    }
  }
  const head = foot - art.up
  const { globalAlpha } = ctx
  const part = shown(strip, s.w)
  ctx.globalAlpha = globalAlpha * part
  if (art.endless) {
    const slide = R((layer.rise ?? 0) * s.t)
    for (let y = Math.floor((top - head - slide) / tall) * tall + head + slide; y < bottom; y += tall)
      row(y)
  } else row(head)
  ctx.globalAlpha = globalAlpha
  const fill = (color, y0, y1) => {
    if (!color || y1 <= y0) return
    ctx.fillStyle = color
    ctx.fillRect(left, y0, right - left, y1 - y0)
  }
  fill(art.over, top, Math.min(bottom, head))
  fill(art.under, Math.max(top, head + tall), bottom)
  return part
}

/** Draws layers with whoever is in them, from the farthest to the nearest. */
export function show(ctx, scene, layers, cast) {
  const x = scene.ox + scene.W / 2
  const y = scene.oy + scene.H / 2
  blend(layers, x, y, scene.w)
  for (const layer of layers) {
    const alpha = layer.alpha * (layer.shows?.(scene.w) ?? 1)
    if (alpha <= 0) continue
    const s = frame(ctx, layer, scene, alpha)
    ctx.save()
    ctx.translate(s.dx, s.dy)
    ctx.globalAlpha = alpha
    const b = brush(ctx)
    if (layer.art) {
      // What lives on it comes up with it.
      const part = hang(layer, s)
      ctx.globalAlpha = alpha * part
      if (part) layer.art.live?.(b, s, layer)
      ctx.globalAlpha = alpha
    }
    for (const it of cast) {
      if (it.layer !== layer) continue
      it.act.stay?.(it, b, s)
      if (it.shown <= 0) continue
      ctx.globalAlpha = alpha * it.shown
      it.act.paint(it, b, s)
      ctx.globalAlpha = alpha
    }
    ctx.restore()
  }
}

/** Goes on painting a strip she will need soon, so no single frame has to paint them all. */
export function prepare(layers, scene) {
  const x = scene.ox + scene.W / 2
  const y = scene.oy + scene.H / 2
  const next = layers.find(({ art, areas }) => {
    if (!art || gap(areas, x, y) > soon) return false
    const strip = strips.get(art)
    return strip ? strip.job : strips.size < most
  })
  if (next) goOn(stripOf(next.art), ahead())
}
