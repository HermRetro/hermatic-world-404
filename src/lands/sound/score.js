import { hz, pitch } from '../../frontier/audio/score.js'
import { phrases } from './places.js'
import { speck } from '../kit/paint/raster.js'

// One eighth note of the music of a land at a time. The clock is that of the
// old trails, so nobody loses the beat on the way from one to the other.
const phrase = 16
const nothing = { notes: {}, roots: [50, 47] }

function phraseAt(place, bar) {
  const { tune } = place
  const i = ((Math.floor(bar / 2) % tune.length) + tune.length) % tune.length
  const one = typeof tune[i] === 'number' ? phrases[tune[i]] : tune[i]
  if (one) return one
  // A rest keeps the ground of what came before it.
  const before = tune[(i + tune.length - 1) % tune.length]
  return {
    ...nothing,
    roots: (typeof before === 'number' ? phrases[before] : before)?.roots ?? nothing.roots,
  }
}

const noteAt = (place, n) => (n < 0 ? undefined : phraseAt(place, Math.floor(n / 8)).notes[n % phrase])
const rootAt = (place, n) => phraseAt(place, Math.floor(n / 8)).roots[Math.floor(n / 8) % 2]

// How the glitched lands read the song. `read` says which eighth sounds now,
// `play` changes the note that was found there.
const breaks = {
  shuffled: {
    // Every two bars are four squares, and one draw decides how they lie.
    read(n) {
      const order = [
        [2, 0, 3, 1],
        [1, 3, 0, 2],
        [3, 0, 2, 1],
      ][Math.floor(speck(Math.floor(n / phrase), 4, 404) * 3)]
      return n - (n % phrase) + order[Math.floor((n % phrase) / 4)] * 4 + (n % 4)
    },
  },
  outline: {
    play: (note, now) =>
      now.moving > 0.3
        ? note
        : { wave: 'noise', hz: 440, cutoff: 3800, duration: 0.03, attack: 0.002, gain: note.gain * 0.4 },
  },
  stuck: {
    read: (n) => n % phrase,
    play: (note, now, at) => (at % phrase >= 12 ? null : note),
  },
  held: {
    read: (n) => (n % 2 ? -1 : n / 2),
    play: (note) => ({ ...note, duration: note.duration * 1.9 }),
  },
  backwards: {
    read: (n) => n - (n % phrase) + phrase - 1 - (n % phrase),
    play: (note) => ({ ...note, attack: note.duration * 0.86 }),
  },
  offair: { play: () => null },
  coarse: {
    read: (n, now) => (n % grid(now) ? -1 : nearest(n, now)),
    play: (note, now) =>
      now.lit > 0.35 ? note : { ...note, hz: blocky(note.hz), duration: note.duration * 1.5 },
  },
  double: {
    play: (note) => [
      { ...note, pan: -0.45, gain: note.gain * 0.85 },
      { ...note, pan: 0.45, hz: note.hz * 2 ** (-2 / 12), gain: note.gain * 0.7, wave: 'triangle' },
    ],
  },
  missing: {
    play: (note, now, at) =>
      speck(at, 0, 41) < 0.45 ? { ...note, duration: note.duration * 1.6 } : null,
  },
}
const grid = ({ lit }) => (lit > 0.35 ? 2 : 4)
// The first note that lies in this block of time stands for all of them.
function nearest(n, now) {
  for (let i = n; i < n + grid(now); i++) if (noteAt(now.place, i) !== undefined) return i
  return n
}
// Of the five notes only three are left.
const blocks = [50, 54, 57, 62, 66, 69, 74, 78, 81]
function blocky(wanted) {
  const key = 69 + 12 * Math.log2(wanted / 440)
  return hz(blocks.reduce((best, one) => (Math.abs(one - key) < Math.abs(best - key) ? one : best)))
}

// A ninth over F sharp would leave the key, so it stays on the octave there.
const above = (root, step) => root + (root % 12 === 6 && step === 14 ? 12 : step)

/** A note of the tune in someone's voice, with the soft partial above it that bells have. */
function sung(voice, degree, eighth, gain, under) {
  const { wave, attack, cutoff, length, over = 0, shift = 0 } = voice
  const note = {
    wave,
    attack,
    hz: hz(pitch(degree + shift)),
    duration: Math.min(7.5, length * eighth),
    cutoff: cutoff * (1 - 0.55 * under),
    gain,
  }
  return over
    ? [note, { ...note, hz: note.hz * 2, gain: gain * over, duration: note.duration * 0.55 }]
    : [note]
}

function floor(kind, n, root, eighth, strong) {
  const beat = n % 8
  if (!kind) return []
  if (kind === 'pluck') {
    if (beat !== 0 && beat !== 5) return []
    const key = beat ? root + 7 : root
    return [
      { hz: hz(key - 12), gain: 0.085 * strong, attack: 0.012, duration: 2.6 * eighth },
      { hz: hz(key), wave: 'triangle', cutoff: 700, gain: 0.03, attack: 0.008, duration: 1.4 * eighth },
    ]
  }
  if (beat) return []
  const low = { hz: hz(root - 12), gain: 0.085 * strong, attack: 0.08, duration: 7.9 * eighth }
  if (kind === 'bass')
    return [
      low,
      {
        hz: hz(root + 7),
        wave: 'triangle',
        gain: 0.03,
        attack: 0.4,
        duration: 9 * eighth,
        pan: -0.28,
      },
    ]
  return [
    { ...low, attack: 0.9, duration: 11 * eighth },
    {
      ...low,
      hz: hz(root),
      wave: 'triangle',
      cutoff: 380,
      gain: 0.04,
      attack: 1.2,
      duration: 11 * eighth,
    },
  ]
}

function drums(beat, n, moving) {
  return beat.flatMap(([drum, signs]) => {
    const sign = signs[n % 8]
    const loud = sign === 'x' ? 0.75 + 0.35 * moving : sign === '-' ? moving : 0
    return loud > 0.08
      ? [{ attack: 0.003, ...drum, gain: drum.gain * loud, pan: n % 2 ? 0.18 : -0.12 }]
      : []
  })
}

const speaker = { wave: 'square', cutoff: 1050, attack: 0.005, length: 1.6, over: 0 }

// The first time she sees a land, its song opens slowly before it begins.
const opening = 16
function greet(place, n, eighth, under) {
  const first = phraseAt(place, 0)
  const root = first.roots[0]
  const steps = Object.values(first.notes).slice(0, 4)
  const notes = []
  if (!n)
    for (const [i, key] of [root - 12, root, root + 7, root + 14].entries())
      notes.push({
        hz: hz(key),
        wave: i ? 'triangle' : 'sine',
        cutoff: 900,
        gain: [0.09, 0.035, 0.03, 0.022][i],
        attack: 0.5 + i * 0.25,
        duration: 7.6,
        pan: [0, -0.4, 0.4, 0.1][i],
      })
  if (n >= 2 && n % 3 === 2 && steps[(n - 2) / 3] !== undefined) {
    const step = steps[(n - 2) / 3]
    notes.push(...sung({ ...place.lead, attack: 0.02, length: 6 }, step, eighth, 0.06, under))
    notes.push({
      hz: hz(pitch(step + 10)),
      gain: 0.013,
      attack: 0.01,
      duration: 2.4,
      delay: 0.09,
      pan: 0.4,
    })
  }
  return notes
}

/**
 * Plays whatever place it is told about, one eighth after another.
 *
 * `now` is what surrounds her: `{ place, dark, ride, moving, night, under, lit, old, greeting }`,
 * all levels from 0 to 1. `greeting` asks for the opening of a land she has never seen.
 */
export function band() {
  let place = null
  let last = -1
  let n = 0
  let greeting = -1
  let greeted = false

  function layers(at, now, eighth) {
    const { dark, moving, night, under, ride } = now
    const notes = []
    const lone = dark > 0.55
    const bare = dark > 0.8
    const loud = 0.06 * (1 - 0.25 * night) * (1 - 0.2 * dark)
    const root = rootAt(place, Math.max(0, at))
    const broken = breaks[place.broken] ?? {}

    if (at >= 0 && !(lone && n % 16)) notes.push(...floor(place.floor, n, root, eighth, bare ? 0.7 : 1))

    const degree = noteAt(place, at)
    // In the dark only what falls on a beat is left, in the deep dark only the start of a bar.
    const kept = bare ? !(at % 8) : lone ? !(at % 2) : true
    if (degree !== undefined && kept) {
      // On the old page the song comes out of the console in her hands.
      const lead = now.old ? { ...place.lead, ...speaker } : place.lead
      const voice = sung(lead, degree, eighth, loud, under).map((one) => ({ pan: 0.16, ...one }))
      const played = broken.play ? voice.map((one) => broken.play(one, now, at)) : voice
      notes.push(...played.flat().filter(Boolean))
      // Riding, everybody joins in.
      if (ride && !broken.play)
        notes.push({ ...voice[0], hz: voice[0].hz * 2, gain: loud * 0.35, pan: 0.4 })
    }

    const { second } = place
    if (second && !lone && at >= phrase + second.late) {
      const answer = noteAt(place, at - second.late)
      if (answer !== undefined && !(second.every && (at - second.late) % second.every))
        notes.push(
          ...sung(second, answer, eighth, loud * second.soft, under).map((one) => ({
            pan: -0.34,
            ...one,
          })),
        )
    }

    if (at >= 0 && !lone) notes.push(...drums(place.beat ?? [], n, moving))
    const { run = [] } = place
    if (run.length && moving > 0.25 && !lone && (ride || n % 2))
      notes.push({
        hz: hz(above(root, run[(ride ? n : (n - 1) / 2) % run.length])),
        wave: 'triangle',
        cutoff: 1200,
        duration: 1.4 * eighth,
        gain: 0.034 * moving,
        attack: 0.008,
        pan: n % 8 < 4 ? -0.32 : 0.32,
      })
    return notes
  }

  return (tick, now, eighth) => {
    if (now.place !== place) {
      place = now.place
      // What still rings may ring out until the next bar begins.
      n = (tick % 8) - 8
      greeting = -1
      greeted = false
    } else if (place.broken !== 'held' || now.moving > 0.12) n += Math.max(0, Math.min(8, tick - last))
    else {
      // Nothing goes on until she does. The last note hangs in the air.
      last = tick
      return tick % 8
        ? []
        : [{ hz: hz(62), gain: 0.022, attack: 1.2, duration: 9.6 * eighth, cutoff: 900 }]
    }
    last = tick
    if (n < 0) return []
    // A dead channel has nothing to greet her with.
    if (now.greeting && !greeted && place.broken !== 'offair' && n % 8 === 0) {
      greeting = n
      greeted = true
    }
    if (greeting >= 0) {
      if (n - greeting < opening) return greet(place, n - greeting, eighth, now.under)
      n -= greeting + opening
      greeting = -1
    }
    const { read } = breaks[place.broken] ?? {}
    return layers(read ? read(n, now) : n, now, eighth)
  }
}
