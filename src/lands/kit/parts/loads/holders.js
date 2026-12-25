import { holderOf, holders, strays } from '../../world/strays.js'
import { forget, lend } from './lent.js'

export { holderOf } from '../../world/strays.js'

// Loads change hands: her head, a hook on the wall, a beak, the floor of a ride. Whoever holds one has a
// kind with `seat(it, load)` and finds it in `it.has`.

/** Lets a load belong to the land it is in, as long as it is there. */
export function rehome(it, land) {
  if (!land || land === it.land) return
  if (!it.native) Object.defineProperty(it, 'native', { value: it.land })
  it.land.things = it.land.things.filter((one) => one !== it)
  strays(it.land).delete(it)
  it.land = land
  land.things.push(it)
  if (land !== it.native) strays(land).add(it)
}

/**
 * She has carried a load off its page, or out of its time: from now on it belongs to none and is there
 * wherever she sets it down. Sent home, it belongs to its own again.
 */
export function uproot(it) {
  for (const one of [it, ...(it.others ?? [])]) {
    one.roots ??= { page: one.page, era: one.era }
    one.page = one.era = undefined
  }
}
export function replant(it) {
  if (it.roots) Object.assign(it, it.roots)
  it.roots = null
}

/** It hangs, lies or stands level and still, wherever it is. */
export function steady(it) {
  it.vx = it.vy = it.restX = it.restY = it.leanA = it.leanB = 0
  it.heave = 0
  it.under = null
  it.wet = it.hopped = it.gently = false
}

/**
 * Puts a load somewhere else at once: `it` stands at `x, y` and is seen to get there.
 * Belongs to her hands and to whatever else hands things over.
 */
export function hand(w, it, x, y) {
  it.slipX += it.x - x
  it.slipY += it.y - y
  it.slide = null
  it.x = x
  it.y = y
  steady(it)
  rehome(it, w.landOf(x, y - 4))
}

// Off her head it goes level first and then falls. What is to lie at her own feet comes round before her.
const level = 0.1
const dropping = 0.02
const lands = 0.21
// Her head has dipped by so much when it goes.
const dip = 6
/** Set down it slides off her head, `way` is where she looks. */
export function slideOff(it, way) {
  it.slide = {
    x: it.slipX,
    y: Math.abs(it.slipY) > dip * 2 ? it.slipY - Math.sign(it.slipY) * dip : it.slipY,
    t: 0,
    round: Math.abs(it.slipX) < 6 ? way * 16 : 0,
  }
}

/** One step of the way from where a load was to where it stands. It is only seen there: its place is the new one. */
export function arrive(it, dt) {
  const { slide } = it
  if (!slide) {
    const ease = Math.max(0, 1 - dt * 16)
    it.slipX *= ease
    it.slipY *= ease
    return
  }
  slide.t += dt
  const off = Math.max(0, 1 - slide.t / level)
  const u = Math.min(1, slide.t / lands)
  const down = Math.max(0, (slide.t - dropping) / (lands - dropping))
  it.slipX = slide.x * off ** 2 + slide.round * Math.sin(Math.PI * Math.sqrt(u))
  it.slipY = slide.y * (1 - Math.min(1, down) ** 2)
  if (u >= 1) it.slide = null
}

/** Takes a load out of the hook or niche it was in, and says which one that was. */
export function release(w, it) {
  const holder = holderOf(it)
  if (!holder) return null
  holders(it).delete(it)
  holder.has = null
  if (holder.sets) w.set(holder.land, holder.sets, false, holder.kind.keeps)
  if (holder.kind.keeps) forget(w, holder)
  return holder
}

/** Gives a load to a place made with `rest`. */
export function entrust(w, it, holder) {
  hand(w, it, ...holder.kind.seat(holder, it))
  holders(it).set(it, holder)
  holder.has = it
  if (holder.sets) w.set(holder.land, holder.sets, true, holder.kind.keeps)
  if (holder.kind.keeps) lend(w, holder, it)
}
