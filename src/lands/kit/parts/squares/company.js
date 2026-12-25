// The squares that are away from home because of her. Such a square stays awake however far its own land
// is, and one that walks behind her or sits on her head is still with her after the game was closed: the
// save knows it as `with:<id>`. Until its land has arrived a stand-in walks in its place.
const far = { x: 900, y: 620 }

const nameOf = (it) => 'with:' + it.art

/** Whether somebody else walks here in its place. */
export const replaced = (it, w) => !!it.art && !it.stands && w.found.has(nameOf(it))

/** It comes along from now on, or no longer. */
export function accompany(it, w, along) {
  if (along) w.company.add(it)
  if (it.along === along) return
  it.along = along
  if (!it.art) return
  // The gold one never stays: nobody has it with them when they come back.
  if (it.loner) return along && w.found.add('square:' + it.art)
  if (along) w.found.add(nameOf(it)).add('square:' + it.art)
  else w.found.delete(nameOf(it))
}

/** Counts how long it has been out of her sight, and says whether it is time to go home. */
export function lonely(it, w, dt) {
  const h = w.hero
  const seen = Math.abs(h.x - it.x) < far.x && Math.abs(h.y - it.y) < far.y
  it.alone = seen ? 0 : (it.alone ?? 0) + dt
  return it.alone > 2
}

/** Out of her company for good: home, or back where it was found. */
export function part(it, w) {
  accompany(it, w, false)
  w.company.delete(it)
  if (it.stands) w.remove(it)
}

/** Somebody has taken it from her. One that is known by name is then nowhere else, whoever walked in its place. */
export function give(it, w) {
  part(it, w)
  if (it.art) w.found.add('given:' + it.art)
}
export const givenAway = (it, w) => w.found.has('given:' + it.art)

/** Lets those that were with her when the game was closed walk behind her again. */
export function rejoin(w, square) {
  for (const name of w.found) {
    const art = name.startsWith('with:') ? name.slice(5) : null
    if (!art) continue
    if (w.squares.loose[art]) w.add(w.lands.get('road'), square({ art, stands: true, x: 0, y: 0 }))
    else w.found.delete(name)
  }
}

/** Whether a square of the world is with her now, on her head or behind her. */
export const isWithHer = (w, art) =>
  w.found.has('with:' + art) || [...w.company].some((it) => it.art === art && it.along)

/**
 * Brings one home whose hole does not stand in the world, like the corner of the picture in the cabin.
 * Only if it is with her; says whether it was.
 */
export function deliver(w, art) {
  if (!isWithHer(w, art)) return false
  w.found.add('home:' + art).add('square:' + art)
  for (const it of [...w.company]) {
    if (it.art !== art) continue
    if (w.carried === it) {
      w.carried = null
      w.hero.carry = false
    }
    it.mode = 'home'
    part(it, w)
  }
  w.found.delete('with:' + art)
  return true
}
