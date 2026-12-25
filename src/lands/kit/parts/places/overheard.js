const kind = {
  start: (it) => Object.assign(it, { next: null, turn: 0 }),
  step(it, w) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < it.near[0] && Math.abs(h.y - 17 - it.y) < it.near[1]
    if (!near || !w.here(it) || !w.meets(it)) {
      // Whoever goes away and comes back at once does not hear them begin again.
      if (it.next < w.time) it.next = null
      return
    }
    it.next ??= w.time + it.first
    if (w.line || w.time < it.next) return
    const words = [it.says].flat()
    if (it.once && it.turn >= words.length) return
    it.next = w.time + it.every
    w.say(words[it.turn++ % words.length], it, { murmur: true })
  },
}

/**
 * Voices from the other side of a wall, from under a floor or out of a pipe: heard by whoever stays near, one line
 * after another. Nobody is seen, so let a crack, a lit chink or a pipe show where they come from.
 *
 *     at(14, 8, overheard({ says: texts.neighbours, near: [120, 60] }))
 *
 * - `says` one line or a list of them, words out of the texts of the land
 * - `near` pixels to the side and up or down in which it is heard
 * - `first` seconds she has to be there before it begins, `every` seconds from one line to the next
 * - `once` true: the list is said to its end and not again until the land is loaded anew
 * - `when` only while this holds; with `era: 'then'` it is a voice of the old page
 * @param {{ says: string | string[], near?: [number, number], first?: number, every?: number, once?: boolean, [more: string]: any }} options
 */
export const overheard = ({ near = [100, 70], first = 1, every = 24, once = false, ...more }) => ({
  kind,
  w: 16,
  h: 8,
  free: true,
  near,
  first,
  every,
  once,
  ...more,
})
