// Whoever knocks at one of the nine hulls hears a creak, and Osa, wherever she is in the yard, knows by it which
// one it was.
const kind = {
  start: (it) => (it.last = -9),
  hear(it, w, { name, note }) {
    if (name !== 'creak' || !it.lines[note] || w.time - it.last < 1.2) return
    const who = it.land.things.find((one) => one.name === it.who)
    if (!who || who.away || who.sleeping || who.telling || who.paper) return
    if (w.line && !w.line.murmur) return
    it.last = w.time
    w.say(it.lines[note], who, { murmur: Math.abs(w.hero.x - who.x) > 200 })
  },
}

/** `lines` by the note of the creak, spoken by the person called `who`. */
export const hullEar = (options) => ({
  kind,
  square: [262, 27],
  free: true,
  keen: 360,
  w: 16,
  h: 16,
  ...options,
})
