const again = 45

const kind = {
  start(it) {
    it.next = 0
    it.turn = 0
  },
  step(it, w) {
    const h = w.hero
    if (it.era === 'then' && !h.old) return
    if (w.line || w.time < it.next || !w.meets(it)) return
    if (Math.abs(h.x - it.x) > it.near[0] || Math.abs(h.y - it.y) > it.near[1]) return
    it.next = w.time + again
    const words = [typeof it.says === 'function' ? it.says(w, it.turn) : it.says].flat()
    w.say(words[it.turn++ % words.length], it, { murmur: true })
  },
}

/** A voice from the other side of a wall. `says` its lines or a function that picks one, `near` how far to the side and up it is heard. */
export const overheard = (options) => ({
  kind,
  w: 16,
  h: 8,
  free: true,
  era: 'then',
  near: [90, 90],
  ...options,
})
