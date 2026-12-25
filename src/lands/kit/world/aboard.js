import { sense } from '../sense.js'
import { within } from './outlines.js'

// Who comes along when solid things move: what is built into them, lies or stands on them, hangs in them,
// or is just in the air inside of them.
const R = Math.round

// A loose square that lies in its hole, is on its way there or is still held where somebody put it lies nowhere.
const nowhere = (it) => ['home', 'leap', 'away'].includes(it.mode) || (!!it.place && !it.trusts)

export const isLoad = (w, it) =>
  it.what !== undefined &&
  !it.gone &&
  !it.broken &&
  it !== w.carried &&
  !it.land.state.holders?.has(it) &&
  !!w.sideOf(it) &&
  !(it.kind.square && nowhere(it))
// Animals look after themselves.
export const free = (thing) => !!thing && 'under' in thing

/** Answers `along(ways)`, which way everything goes, and `herWay(all)`, which way she does. */
export function aboard(w) {
  function along(ways) {
    const all = new Map(ways)
    const board = (it, way) => {
      for (const one of it.crew ?? []) {
        if (all.has(one) || free(one)) continue
        all.set(one, way)
        board(one, way)
      }
    }
    for (const [it, way] of ways) board(it, way)
    for (const one of w.awake) {
      if (all.has(one) || !free(one) || one === w.carried) continue
      const way = wayOf(all, one)
      if (way) all.set(one, way)
    }
    for (const [it, way] of ways)
      for (const one of it.freight ?? []) {
        // Awake it speaks for itself, asleep it lies where it was left.
        const awake = w.awake.includes(one)
        if (one.gone || (awake && all.get(one) !== way)) it.freight.delete(one)
        else if (!awake) all.set(one, way)
      }
    return all
  }

  /** Which way whatever carries a load is going. */
  function wayOf(all, one) {
    const holder = one.land.state.holders?.get(one)
    if (holder) return all.get(holder)
    if (one.under) return root(all, one.under)
    for (const [it, way] of all) if (within(it, one.x, one.y - 2)) return way
  }
  function root(all, thing) {
    for (let at = thing; at; at = at.under) if (all.has(at)) return all.get(at)
  }

  /** And whatever carries her. */
  function herWay(all) {
    const h = w.hero
    if (!h || h.ride) return undefined
    if (h.ground) return root(all, h.ground)
    const s = sense(h)
    const { hold } = h
    if (hold?.kind === 'cable' && !all.has(w.gear.tools.cable.hanging)) return undefined
    if (hold?.kind === 'rope' && hold.thing) return all.get(hold.thing)
    if (hold?.kind === 'rope' && w.plane.rope(R(h.x), h.y - s * 18, h.old)) return undefined
    for (const [it, way] of all) {
      if (!it.shape || !w.here(it)) continue
      if (within(it, h.x, h.y - s * 16) || (hold && within(it, h.x, h.y - s * 26))) return way
    }
  }

  return { along, herWay }
}
