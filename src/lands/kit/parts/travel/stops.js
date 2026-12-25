// Who stops where. The list itself is `w.travel`, which the game brings along: `stops`, and `legs` between
// them for whatever runs on a line.

/** The entry of a stop in the list, by its net and its name there. */
export const stopNamed = (w, net, id) => w.travel.stops.find((one) => one.net === net && one.id === id)

/** Whether she may travel to a stop: she has stood there, or it is open to everybody. */
export function opened(w, stop) {
  if (stop.opens === true || (stop.opens && w.on(null, stop.opens))) return true
  return !stop.opens && w.on(null, stop.kept)
}

/** She has stood here, and that is remembered for good. */
export const learn = (w, stop) => w.set(null, stop.kept, true, true)

/** The pole, molehill or platform of a stop, or undefined while its land is not here. */
export const placeOf = (w, stop) =>
  w.lands
    .get(stop.land)
    ?.things.find((it) => !it.gone && it.stop === stop.id && it.kind.net === stop.net)

// A land that is here but has nothing standing at the stop cannot be reached.
const stands = (w, stop) => !w.lands.has(stop.land) || !!placeOf(w, stop)

/** All stops she can choose from here, in the order of the list. */
export const choices = (w, here) =>
  w.travel.stops.filter(
    (one) => one.net === here.net && one !== here && opened(w, one) && stands(w, one),
  )

/** The lines from one stop to another, one after the other, each with its points in order. */
export function route(w, net, from, to) {
  const legs = w.travel.legs.filter((leg) => leg.net === net)
  const ways = [{ at: from, legs: [] }]
  const seen = new Set([from])
  for (const way of ways) {
    if (way.at === to) return way.legs
    for (const leg of legs) {
      const back = leg.to === way.at
      const next = back ? leg.from : leg.from === way.at && leg.to
      if (!next || seen.has(next)) continue
      seen.add(next)
      const { around } = leg
      const line = around && w.on(null, around.when) ? around.points : leg.points
      const points = back ? line.toReversed() : line
      ways.push({ at: next, legs: [...way.legs, { ...leg, points, from: way.at, to: next }] })
    }
  }
  return []
}
