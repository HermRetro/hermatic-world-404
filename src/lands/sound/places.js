import {
  accordion,
  bell,
  box,
  brush,
  celesta,
  choir,
  clarinet,
  drop,
  flute,
  glasses,
  harp,
  heart,
  knock,
  organ,
  pencil,
  piano,
  plucked,
  reed,
  shaker,
  tap,
  tick,
  tock,
  vibraphone,
  wood,
} from './players.js'
import { own, phrases, stretched, waltzed } from './phrases.js'

// The music of every land is the song of the old trails, played by other hands.
// A place picks its phrases from the song, adds one of its own, and has its own
// voices, register, metre and pace. Some leave notes out, and what a land does to
// its music while she is in it is up to its `music`, see mood.js.

/**
 * What a land may say about its sound. Everything but `tune`, `lead` and `air` is optional.
 *
 * tune      the order of phrases, two bars each: a number of the song (0 to 7), one of its own, or null for a rest
 * bar       eighths to a bar: 8, or 6 for a waltz, which bends the phrases of the song to three
 * rate      how fast, 1 is the pace of the old trails
 * lead      who plays it, `shift` steps of the scale higher or lower
 * second    who answers: the same tune `late` eighths behind, `soft` as loud, or only `every` so many
 * longOctaves  let the quiet upper octaves ring out with the tune
 * floor     what carries it: 'bass', 'drone', 'pluck', 'waltz', 'tide', 'strings' or null
 * beat      signs for a bar for each drum: `x` strikes, `.` rests, `-` only while she moves
 * run       the figure that joins when she moves, in semitones over the root
 * mix       how loud `lead`, `second`, `floor`, `beat` and `run` are where nobody says anything else
 * gaps      which notes are not there until `whole` brings them back: `{ keep: 4 }` leaves only every
 *           fourth, `{ drop: 4 }` leaves out every fourth, `{ thin: 0.6 }` loses six in ten
 * cut       eighths missing at the end of the tune, so that it never quite arrives
 * limp      eighths missing at the end of every second bar, unless on the old page or playing the whole tune
 * reprise   a shorter conversation, after the first long rest
 * continuous  no extra pauses or changes of players while the land is listening
 * plain     true begins at once, without the opening for whoever comes for the first time
 * air       the small sounds, by name from airs.js or written out like one; a room may have its own `air`
 * steps     what is under her feet, by material 1 to 6 and `boards`
 * wind      how much of the weather's wind gets in where the sky is open
 *
 * @typedef {{ tune: any[], reprise?: any[], bar?: number, continuous?: boolean, longOctaves?: boolean, rate?: number, lead: any, second?: any, floor?: string,
 *   beat?: [any, string][], run?: number[], mix?: Record<string, number>, plain?: boolean,
 *   gaps?: { keep?: number, drop?: number, thin?: number }, cut?: number, limp?: number,
 *   air: string | import('./airs.js').Air, steps?: Record<string, string>, wind?: number, water?: number }} Place
 */
const ground = { 1: 'dirt', 2: 'stone', 3: 'wood', 4: 'grass', 5: 'stone', 6: 'metal', boards: 'wood' }
const all = (stuff) => Object.fromEntries([1, 2, 3, 4, 5, 6, 'boards'].map((one) => [one, stuff]))

/** @type {Record<string, Place>} */
export const places = {
  // Low and round, a tune to hum while carrying something. The bass stops now and then to look.
  burrows: {
    longOctaves: true,
    reprise: [3, null, 0, 1],
    tune: [0, own({ 0: 0, 2: 1, 3: 2, 6: 0, 8: -1, 10: 0, 11: 1, 14: -2 }, 50, 47), 3, null, 6, 7],
    rate: 0.92,
    lead: { ...clarinet, shift: -5 },
    second: { ...harp, shift: 0, late: 8, soft: 0.45 },
    floor: 'pluck',
    beat: [
      [knock, 'x.....x.........'],
      [tap, '..-...-.'],
    ],
    run: [0, 7, 12, 7],
    air: 'warren',
  },
  // In four, over an organ that is pumped: drops into a full bucket.
  waterworks: {
    reprise: [1, 5, null, 2],
    tune: [
      1,
      own({ 0: 4, 3: 2, 6: 0, 9: 4, 12: 1 }, 43, 45),
      2,
      null,
      5,
      own({ 1: 5, 4: 3, 7: 1, 10: 0 }, 47, 43),
    ],
    lead: { ...vibraphone, shift: 0 },
    second: { ...organ, shift: -5, late: 8, soft: 0.55, every: 2 },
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
  // A waltz in a house on its side. Every second bar trips over a beat that is not there.
  undercroft: {
    reprise: [2, 3, 7, null],
    tune: [2, own({ 0: 2, 2: 1, 4: 2, 6: 3, 8: 1 }, 47, 42), null, 7, 3, null],
    bar: 6,
    limp: 2,
    rate: 0.94,
    lead: { ...harp, shift: 0 },
    second: { ...reed, shift: -5, late: 12, soft: 0.5 },
    floor: 'waltz',
    beat: [[tap, 'x...-.']],
    run: [0, 7, 14, 7],
    air: 'street',
    steps: { 1: 'stone', 4: 'paper' },
  },
  // One low tone that is held, and nothing over it. What sounds here, she wakes.
  mines: {
    reprise: [4, null, 1, null],
    tune: [own({ 0: 0, 8: 3 }, 50, 43), 4, null, 1, own({ 2: 5, 10: 2 }, 47, 45), null],
    plain: true,
    lead: { ...bell, shift: -5 },
    second: { ...bell, shift: 0, late: 3, soft: 0.5 },
    floor: 'drone',
    run: [0, 12, 7, 19],
    mix: { lead: 0, second: 0, floor: 0.7, run: 0 },
    air: 'mine',
    steps: { 1: 'stone' },
  },
  // The beat is the music: a high tick on the right, a low tock on the left.
  clockwork: {
    longOctaves: true,
    reprise: [6, 4, null, 7],
    tune: [
      own({ 0: 0, 1: 2, 2: 3, 3: 2, 4: 4, 5: 2, 6: 3, 7: 2, 8: 1, 9: 2, 10: 3, 11: 2, 12: 0 }, 50, 45),
      6,
      own({ 0: 3, 2: 1, 4: 2, 6: 0, 8: 1, 10: -1, 12: 0 }, 47, 43),
      4,
    ],
    lead: { ...celesta, shift: 0 },
    second: { ...reed, shift: -5, late: 16, soft: 0.55, every: 2 },
    floor: 'pluck',
    beat: [
      [tick, 'x...x...'],
      [tock, '..x...x.'],
      [knock, '-.......'],
    ],
    run: [0, 7, 12, 19, 12, 7],
    mix: { second: 0 },
    air: 'works',
    steps: { 1: 'stone', 2: 'metal', 3: 'wood', 4: 'ice' },
  },
  // High up, slow and in three, and the harp a third part behind the flute.
  canopy: {
    reprise: [4, 6, 2, null],
    tune: [own({ 0: 3, 1: 4, 2: 5, 4: 4, 6: 3, 8: 5, 9: 6, 11: 4 }, 43, 50), 4, 0, null, 6, 2],
    bar: 6,
    rate: 0.84,
    lead: { ...flute, shift: 0, cutoff: 1250, over: 0.1 },
    second: { ...harp, shift: -5, late: 2, soft: 0.6 },
    floor: 'waltz',
    beat: [
      [shaker, 'x...x.'],
      [heart, '-.....'],
    ],
    run: [0, 7, 14, 19, 14, 7],
    air: 'treetops',
    steps: { 1: 'wood', 4: 'grass', 5: 'wood' },
    wind: 1.4,
  },
  // Long notes far apart in the fog. The frogs keep time.
  marsh: {
    reprise: [3, null, null, 7],
    tune: [own({ 2: -2, 8: 0, 13: -2 }, 47, 45), null, 3, own({ 0: 1, 8: -2 }, 43, 47), null, 7],
    rate: 0.72,
    lead: { ...accordion, shift: 0, length: 5 },
    second: { ...flute, shift: 5, late: 8, soft: 0.35, every: 4 },
    floor: 'drone',
    beat: [[tap, 'x.....-.']],
    run: [0, 7, 12, 7],
    air: 'reeds',
    steps: { 1: 'mud', 4: 'grass', 5: 'mud' },
    wind: 0.8,
  },
  // Work, wind and washing lines: a song to pull ropes to that is always a bar short.
  harbour: {
    longOctaves: true,
    reprise: [6, 4, 5, 7],
    tune: [own({ 0: 0, 2: 3, 3: 4, 4: 3, 7: 1, 8: 2, 10: 3, 12: 0 }, 50, 45), 5, 6, 4, 7],
    cut: 8,
    lead: { ...accordion, shift: 0 },
    second: { ...plucked, shift: 0, late: 4, soft: 0.6 },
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
  // One held chord, and a harp that says something about every ten seconds.
  edge: {
    reprise: [null, 7, null, null],
    tune: [own({ 0: 5 }, 43, 43), own({ 8: 3 }, 43, 47), null, own({ 0: 4 }, 47, 47), null, 7, null],
    rate: 0.76,
    lead: { ...harp, shift: 0, length: 5, cutoff: 1350, over: 0.13 },
    second: null,
    floor: 'strings',
    beat: [],
    run: [0, 12, 19, 24],
    mix: { run: 0.5 },
    air: 'cliff',
    steps: { 1: 'stone', 4: 'grass' },
    wind: 1.7,
  },
  // A lullaby over two and two beats of the rails.
  sleeper: {
    reprise: [3, 7, null, 0],
    tune: [
      own({ 0: 3, 3: 2, 4: 3, 6: 4, 8: 3, 11: 2, 12: 1 }, 50, 47),
      3,
      own({ 0: 2, 3: 1, 4: 2, 8: 0 }, 43, 45),
      null,
    ],
    rate: 0.9,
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

  // The song of the old trails, so slow that nobody knows it any more: five notes far apart.
  overflow: {
    plain: true,
    tune: stretched(phrases[0], 4),
    rate: 0.8,
    lead: { ...glasses, shift: 0, cutoff: 1050, over: 0.08 },
    second: { ...glasses, shift: -5, late: 6, soft: 0.35 },
    floor: null,
    beat: [[knock, '-.....-.']],
    run: [],
    air: 'heap',
    steps: { ...all('square'), 3: 'wood', 4: 'metal' },
  },
  // Somebody is still working on it: every fourth note is not there yet.
  unfinished: {
    plain: true,
    tune: [0, 1, 2, 3],
    lead: { ...plucked, shift: 0 },
    second: { ...piano, shift: -5, late: 0, soft: 0.7, every: 2 },
    floor: null,
    beat: [[pencil, 'x..x..x.']],
    run: [0, 7, 12, 19],
    mix: { run: 0 },
    gaps: { drop: 4 },
    air: 'drawing',
    steps: all('paper'),
  },
  // The same eight bars, over and over. A land may change one note of them.
  samehill: {
    continuous: true,
    plain: true,
    tune: [0, 1, 2, 3],
    rate: 0.86,
    lead: { ...piano, shift: 0, repeat: 2 },
    second: null,
    floor: 'drone',
    beat: [],
    run: [0, 7, 12, 7],
    mix: { floor: 0.75, run: 0 },
    air: 'fog',
    steps: { 1: 'grass', 4: 'grass' },
  },
  // Nothing goes on here, so there is no tune. Its one chord belongs to the land, see held.js.
  still: {
    tune: [null],
    plain: true,
    lead: { ...bell, shift: 0 },
    second: null,
    floor: null,
    beat: [],
    run: [],
    air: 'halt',
    steps: { 1: 'stone' },
  },
  // A breath through a reed, a drop falling back a beat later. Under water they turn over.
  underside: {
    reprise: [2, 0, null, 3],
    plain: true,
    tune: [3, 2, own({ 0: 3, 4: 2, 6: 1, 10: 0 }, 43, 45), 0],
    bar: 6,
    rate: 0.878,
    lead: { ...clarinet, shift: 0, attack: 0.14, length: 4.2, over: 0.09 },
    second: { ...vibraphone, shift: -5, late: 2, soft: 0.38, every: 2, length: 2.2 },
    floor: 'tide',
    beat: [],
    run: [12, 7, 0],
    mix: { run: 0.6 },
    air: 'below',
    steps: { 1: 'stone' },
    water: 0.2,
  },
  // Four programmes that play the same tune and never hear each other: a clarinet, a piano, a string
  // and a brush. Where no land turns one up there is only a low tone, and the song is still being
  // sent, for whoever takes the headphones off.
  deadair: {
    continuous: true,
    tune: [0, 1, 2, 3, 4, 5, 6, 7],
    plain: true,
    lead: { ...clarinet, wave: 'square', cutoff: 510, length: 1.55, over: 0, shift: 0 },
    second: { ...piano, shift: -5, late: 0, soft: 1 },
    floor: 'strings',
    beat: [[brush, 'x..xx.x.']],
    run: [],
    mix: { lead: 0, second: 0, floor: 0, beat: 0 },
    air: 'dead',
    steps: { 1: 'metal', 2: 'metal' },
    wind: 0.5,
  },
  // A music box with every fourth note of the evening song. Light brings the others back.
  thumbnail: {
    plain: true,
    tune: [0, 3, 6, 7],
    lead: { ...box, shift: 0, cutoff: 1950, over: 0.29, length: 1.9 },
    second: { ...wood, shift: 0, late: 0, soft: 0.7 },
    floor: 'bass',
    beat: [],
    run: [0, 7],
    mix: { second: 0, floor: 0, run: 0 },
    gaps: { keep: 4 },
    air: 'coarse',
    steps: all('square'),
  },
  // One tune in two arrangements at once: a piano with its lid down, and glasses in the water.
  seam: {
    longOctaves: true,
    continuous: true,
    plain: true,
    tune: [2, 3, null, 0, 7, null],
    rate: 0.85,
    lead: { ...piano, shift: 0, cutoff: 1100 },
    second: { ...glasses, shift: 0, late: 0, soft: 0.9 },
    floor: 'drone',
    beat: [],
    run: [0, 7, 14, 7],
    mix: { second: 0.4, floor: 0.5, run: 0.4 },
    air: 'between',
  },
  // The harbour's hands, but most of the notes are gone. What is left has all the room in the world.
  blank: {
    plain: true,
    tune: [own({ 0: 0, 2: 3, 3: 4, 4: 3, 7: 1, 8: 2, 10: 3, 12: 0 }, 50, 45), 0, null, 6, 4, null],
    rate: 0.9,
    lead: { ...accordion, shift: 0 },
    second: { ...plucked, shift: 0, late: 4, soft: 0.6 },
    floor: null,
    beat: [],
    run: [],
    mix: { second: 0.7 },
    gaps: { thin: 0.6 },
    air: 'white',
    steps: all('paper'),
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

const bent = phrases.map(waltzed)
/** The phrase a place means: by number from the song, bent to three if it needs to be, or its own. */
export const phraseOf = ({ bar }, one) =>
  typeof one === 'number' ? (bar === 6 ? bent : phrases)[one] : one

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
