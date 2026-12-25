// Where somebody is by the clock, and nothing else: the same hour always gives the same place. A round is
// one long line, the ways one after the other, and a place on it is how far along that line somebody is.

/**
 * @param {{ at: number, long: number }[]} stops when each is set out for, in order, and how long the way
 *   there is, in pixels. The first way leads from the last stop, or is nothing where there is no way round.
 * @param {{ every?: number, second?: number, pace?: number }} [how] `every` how much clock a round takes,
 *   without it the last stop is the end; `second` how many seconds one of the clock lasts, 0 for a clock
 *   nobody can watch
 */
export function timetable(stops, { every, second = 1, pace = 34 } = {}) {
  const from = []
  let total = 0
  for (const { long } of stops) {
    from.push(total)
    total += long
  }
  // A long way before a short stay is walked faster, not left out.
  const takes = stops.map(({ at, long }, n) => {
    const next = stops[n + 1]?.at ?? (every ? stops[0].at + every : Infinity)
    return Math.min(second ? long / pace / second : 0, (next - at) * 0.9)
  })

  /** What the clock says: the stop that is set out for or reached, and how far along the round that is. */
  function when(clock) {
    const first = stops[0].at
    const t = every ? first + ((((clock - first) % every) + every) % every) : clock
    let n = 0
    while (n + 1 < stops.length && stops[n + 1].at <= t) n++
    // Before the first stop there is nowhere to come from.
    const part = takes[n] && t >= first ? Math.min(1, (t - stops[n].at) / takes[n]) : 1
    return { stop: n, along: from[n] + stops[n].long * part, there: part === 1 }
  }

  /** The shorter way from one place on the round to another, below nothing when it leads back. */
  function gap(a, b) {
    const way = b - a
    if (!every || !total) return way
    const round = ((way % total) + total) % total
    return round > total / 2 ? round - total : round
  }
  const wrapped = (along) => (every && total ? ((along % total) + total) % total : along)
  /** Which way a place on the round belongs to, and how far along that way it is. */
  function legAt(along) {
    let n = stops.length - 1
    while (n > 0 && from[n] > along) n--
    return { leg: n, part: along - from[n] }
  }
  /** How fast a way is walked, in pixels a second. */
  const speed = (n) => (takes[n] ? stops[n].long / takes[n] / second : pace)
  return { speed, when, gap, wrapped, legAt, from, total }
}
