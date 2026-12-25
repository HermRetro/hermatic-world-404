import { fits } from '../../body.js'
import { holderOf } from './holders.js'
import { carries } from './ground.js'
import { lent } from './lent.js'

// Up to so many of a kind go on top of each other and are one load from then on. The lowest is the load;
// the others are in `it.others`, out of the world until they are set down again.

/** How many a load consists of. */
export const count = (it) => 1 + (it.others?.length ?? 0)

function measure(it) {
  const { tall, nest, weight } = it.kind
  it.n = count(it)
  it.h = tall + (it.n - 1) * (tall - nest)
  it.weight = it.n * weight
}

/** Puts one load, or a whole pile, on top of another. */
export function join(it, one) {
  for (const each of [one, ...(one.others ?? [])]) {
    each.gone = true
    each.under = null
    if (!it.others.includes(each)) it.others.push(each)
  }
  if (one.others?.length) {
    one.others = []
    measure(one)
  }
  measure(it)
}

/** Takes the uppermost off a pile. What is no pile comes as it is. */
export function split(it) {
  if (!it.others?.length) return it
  const one = it.others.pop()
  measure(it)
  one.gone = false
  Object.assign(one, { x: it.x, y: it.y, turned: it.turned, slipX: 0, slipY: 0 })
  return one
}

/** She puts what stands before her onto what she carries. False if there is no room for it. */
export function heap(w, h, it) {
  const mine = w.carried
  const before = [...mine.others]
  const own = [...it.others]
  join(mine, it)
  w.boxes = w.boxes.filter((box) => box.thing !== it)
  if (fits(w, h, Math.round(h.x), Math.round(h.y))) {
    w.noise('stack', it.x, it.y, { note: mine.n })
    return true
  }
  mine.others = before
  it.others = own
  it.gone = false
  measure(mine)
  measure(it)
  return false
}

const busy = (w, one) => one === w.carried || !!holderOf(one) || carries(one.under) || lent(w, one)

/**
 * Every load of a pile goes back to where it belongs. One that began as a pile of `n` gets its own back,
 * as far as they are not in use somewhere.
 */
export function restack(w, it) {
  const { others = [], land, kind } = it
  it.others = []
  for (const one of others) {
    if (one.pile === it) continue
    one.gone = false
    w.begin(one)
  }
  it.first ??= it.n ?? 1
  const own = land.things.filter((one) => one.pile === it)
  // One that is out of the world without having been here is on somebody else's pile.
  for (const one of own) if (!busy(w, one) && (!one.gone || others.includes(one))) join(it, one)
  const { what, w: wide, homeX: x, homeY: y, name } = it
  const { tall: h, weight } = kind
  for (let n = own.length + 1; n < it.first; n++)
    w.add(land, { kind, what, w: wide, h, weight, x, y, id: name + '+' + n, pile: it })
  measure(it)
}

/** One that belongs to a pile joins it if that is at home. False if it has to stand there by itself. */
export function rejoin(w, it) {
  const { pile } = it
  if (!pile?.others) return false
  it.others ??= []
  if (!pile.others.includes(it)) {
    const home = !pile.gone && !busy(w, pile) && Math.abs(pile.x - pile.homeX) < 1
    if (!home || count(pile) >= pile.first) return false
    join(pile, it)
  }
  it.gone = true
  return true
}
