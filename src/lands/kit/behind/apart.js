import { dayLength } from '../../../nature/climate.js'
import { sunsetHour } from '../../../nature/sun.js'

// Some of those behind her are the same one in every land, and she must never be able to tell that there
// could be two of them.

// A new game begins at sunset; days are counted from midnight.
const hours = (w) => ((w.sky?.seconds ?? w.time) / dayLength) * 24 + sunsetHour
const dayOf = (w) => Math.floor(hours(w) / 24)
const hourOf = (w) => Math.floor(hours(w))

const rules = {
  // One sighting a day in the whole world. The road remembers the day.
  arrow: {
    taken: (w) => w.keptOf('road').arrow === dayOf(w),
    take: (w) => (w.keptOf('road').arrow = dayOf(w)),
  },
  // The heron needs an hour from one land to the next.
  stilt: {
    taken: (w, land) => !!w.stilt && w.stilt.land !== land && w.stilt.hour === hourOf(w),
    take: (w, land) => (w.stilt = { land, hour: hourOf(w) }),
  },
}

/** Whether `'arrow'` or `'stilt'` cannot be in this land now, because it has been somewhere else. */
export const taken = (who, w, land) => !!who && rules[who].taken(w, land)

/** Says that it is here now. For a land that has a heron of its own: call it in every step it is seen. */
export function apart(who, w, land) {
  if (who) rules[who].take(w, land)
}
