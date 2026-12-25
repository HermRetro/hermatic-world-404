// Whoever is only a hand, a back or a face behind glass and still says something. A list of things to say, the
// first that fits and was not said yet, and then round and round through the rest.

/**
 * @param {{ say: any, test?: (w: any, it: any) => boolean, once?: boolean }[]} beats in the order they matter
 */
export function telling(beats) {
  return {
    start(it) {
      it.told = new Set()
      it.turn = 0
    },
    /** What comes next, or null. What is said `once` is kept as found. */
    next(it, w) {
      const mark = (n) => it.id + '/said/' + n
      const fits = beats
        .map((beat, n) => ({ ...beat, n }))
        .filter(({ test, once, n }) => (!test || test(w, it)) && !(once && w.found.has(mark(n))))
      if (!fits.length) return null
      const beat = fits.find(({ n }) => !it.told.has(n)) ?? fits[it.turn++ % fits.length]
      it.told.add(beat.n)
      if (beat.once) w.found.add(mark(beat.n))
      return beat.say
    },
  }
}
