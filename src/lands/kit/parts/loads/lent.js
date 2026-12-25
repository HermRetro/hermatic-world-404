// What was put away for good stays there when the game is loaded, also in another land. The save says so
// with a name for each such place, `rest:<place>=<land>:<load>`.
const opening = 'rest:'
const nameOf = (it) => (it.native ?? it.land).id + ':' + it.name
const entry = (place, name) => opening + place + '=' + name

// Read once for every set of names: which load is in which place.
const lists = new WeakMap()
function listOf(w) {
  let list = lists.get(w.found)
  if (list) return list
  list = new Map()
  for (const name of w.found) {
    const cut = name.lastIndexOf('=')
    if (name.startsWith(opening) && cut > 0)
      list.set(name.slice(cut + 1), name.slice(opening.length, cut))
  }
  lists.set(w.found, list)
  return list
}

/** Whether a load has its place somewhere else and is therefore not at home. */
export const lent = (w, it) => listOf(w).has(nameOf(it))

/** Which load a place has been given, as `[land, name]`, or null. */
export function loanOf(w, place) {
  for (const [name, id] of listOf(w)) {
    if (id !== place.id) continue
    const cut = name.indexOf(':')
    return [name.slice(0, cut), name.slice(cut + 1)]
  }
  return null
}

/** Remembers that a place has a load. */
export function lend(w, place, it) {
  w.keep(place)
  // What only came into the world while playing is not there to be found again, but for a gift.
  if (it.fresh && !it.pile && !it.lasts) return
  const name = nameOf(it)
  listOf(w).set(name, place.id)
  w.found.add(entry(place.id, name))
}

/** Forgets it again, because it was taken back. */
export function forget(w, place) {
  w.found.delete(place.id)
  const loan = loanOf(w, place)?.join(':')
  if (!loan) return
  listOf(w).delete(loan)
  w.found.delete(entry(place.id, loan))
}
