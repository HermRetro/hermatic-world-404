// The way of something alive through the time of this land: `[T, column, row]` of its feet, in order, with a fourth
// number for how many pixels high it leaps on its way there.

/** Where it is at a time, `{ col, row, up, goes }`; `goes` is the way it moves as T goes forward, -1, 0 or 1. */
export function wayAt(way, t) {
  const n = way.findIndex(([at]) => at > t)
  if (n <= 0) return { col: way.at(n)[1], row: way.at(n)[2], up: 0, goes: 0 }
  const [[t0, c0, r0], [t1, c1, r1, leap = 0]] = [way[n - 1], way[n]]
  const u = (t - t0) / (t1 - t0)
  return {
    col: c0 + (c1 - c0) * u,
    row: r0 + (r1 - r0) * u,
    up: leap * 4 * u * (1 - u),
    goes: Math.sign(c1 - c0),
  }
}
