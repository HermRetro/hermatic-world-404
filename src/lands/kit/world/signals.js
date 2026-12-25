import { holderOf } from '../parts/loads/holders.js'

// Signals belong to their land, and a kept one is remembered for good. A name with a colon, `item:key`
// or `home:marsh-2`, belongs to the whole world: it is what she has or has done, and never goes off again.
const wire = (land, name) => (name.includes('/') ? name : land.id + '/' + name)
const worldly = (name) => name.includes(':')
const savedAs = (it) => (it.name && worldly(it.name) ? it.name : it.id)

/** What is on, what is found, and who waits for it. */
export function signals(w) {
  w.on = (land, name) => {
    if (worldly(name)) return w.found.has(name)
    const key = wire(land, name)
    return w.signals.get(key) ?? w.found.has('on:' + key)
  }
  w.set = (land, name, value, keep = false) => {
    if (worldly(name)) return void (value && w.found.add(name))
    const key = wire(land, name)
    w.signals.set(key, value)
    if (keep && value) w.found.add('on:' + key)
    else if (keep) w.found.delete('on:' + key)
  }
  w.meets = (it, when = it.when) => {
    if (when === undefined) return true
    if (typeof when === 'function') return !!when(w, it)
    if (Array.isArray(when)) return when.every((one) => w.meets(it, one))
    return when[0] === '!' ? !w.on(it.land, when.slice(1)) : !!w.on(it.land, when)
  }
  w.keep = (it) => w.found.add(savedAs(it))
  w.kept = (it) => w.found.has(savedAs(it))

  // The posts and the rope of a ride know it as `ride`. What a kind of a land keeps under that name may be anything.
  const rootOf = (part) => {
    const { ride } = part
    const it = ride?.kind ? ride : part
    const holder = holderOf(it)
    return holder ? rootOf(holder) : it
  }
  const aboard = (it) => !!it.trip && it.trip === w.hero?.ride
  const shows = ({ page, land, x, y }, old) => {
    const now = w.plane.showing(land, x, y - 4, old)
    return typeof page === 'string' ? page === now : [page].flat().includes(now)
  }

  /**
   * Whether a thing is there for somebody who looks at today or, with `old`, through the handheld. One with
   * `era: 'then'` is only on the old page, one with `era: 'now'` only outside it, and one with `page`, a name
   * or several, only while its own place shows such a page, and one with `only` as long as these signals say so.
   * The rope and the posts of a ride are there with it, and a load with whatever holds it. What carries her stays
   * until she has got out.
   */
  w.here = (part, old = !!w.hero?.old) => {
    const it = rootOf(part)
    const { era, page, only } = it
    if (!era && !page && !only) return true
    if (aboard(it)) return true
    if (era && (era === 'then') !== old) return false
    if (only && !w.meets(it, only)) return false
    return !page || shows(it, old)
  }

  /** On which side of the handheld a thing is: `now`, `then`, `both`, or null where it is not there at all. */
  w.sideOf = (it) => {
    const { page, era, only } = rootOf(it)
    if (!page && !only) return era ?? 'both'
    const now = w.here(it, false)
    return w.here(it, true) ? (now ? 'both' : 'then') : now ? 'now' : null
  }

  /**
   * One step of a thing, if it is there. When its page or its signal goes it is told once, with `leave(it, w)`: what lasts
   * only as long as something lies on it or hangs from it is over then. What runs down says `runsOn` and does
   * so meanwhile. All else stays as it was left.
   */
  w.live = (it, dt) => {
    const { kind } = it
    const here = !!w.sideOf(it)
    if (it.absent !== !here) {
      if (!here && it.absent === false) kind.leave?.(it, w)
      it.absent = !here
    }
    if (here || kind.runsOn) kind.step?.(it, w, dt)
  }
}
