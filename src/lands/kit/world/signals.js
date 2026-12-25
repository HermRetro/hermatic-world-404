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
  }
  w.meets = (it, when = it.when) => {
    if (when === undefined) return true
    if (typeof when === 'function') return !!when(w, it)
    if (Array.isArray(when)) return when.every((one) => w.meets(it, one))
    return when[0] === '!' ? !w.on(it.land, when.slice(1)) : !!w.on(it.land, when)
  }
  w.keep = (it) => w.found.add(savedAs(it))
  w.kept = (it) => w.found.has(savedAs(it))

  /** A thing with `era: 'then'` is only there on the old page, one with `era: 'now'` only outside it. */
  w.here = (it) => !it.era || (it.era === 'then') === !!w.hero?.old
}
