import { airs } from '../sound/airs.js'
import { changed, phrases } from '../sound/phrases.js'
import { ring } from '../kit/ring.js'
import { indoors } from './fog.js'
import { thing } from './parts/find.js'

// Eight bars, over and over. From hill to hill one note of them is another one and stays so, and nothing but the
// oldest hill of all has them as they were.
const size = 16
const breath = 4
// The feet keep their 11.7 seconds even across a fold.
const passing = 1404
export const fog = {
  ...airs.fog,
  breath: [235, 1.35, 0.019],
  small: airs.fog.small.filter(([name]) => name !== 'behind:steps'),
}
const bell = 23

/** What each hill does to the tune: which of the four phrases, which eighth, and the step that stands there now. */
const wrong = {
  2: [1, { 8: 3 }],
  3: [2, { 10: 2 }],
  4: [0, { 7: 4 }],
  5: [3, { 4: 1 }],
  7: [2, { 14: -1 }],
}
const tunes = []
for (let hill = 0, tune = phrases.slice(0, 4); hill < 9; hill++) {
  if (wrong[hill]) {
    const [n, notes] = wrong[hill]
    tune = tune.map((phrase, i) => (i === n ? changed(phrase, notes) : phrase))
  }
  tunes.push(tune)
}
export const tuneOf = (hill) => tunes[hill] ?? tunes[0]

/** 0 beside the hill, 1 inside the soft way. */
const isInside = (h, land) =>
  h.y > land.top + 31 * size && h.x > land.left + 46 * size && h.x < land.left + 140 * size

export function music(w, land) {
  const h = w.hero
  const { hill } = land.kept
  if (hill === 6) return { mix: 0 }
  if (hill === 8) {
    const sat = thing(land, 'newcomer')?.sat
    if (sat && h.ride?.bench) return { mix: { lead: 1 }, stays: 0.55 }
    return { mix: { lead: sat ? 1 : 0 } }
  }
  // The soft way hums by itself.
  if (isInside(h, land)) return { room: 'wall', mix: { lead: 0, floor: 0.9 } }
  if (indoors(h) && h.x > land.left + 126 * size) return { room: 'speaker', tune: tuneOf(hill) }
  // It stays with the ring. Beside it one hears it from over there.
  const beside = Math.max(land.left + 77 * size - h.x, h.x - land.left - 203 * size)
  if (beside > 0)
    return { room: 'far', tune: tuneOf(hill), mix: { lead: Math.max(0.45, 1 - beside / 900) } }
  if (hill === 3 && !w.on(land, 'warm')) return { room: 'wall', tune: tuneOf(hill) }
  return { room: hill === 7 ? 'hall' : 'near', tune: tuneOf(hill) }
}

/** What there is to hear in the evening at Last Post, and that is hardly anything. */
export const outside = {
  breath: [430, 0.6, 0.022],
  small: [
    ['cricket', 3.1, 0.35],
    ['behind:owl', 29, 0.6],
    ['wires', 13, 0.3],
    ['rustle', 17, 0.3],
  ],
}
/** Above the fog: a little air, and very far away somebody else's evening. */
export const above = {
  breath: [620, 0.5, 0.03],
  small: [
    ['gust', 19, 0.3],
    ['behind:bell', 47, 0.35],
  ],
}
/** The end of everything. Here one hears oneself. */
export const farSide = {
  breath: [300, 0.6, 0.026],
  small: [
    ['bough', 21, 0.3],
    ['behind:great-breath', 16, 0.35],
  ],
}

const isInDip = (h, land) => {
  const col = (h.x - land.left) / size
  return h.y < land.top + 29 * size && ((col > 88 && col < 112) || (col > 168 && col < 192))
}

/** Once a step: something breathes, and where the way out is a bell rings. */
export function step(land, w) {
  const h = w.hero
  if (h.old || h.y < land.top || h.x < land.left || h.x > land.right) return
  const beat = (seconds) => w.ticks % (seconds * 120) === 0
  if (beat(breath)) w.noise('great-breath', h.x, h.y + 130, { volume: isInside(h, land) ? 0.55 : 0.16 })
  if (land.kept.hill && w.ticks % passing === passing / 2)
    w.noise('behind:steps', h.x - 240, h.y - 16, { volume: 1.35 })
  // The marsh's own bell: on the ring east is always the way out, whatever the signpost says.
  if (beat(bell) && isInDip(h, land) && w.on(land, 'marsh/bell')) {
    const [x, y] = [h.x + 330, h.y - 60]
    w.noise('bell', x, y, { volume: 0.4 })
    ring(w, land, x, y, { from: 30, to: 210, lasts: 2.6, color: '#bccbd6' })
  }
}
