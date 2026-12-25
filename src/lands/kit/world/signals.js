// Signals belong to their land. A kept one is remembered for good.
const wire = (land, name) => (name.includes('/') ? name : land.id + '/' + name)

/** What is on, what is found, and who waits for it. */
export function signals(w) {
  w.on = (land, name) => {
    const key = wire(land, name)
    return w.signals.get(key) ?? w.found.has('on:' + key)
  }
  w.set = (land, name, value, keep = false) => {
    const key = wire(land, name)
    w.signals.set(key, value)
    if (keep && value) w.found.add('on:' + key)
  }
  w.meets = (it, when = it.when) => {
    if (when === undefined) return true
    if (typeof when === 'function') return !!when(w, it)
    if (Array.isArray(when)) return when.every((one) => w.meets(it, one))
    return when[0] === '!' ? !w.on(it.land, when.slice(1)) : !!w.on(it.land, when)
  }
  w.keep = (it) => w.found.add(it.id)
  w.kept = (it) => w.found.has(it.id)

  /** A thing with `era: 'then'` is only there on the old page, one with `era: 'now'` only outside it. */
  w.here = (it) => !it.era || (it.era === 'then') === !!w.hero?.old
}
