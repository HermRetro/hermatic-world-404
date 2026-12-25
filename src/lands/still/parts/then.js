// Through the handheld the tower stands, so what has fallen of it is not there: only what she stands on herself
// stays under her feet, or she would drop out of it by looking.
const kind = {
  always: true,
  start(it) {
    const { things } = it.land
    it.parts = things
      .filter((one) => one.shape || one.name.startsWith('stone-') || one.name === 'otis')
      .map((one) => [
        one,
        things.filter((other) => other === one || other.aboard === one || other.carriedBy === one.name),
      ])
    it.under = null
    age(it)
  },
  step(it, w) {
    const h = w.hero
    // In a leap it is still the one she came from.
    if (h.old || !h.ground) return
    const under = h.ground.aboard ?? h.ground
    if (under === it.under) return
    it.under = under
    age(it)
  },
}

function age({ parts, under }) {
  for (const [one, all] of parts) for (const each of all) each.era = one === under ? undefined : 'now'
}

/** Looks after what of the tower is seen through the handheld. One for the land. */
export const standing = () => ({ kind, id: 'standing', x: 0, y: 0, free: true })
