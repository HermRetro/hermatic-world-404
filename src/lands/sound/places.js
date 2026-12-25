import { melody, bass } from '../../frontier/audio/score.js'

// The music of every land is the song of the old trails, played by other hands.
// A place picks its phrases from the song, adds one of its own, and has its own
// voices, register and pulse. The glitched ones play the same song broken, each
// in one way only.
const flute = { wave: 'triangle', cutoff: 1500, attack: 0.11, length: 3.8 }
const wood = { wave: 'triangle', cutoff: 980, attack: 0.03, length: 2.4 }
const harp = { wave: 'triangle', cutoff: 2900, attack: 0.008, length: 2.6 }
const reed = { wave: 'square', cutoff: 760, attack: 0.06, length: 2.2 }
const box = { wave: 'sine', cutoff: 5200, attack: 0.004, length: 2.2, over: 0.4 }
const bell = { wave: 'sine', cutoff: 4200, attack: 0.006, length: 5, over: 0.28 }
const brass = { wave: 'sawtooth', cutoff: 620, attack: 0.09, length: 2.6 }
const chip = { wave: 'square', cutoff: 1300, attack: 0.004, length: 1.7 }
const choir = { wave: 'triangle', cutoff: 700, attack: 0.5, length: 7 }

/** Two bars of the song: `notes` by eighth, `roots` by bar. */
export const phrases = melody.map((notes, i) => ({ notes, roots: [bass[i * 2], bass[i * 2 + 1]] }))
const own = (notes, ...roots) => ({ notes, roots })

const knock = { hz: 150, to: 92, duration: 0.09, gain: 0.05 }
const heart = { hz: 105, to: 48, duration: 0.17, gain: 0.07 }
const tap = { wave: 'noise', cutoff: 1500, duration: 0.035, gain: 0.03 }
const shaker = { wave: 'noise', cutoff: 5200, duration: 0.05, gain: 0.016 }
const pick = { wave: 'triangle', hz: 1480, to: 1420, duration: 0.09, gain: 0.014 }
const drop = { hz: 900, to: 1500, duration: 0.05, gain: 0.018 }

/**
 * What a land may say about its sound. Everything is optional.
 *
 * tune      the order of phrases, two bars each: a number of the song (0 to 7), one of its own, or null for a rest
 * lead      who plays it, `shift` steps of the scale higher or lower
 * second    who answers: the same tune `late` eighths behind
 * floor     what carries it: 'bass', 'drone', 'pluck' or null
 * beat      eight signs a bar for each drum: `x` strikes, `.` rests, `-` only while she moves
 * run       the figure that joins when she moves, in semitones over the root
 * broken    how the song is broken here, see score.js
 * air       the small sounds, by name from airs.js; a room may name another with its own `air`
 * steps     what is under her feet, by material 1 to 6 and `boards`
 * wind      how much of the weather's wind gets in where the sky is open
 *
 * @typedef {{ tune: any[], lead: any, second?: any, floor?: string, beat?: [any, string][], run?: number[],
 *   broken?: string, air: string, steps?: Record<string, string>, wind?: number, water?: number }} Place
 */
const ground = { 1: 'dirt', 2: 'stone', 3: 'wood', 4: 'grass', 5: 'stone', 6: 'metal', boards: 'wood' }

/** @type {Record<string, Place>} */
export const places = {
  // Low and round, a tune to hum while carrying something.
  burrows: {
    tune: [0, own({ 0: 0, 2: 1, 3: 2, 6: 0, 8: -1, 10: 0, 11: 1, 14: -2 }, 50, 47), 3, null, 6, 7],
    lead: { ...wood, shift: -5 },
    second: { ...harp, shift: 0, late: 8, soft: 0.45 },
    floor: 'pluck',
    beat: [
      [knock, 'x.....x.'],
      [tap, '..-...-.'],
    ],
    run: [0, 7, 12, 7],
    air: 'warren',
  },
  // Everything falls in threes, like drops into a full bucket.
  waterworks: {
    tune: [
      own({ 0: 4, 3: 2, 6: 0, 9: 4, 12: 1 }, 43, 45),
      2,
      null,
      5,
      own({ 1: 5, 4: 3, 7: 1, 10: 0 }, 47, 43),
      1,
    ],
    lead: { ...bell, shift: 0 },
    second: { ...harp, shift: -5, late: 3, soft: 0.7 },
    floor: 'bass',
    beat: [
      [drop, 'x..x..x.'],
      [heart, '-...-...'],
    ],
    run: [0, 12, 19, 7, 14, 24],
    air: 'cistern',
    steps: { 1: 'stone', 4: 'mud' },
    water: 0.12,
  },
  // A music box in a house on its side.
  undercroft: {
    tune: [2, own({ 0: 2, 4: 1, 6: 2, 8: 3, 12: 1 }, 47, 42), null, 7, 3, null],
    lead: { ...box, shift: 5 },
    second: { ...reed, shift: -5, late: 16, soft: 0.5 },
    floor: 'drone',
    beat: [[tap, 'x...-.x.']],
    run: [0, 7, 14, 7],
    air: 'street',
    steps: { 1: 'stone', 4: 'paper' },
  },
  // One bell and what the dark gives back.
  mines: {
    tune: [own({ 0: 0, 8: 3 }, 50, 43), 1, null, 4, own({ 2: 5, 10: 2 }, 47, 45), null],
    lead: { ...bell, shift: -5 },
    second: { ...bell, shift: 0, late: 3, soft: 0.5 },
    floor: 'drone',
    beat: [
      [pick, 'x..x....'],
      [heart, '-...-..-'],
    ],
    run: [0, 12, 7, 19],
    air: 'mine',
    steps: { 1: 'stone' },
  },
  // Gears: nothing is loud and nothing ever stops.
  clockwork: {
    tune: [
      own({ 0: 0, 1: 2, 2: 3, 3: 2, 4: 4, 5: 2, 6: 3, 7: 2, 8: 1, 9: 2, 10: 3, 11: 2, 12: 0 }, 50, 45),
      6,
      own({ 0: 3, 2: 1, 4: 2, 6: 0, 8: 1, 10: -1, 12: 0 }, 47, 43),
      4,
    ],
    lead: { ...box, shift: 0 },
    second: { ...brass, shift: -5, late: 16, soft: 0.55, every: 2 },
    floor: 'pluck',
    beat: [
      [tap, 'x.x.x.x.'],
      [knock, '-...x...'],
    ],
    run: [0, 7, 12, 19, 12, 7],
    air: 'works',
    steps: { 1: 'stone', 2: 'metal', 3: 'wood', 4: 'ice' },
  },
  // High up, and swinging.
  canopy: {
    tune: [own({ 0: 3, 1: 4, 2: 5, 5: 4, 8: 3, 10: 5, 11: 6, 14: 4 }, 43, 50), 4, 0, null, 6, 2],
    lead: { ...flute, shift: 4 },
    second: { ...harp, shift: 0, late: 4, soft: 0.6 },
    floor: 'bass',
    beat: [
      [shaker, 'x..x..x.'],
      [heart, '-.....-.'],
    ],
    run: [0, 7, 14, 19, 14, 7],
    air: 'treetops',
    steps: { 1: 'wood', 4: 'grass', 5: 'wood' },
    wind: 1.4,
  },
  // Long notes in the fog. The frogs keep time.
  marsh: {
    tune: [own({ 2: -2, 6: -1, 8: 0, 13: -2 }, 47, 45), null, 3, 1, null, 7],
    lead: { ...reed, shift: -5, length: 4.6 },
    second: { ...flute, shift: 0, late: 8, soft: 0.5 },
    floor: 'drone',
    beat: [[tap, 'x.....-.']],
    run: [0, 7, 12, 7],
    air: 'reeds',
    steps: { 1: 'mud', 4: 'grass', 5: 'mud' },
    wind: 0.8,
  },
  // Work, wind and washing lines: a song to pull ropes to.
  harbour: {
    tune: [own({ 0: 0, 2: 3, 3: 4, 4: 3, 7: 1, 8: 2, 10: 3, 12: 0 }, 50, 45), 0, 6, 4, null, 5],
    lead: { ...reed, shift: 0 },
    second: { ...flute, shift: 5, late: 16, soft: 0.6 },
    floor: 'pluck',
    beat: [
      [heart, 'x..-x.-.'],
      [shaker, '..x...x.'],
    ],
    run: [0, 7, 12, 14, 12, 7],
    air: 'rigging',
    steps: { 1: 'stone', 2: 'wood', 3: 'wood', 4: 'grass' },
    wind: 1.8,
  },
  // One flute with nothing behind it.
  edge: {
    tune: [own({ 0: 5, 6: 4, 12: 3 }, 43, 47), null, 7, null, own({ 0: 2, 6: 0, 9: -1 }, 50, 43), null],
    lead: { ...flute, shift: 3, length: 5.5 },
    second: null,
    floor: 'bass',
    beat: [[heart, '-.......']],
    run: [0, 12, 19, 24],
    air: 'cliff',
    steps: { 1: 'stone', 4: 'grass' },
    wind: 1.7,
  },
  // A lullaby in time with the rails.
  sleeper: {
    tune: [
      own({ 0: 3, 3: 2, 4: 3, 6: 4, 8: 3, 11: 2, 12: 1 }, 50, 47),
      3,
      own({ 0: 2, 3: 1, 4: 2, 8: 0 }, 43, 45),
      null,
    ],
    lead: { ...wood, shift: 0 },
    second: { ...box, shift: 5, late: 16, soft: 0.45 },
    floor: 'bass',
    beat: [
      [tap, 'xx..xx..'],
      [heart, 'x...-...'],
    ],
    run: [0, 7, 12, 7, 14, 7],
    air: 'carriage',
    steps: { 1: 'metal', 2: 'wood', 4: 'grass' },
  },

  // The song in pieces, put back in the wrong order.
  overflow: {
    tune: [0, 4, 6, 2],
    lead: { ...chip, shift: 0 },
    second: { ...box, shift: 5, late: 8, soft: 0.4 },
    floor: 'pluck',
    beat: [[knock, 'x..-..x.']],
    run: [0, 7, 12, 14],
    broken: 'shuffled',
    air: 'heap',
    steps: {
      1: 'square',
      2: 'square',
      3: 'wood',
      4: 'metal',
      5: 'square',
      6: 'square',
      boards: 'square',
    },
  },
  // Only a pencil keeping time, until she moves and the notes come after her.
  unfinished: {
    tune: [0, 1, 2, 3],
    lead: { ...harp, shift: 5 },
    second: null,
    floor: 'bass',
    beat: [],
    run: [0, 7, 12, 19],
    broken: 'outline',
    air: 'drawing',
    steps: { 1: 'paper', 2: 'paper', 3: 'paper', 4: 'paper', 5: 'paper', 6: 'paper', boards: 'paper' },
  },
  // Two bars that never get to their last note, and begin again.
  samehill: {
    tune: [0],
    lead: { ...flute, shift: -1 },
    second: null,
    floor: 'bass',
    beat: [[knock, 'x..x....']],
    run: [0, 7, 12, 7],
    broken: 'stuck',
    air: 'fog',
    steps: { 1: 'grass', 4: 'grass' },
  },
  // Half as fast, and only while she moves. Otherwise the last note hangs there.
  still: {
    tune: [0, 1, 2, 3],
    lead: { ...bell, shift: 0 },
    second: null,
    floor: 'bass',
    beat: [[tap, '--------']],
    run: [0, 12],
    broken: 'held',
    air: 'halt',
    steps: { 1: 'stone' },
  },
  // From the last note to the first, and every note swells where it should fade.
  underside: {
    tune: [3, 2, 1, 0],
    lead: { ...flute, shift: 0 },
    second: null,
    floor: 'drone',
    beat: [],
    run: [12, 7, 0],
    broken: 'backwards',
    air: 'below',
    steps: { 1: 'stone' },
    water: 0.2,
  },
  // No song. Who takes the headphones off hears that it is still being sent.
  deadair: {
    tune: [0, 1, 6, 7],
    lead: { ...box, shift: 5 },
    second: null,
    floor: null,
    beat: [],
    run: [],
    broken: 'offair',
    air: 'dead',
    steps: { 1: 'metal', 2: 'metal' },
    wind: 0.5,
  },
  // The song in the fewest blocks that still make it. Light makes them smaller.
  thumbnail: {
    tune: [0, 3, 6, 7],
    lead: { ...chip, shift: 0, length: 2 },
    second: null,
    floor: 'pluck',
    beat: [[knock, 'x...x...']],
    run: [0, 7],
    broken: 'coarse',
    air: 'coarse',
    steps: {
      1: 'square',
      2: 'square',
      3: 'square',
      4: 'square',
      5: 'square',
      6: 'square',
      boards: 'square',
    },
  },
  // The same song twice at once, and one of them is a step too low.
  seam: {
    tune: [2, 3, null, 0, 7, null],
    lead: { ...reed, shift: 0 },
    second: null,
    floor: 'drone',
    beat: [[tap, 'x...x.-.']],
    run: [0, 7, 14, 7],
    broken: 'double',
    air: 'between',
  },
  // Most of the notes are gone. What is left has all the room in the world.
  blank: {
    tune: [0, null, 1, null, 2, null, 3, null],
    lead: { ...bell, shift: 0, over: 0 },
    second: null,
    floor: null,
    beat: [],
    run: [],
    broken: 'missing',
    air: 'white',
    steps: { 1: 'paper', 2: 'paper', 3: 'paper', 4: 'paper', 5: 'paper', 6: 'paper', boards: 'paper' },
  },

  // Whatever lies between two lands and says nothing of its own.
  between: {
    tune: [3, null, 7, null],
    lead: { ...choir, shift: -5 },
    second: null,
    floor: 'drone',
    beat: [[heart, '-...-...']],
    run: [0, 7, 12, 7],
    air: 'cave',
  },
}

const ready = new WeakMap()
/**
 * The music and air of a land. A land may bring its own as `sound: { like: 'mines', air: 'cave', ... }`
 * in its definition: `like` names the place it starts from, the rest replaces parts of it.
 * @returns {Place & { steps: Record<string, string> }}
 */
export function placeOf(def) {
  if (!ready.has(def)) {
    const { like = def.id, ...rest } = def.sound ?? {}
    const from = places[like] ?? places.between
    ready.set(def, { ...from, ...rest, steps: { ...ground, ...from.steps, ...rest.steps } })
  }
  return ready.get(def)
}
