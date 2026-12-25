import { size } from '../kit/tiles.js'

// What the valley sounds like. The tune of the main road, so slow that nobody knows it any more; each
// room lets less or more of it through, and has an air of its own.
export const sound = {
  // Everything that lies here has edges, and slabs and boxes sound of nothing else.
  steps: { 1: 'stone', 2: 'square', 3: 'wood', 4: 'metal', 5: 'paper', 6: 'metal', boards: 'wood' },
}

const nothing = { lead: 0, second: 0, floor: 0, beat: 0, run: 0 }
// Shelf a: nothing happens there, and it can be heard.
const quiet = { right: -2640 + 94 * size, bottom: 2564 + 18 * size }

const falls = (h) => !h.ground && !h.hold && h.vy > 60 && (h.ride?.safe || h.y - h.lastFloor > 120)

/** Falling there is only the wind. What follows her down brings its own notes. */
export function music(w) {
  const h = w.hero
  if (falls(h)) return { mix: nothing }
  if (h.x < quiet.right && h.y < quiet.bottom) return { mix: { ...nothing, second: 0.5 }, room: 'far' }
  // Whoever sits down hears the notes that were left out.
  return { whole: w.quiet >= 1 ? 1 : 0 }
}

/** What each room does to the tune, and what goes on in it all the time. */
export const airs = {
  bed: { air: 'den', music: { mix: { run: 0, beat: 0 } } },
  shaft: { air: 'cave', music: { room: 'far', mix: { beat: 0 } } },
  cliff: { air: 'drawing' },
  falling: { air: 'white' },
  // Somebody's home, and somebody plays next door.
  six: { air: 'parlour', music: { room: 'wall', mix: { second: 0, run: 0, beat: 0 } } },
  tunnel: { air: 'between', music: { room: 'hall', mix: { lead: 0.5 } } },
  // Fields wait to be filled in. Time does as well.
  fields: { air: 'halt' },
  post: { air: 'station', music: { room: 'hall' } },
  hill: { air: 'open', music: { room: 'far', whole: 1 } },
  // A picture that is on, with nobody to look at it.
  nobody: { air: 'dead', music: { room: 'speaker', mix: { second: 0, run: 0 } } },
  counter: { air: 'works', music: { room: 'hall', mix: { lead: 0.6 } } },
  sea: { air: 'cistern', music: { room: 'far', rate: 0.75, mix: { beat: 0, run: 0 } } },
}
