import { at } from '../kit/place.js'
import { source } from '../sound/source.js'
import { markOf, named } from './parts/house.js'
import { held, pulse } from './parts/pulse.js'

// What is heard here besides what she wakes herself: every part of the house has its own air, and the music has
// as many voices as there are marks in the hall.

/** Tiles and cut stone ring, brass sings, and towels say nothing. */
export const sound = { steps: { 1: 'stone', 2: 'stone', 3: 'metal', 4: 'grass', 5: 'sand', 6: 'stone' } }

/** Airs of the rooms, written like those in `../sound/airs.js`; the maps name them. */
export const airs = {
  // The burrows are still near.
  door: {
    breath: [260, 1.4, 0.022],
    small: [['drip', 3.1, 0.7], ['drip', 7.7, 0.4], ['frog', 29, 0.3], ['behind:pour', 13, 0.7]],
    music: 0.8,
  },
  pool: {
    breath: [420, 1.3, 0.024],
    small: [['lapping', 4.7, 0.7], ['drip', 5.3, 0.6], ['bubble', 17, 0.4], ['behind:splash', 37, 0.6]],
  },
  // Where people waited: a clock that nobody winds any more.
  hall: {
    breath: [310, 1.3, 0.022],
    hum: [41, 0.01],
    small: [['tick', 1.463, 0.22], ['behind:pour', 8.3, 0.8], ['creak', 23, 0.3], ['brass', 31, 0.2]],
  },
  // The model is so quiet that one hears its small wheels.
  table: { breath: [180, 1.2, 0.01], small: [['tick', 2.93, 0.16], ['glass-note', 26, 0.2], ['drip', 11, 0.3]], music: 0.55 }, // prettier-ignore
  boilers: {
    breath: [150, 1.1, 0.034],
    hum: [33, 0.02],
    small: [['iron', 7.9, 0.4], ['steam', 19, 0.35], ['behind:knock', 11, 0.7], ['purr', 31, 0.25]],
    music: 0.75,
  },
  changing: {
    breath: [280, 1.4, 0.018],
    small: [['drip', 4.9, 0.5], ['wood', 21, 0.3], ['behind:hum', 34, 0.7], ['cloth', 27, 0.25]],
    music: 0.8,
  },
  nave: {
    breath: [210, 1.8, 0.034],
    hum: [38, 0.012],
    small: [['drip', 6.1, 0.8], ['behind:great-breath', 23, 0.6], ['behind:iron', 37, 0.6], ['lapping', 8.7, 0.4]],
  },
  gate: { breath: [350, 1.6, 0.026], small: [['wind', 14, 0.3], ['drip', 5.7, 0.7], ['behind:steps', 41, 0.6]], music: 0.75 }, // prettier-ignore
  // Everything through the wall, and something large that turns over now and then.
  under: {
    breath: [130, 1.5, 0.04],
    hum: [30, 0.022],
    small: [['bubble', 5.9, 0.6], ['behind:great-breath', 12, 0.9], ['behind:iron', 27, 0.6]],
    music: 0.5,
  },
  pumps: {
    breath: [190, 1.2, 0.028],
    hum: [36, 0.02],
    small: [['iron', 9.7, 0.35], ['steam', 23, 0.3], ['behind:pour', 13, 0.7]],
    music: 0.8,
  },
  linen: { breath: [240, 1.2, 0.014], small: [['cloth', 13, 0.35], ['drip', 9.1, 0.4], ['behind:pump', 7.4, 0.6]], music: 0.7 }, // prettier-ignore
  shelves: {
    breath: [200, 1.2, 0.012],
    small: [['tick', 1.463, 0.3], ['tock', 2.11, 0.2], ['duck', 47, 0.18], ['behind:pour', 17, 0.5]],
    music: 0.7,
  },
  crypt: { breath: [120, 1.7, 0.032], small: [['drip', 3.7, 1], ['chain', 29, 0.25], ['behind:giant', 53, 0.6]], music: 0.6 }, // prettier-ignore
  seabed: {
    breath: [160, 1.6, 0.034],
    hum: [42, 0.014],
    small: [['lapping', 5.1, 0.6], ['bubble', 7.7, 0.5], ['behind:whale', 61, 0.6], ['crystal', 27, 0.2]],
    music: 0.7,
  },
  well: { breath: [140, 2, 0.04], small: [['drip', 2.9, 1], ['drip', 7.1, 0.7], ['chain', 17, 0.25], ['lapping', 6.7, 0.5]], music: 0.65 }, // prettier-ignore
} // prettier-ignore

// Which of the squares sound through a wall, or not at all: first and last column and row.
const within = (col, row, /** @type {number[]} */ [c0, c1, r0, r1]) =>
  col >= c0 && col <= c1 && row >= r0 && row <= r1
const cubby = [157, 166, 38, 45]
const listening = [122, 137, 17, 23]
const theTable = [122, 160, 0, 16]
const rain = [162, 199, 0, 18]
const hall = [82, 158, 20, 60]

/**
 * Every mark in the hall is a voice more: with none only the organ is left, far away; with three all of them play.
 * Before the great wheel turns there is no music at all, and afterwards all of it.
 */
export function music(w, land) {
  const [col, row] = [(w.hero.x - land.left) / 16, (w.hero.y - land.top) / 16]
  const rod = named(land, 'rod')
  const breath = 1 - held(rod)
  if (breath < 1) return { mix: 0, room: 'hall' }
  const { fresh } = land.state
  if (fresh && w.time - fresh < 40) return { mix: 1, room: 'hall', whole: 1 }
  if (within(col, row, cubby)) return { mix: { lead: 0.25, second: 0, floor: 0, beat: 0, run: 0 }, room: 'wall', rate: 0.75 } // prettier-ignore
  if (within(col, row, listening)) return { mix: { lead: 0, second: 0.8, floor: 0, beat: 0, run: 0 }, room: 'wall' } // prettier-ignore
  const n = land.kept.n / 3
  const done = w.on(land, 'main') ? 1 : 0
  // While water runs the rest steps back, and one can follow it by ear.
  const calm = 1 - 0.55 * pulse(land, w)
  if (within(col, row, theTable))
    return { mix: { lead: 0.5 * calm, second: 0, floor: 0.2, beat: 0, run: 0.6 * done }, room: 'far' }
  // Who sits down here no longer hears any music, and finds that the pails keep its time.
  if (within(col, row, rain))
    return { mix: { lead: 0.6 * calm, second: 0.4, floor: 0.6, beat: 0.5, run: 0 }, room: 'near' }
  // Leave the four pipes clear until the last stop answers.
  if (within(col, row, hall) && named(land, 'organ')?.round)
    return { mix: { lead: 0, second: 0, floor: 0.2 * n, beat: 0, run: 0 }, room: 'hall' }
  if (within(col, row, hall))
    return {
      mix: { lead: calm * (0.35 + 0.65 * n), second: 0.5 + 0.5 * n, floor: n, beat: 0.8 * n * n, run: Math.max(0, n - 0.6) + 0.4 * done }, // prettier-ignore
      room: 'hall',
      whole: done,
    }
  if (row > 60) return { mix: { lead: 0.7 * calm, second: 0.6, floor: 0.7, beat: 0.35, run: 0.4 * done }, room: 'hall' } // prettier-ignore
  if (col < 60 && row > 36) return { mix: { lead: 0.6 * calm, second: 0.5, floor: 0.6, beat: 0, run: 0 }, room: 'wall' } // prettier-ignore
  return { mix: { lead: calm, second: 0.8, floor: 0.8, beat: 0.7, run: 0.6 }, room: 'near' }
}

// The hall itself is a pipe. It sounds the deeper the more of it is open, and what is running through the house
// is heard in it everywhere, as a hum that rises and sinks again.
const tones = [-12, -9, -7, -5]
const resonant = {
  always: true,
  step(it, w) {
    const h = w.hero
    const away = Math.max(0, it.land.left + 82 * 16 - h.x, h.x - it.land.left - 158 * 16)
    const near = Math.max(0, 1 - away / 500)
    const rod = named(it.land, 'rod')
    if (near > 0 && held(rod) < 0.5) {
      // Follow the water itself, even while the mark is still on its way.
      const mark = Math.max(0, Math.min(3, markOf(it.land, 'n')))
      const low = Math.floor(mark)
      const pitch = tones[low] + (tones[Math.ceil(mark)] - tones[low]) * (mark - low)
      w.hold('organ', { id: it.id, pitch, gain: 0.1 * near })
    }
    const runs = pulse(it.land, w, 0.3)
    if (runs > 0.02) w.hold('hum', { id: it.id + '-runs', pitch: -10 + 5 * runs, gain: 0.2 * runs })
  },
}

const quietly = (col, row, options) =>
  at(col, row, source({ range: 260, volume: 0.5, free: true, ...options }))
/** Things that make a noise where they are drawn, and some that only she hears who sits still. */
export const voices = [
  at(119, 34, { kind: resonant, id: 'resonant', w: 1, h: 1, free: true }),
  quietly(33, 34, { id: 'sounds-boiler', sound: 'fire', every: 2.4, volume: 0.35 }),
  quietly(114, 14, { id: 'sounds-pipe', sound: 'water', every: 3.3, volume: 0.2, range: 340 }),
  quietly(170, 34, { id: 'sounds-oilskin', sound: 'drip', every: 1.9, volume: 0.3, range: 180 }),
  quietly(176, 13, { id: 'sounds-pail', sound: 'plip', every: 1.463, volume: 0.45 }),
  quietly(182, 13, { id: 'sounds-pail-2', sound: 'drip', every: 2.195, volume: 0.45 }),
  // In the rock under the towels something very old lies on its side.
  quietly(12, 76, { id: 'sounds-bones', sound: 'great-breath', every: 11, hidden: true, range: 900, volume: 0.4 }), // prettier-ignore
  quietly(74, 44, { id: 'sounds-window', sound: 'muffled', every: 9, hidden: true, range: 380 }),
  quietly(181, 27, {
    id: 'sounds-bather',
    sound: 'hum',
    every: 8,
    hidden: true,
    range: 300,
    volume: 0.4,
  }),
]
