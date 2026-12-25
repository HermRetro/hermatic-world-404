import { at } from '../kit/place.js'
import { source } from '../sound/source.js'

// Bells call everything back here, so everything answers them, each place with what it has: clocks, shells, the
// chimney, and far out somebody with a bell of their own. What an answer is made of is heard only; no slab
// takes it for a bell.
const [left, top] = [9680, -1180]

// After how many seconds, in which column and row, or at the bell itself, which voice, and what it needs.
/** @type {Record<string, [number, number | null, number | null, string, any?][]>} */
export const replies = {
  // Nine clocks that agree, more or less.
  'lodger-bell': [
    [0.7, 17, 40, 'clock', { volume: 0.5 }],
    [1.0, 21, 41, 'clock', { volume: 0.35 }],
    [1.6, 25, 41, 'clock', { volume: 0.5 }],
    [2.7, 14, 41, 'clock', { volume: 0.2 }],
  ],
  // A cave gives it back three times, and the last time it is not quite the same bell.
  'cave-bell': [
    [0.5, 66, 48, 'triangle', { volume: 0.35, note: 2 }],
    [1.1, 48, 50, 'triangle', { volume: 0.2, note: 2 }],
    [2.1, 44, 42, 'glass-note', { volume: 0.16, note: -1 }],
    [1.4, 60, 58, 'drip', { volume: 0.6 }],
  ],
  // Forty nests.
  'hall-bell': [
    [0.4, 66, 47, 'swallow', { volume: 0.5 }],
    [0.7, 58, 46, 'swallow', { volume: 0.4 }],
    [0.9, 74, 46, 'wings', { volume: 0.5 }],
    [1.5, 53, 47, 'swallow', { volume: 0.25 }],
  ],
  // The large shell in the wall has kept a sea, and it is a calm one.
  'keys-bell': [
    [0.8, 59, 69, 'great-breath', { volume: 0.5 }],
    [1.4, 59, 69, 'glass-note', { volume: 0.3, note: -5 }],
    [2.6, 47, 70, 'glass-note', { volume: 0.2, note: -3 }],
  ],
  // Somebody has one like it, a long way to the east.
  'horn-bell': [
    [2.4, 92, 26, 'behind:bell', { volume: 0.7, note: 4, range: 1400 }],
    [3.3, 92, 26, 'behind:bell', { volume: 0.4, note: 4, range: 1400 }],
  ],
  // The spoon in a cup that was put down here once.
  'porch-bell': [
    [0.5, 89, 55, 'spoon', { volume: 0.5 }],
    [0.9, 92, 55, 'porcelain', { volume: 0.4 }],
  ],
  // The chimney has a hole on every storey, and they are not of the same size.
  'top-bell': [
    [0.6, 71, 19, 'organ', { volume: 0.35, note: 4 }],
    [1.1, 71, 23, 'organ', { volume: 0.35, note: 2 }],
    [1.6, 70, 27, 'organ', { volume: 0.4, note: 0 }],
  ],
  // Eleven tins of the same blue.
  'terrace-bell': [
    [0.3, 88, 48, 'clank', { volume: 0.3 }],
    [0.6, 90, 48, 'clank', { volume: 0.2 }],
    [1.2, 100, 44, 'flap', { volume: 0.4 }],
  ],
  // Who eats does not like to be called.
  'hay-bell': [
    [0.6, 120, 70, 'rustle', { volume: 0.5 }],
    [1.3, 124, 70, 'chew', { volume: 0.5 }],
    [1.9, 124, 70, 'chew', { volume: 0.4 }],
  ],
  // The house goes about, and its cups with it.
  'house-bell': [
    [0.4, null, null, 'porcelain', { volume: 0.3 }],
    [0.7, null, null, 'creak', { volume: 0.4 }],
  ],
  // Under the island something draws breath, and thinks better of it.
  'island-bell': [
    [1.0, 157, 41, 'hum', { volume: 0.3, note: 0 }],
    [2.2, 172, 62, 'whale', { volume: 0.35, range: 900 }],
  ],
  // From the Shelf one hears that the town is a town.
  'shelf-bell': [
    [1.6, 104, 96, 'behind:gate', { volume: 0.5, range: 1100 }],
    [2.4, 118, 96, 'behind:dog', { volume: 0.5, range: 1100 }],
    [3.4, 96, 97, 'behind:clock', { volume: 0.6, range: 1100 }],
  ],
  // Here it is written down.
  'step-bell': [
    [0.5, 236, 51, 'pencil', { volume: 0.7 }],
    [1.3, 238, 50, 'pencil', { volume: 0.6 }],
    [2.3, 238, 50, 'paper', { volume: 0.4 }],
  ],
}

// Every slab has a note: it is struck when it leaves, an octave lower when it lies, and once more when it is home.
export const notes = {
  lodger: 1,
  doormat: 0,
  swallows: 2,
  guest: 3,
  porch: 4,
  horn: 5,
  island: 6,
  fold: 7,
  house: -2,
}
const strikes = { leaves: [0], thud: [-5], comes: [0, 2] }

const listener = {
  // A bell at the far end is as good as one next door.
  always: true,
  start(it) {
    it.due = []
    it.last = {}
  },
  hear(it, w, { name, by }) {
    const who = by?.name
    const now = w.time
    if (name === 'bell' && replies[who] && !(now - it.last[who] < 3)) {
      it.last[who] = now
      for (const [after, col, row, voice, more] of replies[who])
        it.due.push({
          when: now + after,
          x: col === null ? by.x : left + col * 16,
          y: row === null ? by.y : top + row * 16,
          voice,
          more,
        })
    }
    if (!(who in notes)) return
    for (const [n, up] of (strikes[name] ?? []).entries())
      it.due.push({
        when: now + 0.05 + n * 0.22,
        x: by.x,
        y: by.y,
        voice: 'glass-note',
        more: { note: notes[who] + up, pitch: 0.25, volume: 0.55 },
      })
  },
  step(it, w) {
    if (!it.due.length) return
    for (const { when, x, y, voice, more } of it.due) {
      if (when > w.time) continue
      w.noise(voice, x, y, { range: 520, ...more })
      // For whoever cannot hear it: a ring where it came from.
      w.rings.push({ name: voice, x, y: y - 8, range: 46, at: w.time })
    }
    it.due = it.due.filter(({ when }) => when > w.time)
  },
}

export const answers = [
  at(40, 34, { kind: listener, id: 'answers', w: 2, h: 2, free: true, keen: 9000 }),
  // The clocks go on whether anybody rings or not, and under the last ground somebody breathes.
  at(
    172,
    62,
    source({ sound: 'great-breath', every: 9, hidden: true, range: 700, volume: 0.5, free: true }),
  ),
  at(
    231,
    51,
    source({
      sound: 'pencil',
      every: 6.5,
      hidden: true,
      range: 300,
      volume: 0.5,
      free: true,
      when: (w) => w.hero.x < left + 235 * 16,
    }),
  ),
]

// Outside one walks on grass, inside on bare chalk, and at the very end on paper.
export const sound = {
  like: 'edge',
  steps: { 1: 'grass', 2: 'stone', 3: 'wood', 4: 'stone', 5: 'paper' },
}

/** Few notes, and fewer the further out she is. Whoever sits down hears mostly the wind. */
export function music(w, land) {
  const [col, row] = [(w.hero.x - land.left) / 16, (w.hero.y - land.top) / 16]
  if (col >= 229) return { mix: 0, wind: 0 }
  const sits = w.hero.sit > 4 ? 0.35 : 1
  // While something carries her a long way the harp finds the notes it leaves out otherwise.
  if (w.hero.ground?.mode === 'flies') return { whole: 1, mix: { lead: 1, floor: 1, run: 1 } }
  if (row > 38 && col < 80) return { room: 'hall', mix: { lead: 0.7 * sits, floor: 0.45, run: 0.3 } }
  if (row > 62) return { room: 'far', rate: 0.75, mix: { lead: 0.6 * sits, floor: 0.5, run: 0.2 } }
  if (col > 200) return { room: 'far', rate: 0.85, mix: { lead: 0.8 * sits, floor: 0.5, run: 0.3 } }
  return { mix: { lead: sits, floor: 0.6, run: 0.5 * sits } }
}
