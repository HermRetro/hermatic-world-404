import { clamp } from '@hermretro/hermatic-engine/core/math'
import { cream } from '../../../../art/brush.js'
import { stature } from '../../body.js'
import { imageOf, shapeOf } from './pictures.js'
import { sunk, carries, seatOn, roll, tumble } from './tumble.js'

const edge = 4
const over = 10
const R = Math.round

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
export const holderOf = (it) => holders(it).get(it)

/** Moves it into another land's list of things; `it.native` stays the first one. */
export function rehome(it, land) {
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
    prompt: (it) => (!it.broken && !holderOf(it)?.kind.fast ? 'Lift' : null),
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
  rehome(it, w.landOf(x, y - 4))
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
