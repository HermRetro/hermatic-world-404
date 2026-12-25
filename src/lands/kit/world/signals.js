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

  /**
   * Whether a thing is there for somebody who looks at today or, with `old`, through the handheld. One with
   * `era: 'then'` is only on the old page, one with `era: 'now'` only outside it, and one with `page`, a name
   * or several, only while its own place shows such a page. The rope and the posts of a ride are there with it.
   */
  w.here = (part, old = !!w.hero?.old) => {
    const it = part.ride ?? part
    if (it.era && (it.era === 'then') !== old) return false
    return !it.page || [it.page].flat().includes(w.plane.showing(it.land, it.x, it.y - 4, old))
  }

  /** On which side of the handheld a thing is: `now`, `then`, `both`, or null where it is not there at all. */
  w.sideOf = (it) => {
    const { page, era } = it.ride ?? it
    if (!page) return era ?? 'both'
    const now = w.here(it, false)
    return w.here(it, true) ? (now ? 'both' : 'then') : now ? 'now' : null
  }
}
