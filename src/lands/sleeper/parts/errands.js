// Leaving home for more than one reason. For a single piece of the country see `leaves.js`.
const pause = 10

/**
 * A day of leaving home for one reason or another and always coming back. `why(w, land)` is the number of
 * the reason, 0 for none; `stops[n - 1]` where that leads.
 */
export const errands = (why, home, stops, pace) => ({
  pace,
  every: 2 * pause * stops.length,
  excuse: null,
  stops: stops.flatMap((stop, n) => [
    { ...stop, at: 2 * n * pause },
    { to: [0, 0], ...home, at: (2 * n + 1) * pause, name: 'home' },
  ]),
  clock(w, land, it) {
    const goes = why(w, land)
    if (goes !== it.goes) {
      it.since = it.goes === undefined ? w.time - pause : w.time
      it.last = it.goes || 1
      it.goes = goes
      it.isOut = goes > 0
    }
    const spent = Math.min(pause - 0.1, w.time - it.since)
    return goes ? 2 * (goes - 1) * pause + spent : (2 * it.last - 1) * pause + spent
  },
})
