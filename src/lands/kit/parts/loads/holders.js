import { forget, lend } from './lent.js'

// Loads change hands: her head, a hook on the wall, a beak, the floor of a ride. Whoever holds one has a
// kind with `seat(it, load)` and finds it in `it.has`.

/** What a place that took a load holds it by. Forgotten with everything else when a game is loaded. */
const holders = (it) => (it.land.state.holders ??= new Map())
export const holderOf = (it) => it.land?.state.holders?.get(it)

/** Loads of other lands that lie about in this one. */
export const strays = (land) => (land.state.strays ??= new Set())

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
  it.wet = it.midway = it.hopped = it.gently = false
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
  steady(it)
  rehome(it, w.landOf(x, y - 4))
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
